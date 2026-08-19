import runFailure from "@/content/runs/run-failure.json";
import runSuccess from "@/content/runs/run-success.json";
import runToolcall from "@/content/runs/run-toolcall.json";
import type { RunPhase, StepDef, StreamEvent } from "@/components/demo/types";

/**
 * Server-Sent Events for the agent demo.
 *
 * The transport is genuinely SSE — chunked `text/event-stream`, real per-chunk
 * delays, abortable mid-run. Only the *content* is fixed: by default this
 * replays one of three recorded runs from content/runs. Nothing here calls a
 * paid model unless live mode is explicitly switched on server-side, because a
 * public page that bills per visit is an open invoice and an abuse target.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/**
 * The longest recorded run streams for roughly 7.3s, and Vercel's Hobby
 * functions default to a 10s ceiling — too little margin for a demo that a
 * hiring manager watches once. 30s is comfortably inside the 60s plan limit and
 * still well under MAX_RUN_MS below, which is the real guard.
 */
export const maxDuration = 30;

type ScriptEvent =
  | { type: "step"; delay: number; step: string; status: string; note?: string }
  | { type: "tool"; delay: number; tool: Record<string, unknown> & { id: string } }
  | { type: "text"; delay: number; text: string; chunkMs: number }
  | { type: "error"; delay: number; error: Record<string, unknown> }
  | { type: "done"; delay: number; step?: string; artifact?: Record<string, unknown> };

type RunScript = {
  id: string;
  title: string;
  agent: string;
  prompt: string;
  steps: StepDef[];
  events: ScriptEvent[];
  retry?: ScriptEvent[];
};

const RUNS: Record<string, RunScript> = {
  success: runSuccess as RunScript,
  toolcall: runToolcall as RunScript,
  failure: runFailure as RunScript,
};

const LIVE_ENABLED = process.env.LIVE_AGENT === "true";
/** Hard ceiling on a single stream so a stuck client can't hold a worker open. */
const MAX_RUN_MS = 90_000;

/** Deterministic word-group chunking — natural cadence, no randomness needed. */
function chunkText(text: string): string[] {
  const parts = text.split(/(\s+)/).filter((part) => part.length > 0);
  const sizes = [2, 3, 1, 4, 2];
  const chunks: string[] = [];
  let buffer = "";
  let words = 0;
  let index = 0;

  for (const part of parts) {
    buffer += part;
    if (!/^\s+$/.test(part)) words += 1;
    if (words >= sizes[index % sizes.length]) {
      chunks.push(buffer);
      buffer = "";
      words = 0;
      index += 1;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

function streamResponse(body: ReadableStream<Uint8Array>): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      Connection: "keep-alive",
      // Stops proxies (and Vercel's edge) from buffering the stream into one blob.
      "X-Accel-Buffering": "no",
    },
  });
}

function buildStream(
  script: ScriptEvent[],
  meta: Extract<StreamEvent, { type: "meta" }>,
  signal: AbortSignal,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      const startedAt = Date.now();
      let open = true;

      const send = (event: StreamEvent) => {
        if (!open) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      const wait = (ms: number) =>
        new Promise<void>((resolve, reject) => {
          if (signal.aborted) {
            reject(new DOMException("aborted", "AbortError"));
            return;
          }
          const timer = setTimeout(() => {
            signal.removeEventListener("abort", onAbort);
            resolve();
          }, ms);
          function onAbort() {
            clearTimeout(timer);
            reject(new DOMException("aborted", "AbortError"));
          }
          signal.addEventListener("abort", onAbort, { once: true });
        });

      try {
        send(meta);

        for (const event of script) {
          if (Date.now() - startedAt > MAX_RUN_MS) break;
          await wait(event.delay);

          if (event.type === "text") {
            for (const chunk of chunkText(event.text)) {
              await wait(event.chunkMs);
              send({ type: "token", text: chunk });
            }
            continue;
          }

          // `delay` is scheduling bookkeeping; the client has no use for it.
          const payload: Record<string, unknown> = { ...event };
          delete payload.delay;
          send(payload as unknown as StreamEvent);
        }
      } catch {
        // Client went away, or the run was aborted. Nothing to report.
      } finally {
        open = false;
        try {
          controller.close();
        } catch {
          // Already closed by the consumer cancelling.
        }
      }
    },
  });
}

/**
 * Optional live mode. Off unless LIVE_AGENT=true and a key exists, both
 * server-side only — no key ever reaches the client bundle.
 */
function buildLiveStream(prompt: string, signal: AbortSignal): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  const steps: StepDef[] = [
    { id: "queued", label: "Queued" },
    { id: "planning", label: "Planning" },
    { id: "drafting", label: "Drafting" },
    { id: "done", label: "Done" },
  ];

  return new ReadableStream({
    async start(controller) {
      let open = true;
      const send = (event: StreamEvent) => {
        if (!open) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        send({
          type: "meta",
          runId: "live",
          title: "Live run",
          agent: "Analyst",
          prompt,
          steps,
          mode: "live",
          phase: "main",
        });
        send({ type: "step", step: "queued", status: "done" });
        send({ type: "step", step: "planning", status: "active" });

        const { default: Anthropic } = await import("@anthropic-ai/sdk");
        const client = new Anthropic();

        const stream = client.messages.stream(
          {
            model: "claude-opus-5",
            max_tokens: 1024,
            output_config: { effort: "low" },
            system:
              "You are the Analyst agent in an Amazon seller operations platform. Answer in under 160 words, plain prose, no preamble. Never invent specific figures — describe what you would check and why.",
            messages: [{ role: "user", content: prompt }],
          },
          { signal },
        );

        send({ type: "step", step: "planning", status: "done" });
        send({ type: "step", step: "drafting", status: "active" });

        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ type: "token", text: event.delta.text });
          }
        }

        send({ type: "step", step: "drafting", status: "done" });
        send({
          type: "done",
          step: "done",
          artifact: {
            title: "Live model output",
            kind: "Analyst summary",
            routesTo: "Level 2 · Risk Manager",
          },
        });
      } catch (error) {
        send({
          type: "error",
          error: {
            code: "LIVE_RUN_FAILED",
            message: error instanceof Error ? error.message : "The live run could not complete.",
            retryable: true,
          },
        });
      } finally {
        open = false;
        try {
          controller.close();
        } catch {
          // Consumer already cancelled.
        }
      }
    },
  });
}

function resolve(runId: string | null, phase: string | null, prompt: string | null) {
  const run = RUNS[runId ?? ""] ?? RUNS.success;
  const wantsRetry = phase === "retry";
  const script = wantsRetry && run.retry ? run.retry : run.events;

  const meta: Extract<StreamEvent, { type: "meta" }> = {
    type: "meta",
    runId: run.id,
    title: run.title,
    agent: run.agent,
    // A visitor's own words are echoed back, but the body is still the recording.
    prompt: prompt?.trim() ? prompt.trim().slice(0, 400) : run.prompt,
    steps: run.steps,
    mode: "recorded",
    phase: (wantsRetry ? "retry" : "main") as RunPhase,
  };

  return { script, meta };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { script, meta } = resolve(
    url.searchParams.get("run"),
    url.searchParams.get("phase"),
    url.searchParams.get("prompt"),
  );
  return streamResponse(buildStream(script, meta, request.signal));
}

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    // An empty body is fine — it falls through to the default run.
  }

  const prompt = typeof body.prompt === "string" ? body.prompt : null;

  if (body.live === true) {
    if (!LIVE_ENABLED || !process.env.ANTHROPIC_API_KEY) {
      return Response.json(
        { error: "Live mode is disabled on this deployment." },
        { status: 409 },
      );
    }
    return streamResponse(buildLiveStream(prompt?.trim() || "Summarise last week's ad spend.", request.signal));
  }

  const { script, meta } = resolve(
    typeof body.runId === "string" ? body.runId : null,
    typeof body.phase === "string" ? body.phase : null,
    prompt,
  );
  return streamResponse(buildStream(script, meta, request.signal));
}
