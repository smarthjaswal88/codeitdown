"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import type {
  Artifact,
  ReviewDecision,
  RunError,
  RunMode,
  StepState,
  StreamEvent,
  ToolCall,
} from "./types";

export type RunStatus = "idle" | "streaming" | "done" | "error" | "cancelled";

export type RunState = {
  status: RunStatus;
  mode: RunMode;
  runId: string | null;
  title: string | null;
  agent: string | null;
  prompt: string | null;
  steps: StepState[];
  tools: ToolCall[];
  text: string;
  error: RunError | null;
  artifact: Artifact | null;
  review: ReviewDecision | null;
  attempt: number;
  startedAt: number | null;
  elapsedMs: number;
};

const initialState: RunState = {
  status: "idle",
  mode: "recorded",
  runId: null,
  title: null,
  agent: null,
  prompt: null,
  steps: [],
  tools: [],
  text: "",
  error: null,
  artifact: null,
  review: null,
  attempt: 1,
  startedAt: null,
  elapsedMs: 0,
};

type Action =
  | { kind: "start"; at: number }
  | { kind: "retry"; at: number }
  | { kind: "event"; event: StreamEvent; at: number }
  | { kind: "fail"; error: RunError }
  | { kind: "cancel" }
  | { kind: "settle" }
  | { kind: "tick"; at: number }
  | { kind: "review"; decision: ReviewDecision }
  | { kind: "reset" };

function reducer(state: RunState, action: Action): RunState {
  switch (action.kind) {
    case "start":
      return {
        ...initialState,
        status: "streaming",
        startedAt: action.at,
        attempt: 1,
      };

    case "retry":
      return {
        ...state,
        status: "streaming",
        error: null,
        review: null,
        attempt: state.attempt + 1,
        startedAt: action.at,
        elapsedMs: 0,
        // The failed step goes back to active; earlier history stays on screen,
        // because hiding the first attempt would misrepresent what happened.
        steps: state.steps.map((step) =>
          step.status === "error" ? { ...step, status: "active", note: undefined } : step,
        ),
      };

    case "event": {
      const { event } = action;
      const elapsed = state.startedAt ? action.at - state.startedAt : 0;

      switch (event.type) {
        case "meta":
          return {
            ...state,
            mode: event.mode,
            runId: event.runId,
            title: event.title,
            agent: event.agent,
            prompt: event.prompt,
            steps:
              state.steps.length > 0
                ? state.steps
                : event.steps.map((step) => ({ ...step, status: "pending" as const })),
          };

        case "step":
          return {
            ...state,
            steps: state.steps.map((step) =>
              step.id === event.step
                ? {
                    ...step,
                    status: event.status,
                    note: event.note ?? step.note,
                    elapsedMs:
                      event.status === "done" || event.status === "error" ? elapsed : step.elapsedMs,
                  }
                : step,
            ),
          };

        case "tool": {
          const existing = state.tools.findIndex((tool) => tool.id === event.tool.id);
          if (existing === -1) {
            return {
              ...state,
              tools: [
                ...state.tools,
                { name: "unknown", status: "running", ...event.tool } as ToolCall,
              ],
            };
          }
          const tools = state.tools.slice();
          tools[existing] = { ...tools[existing], ...event.tool };
          return { ...state, tools };
        }

        case "token":
          return { ...state, text: state.text + event.text, elapsedMs: elapsed };

        case "error":
          return {
            ...state,
            status: "error",
            error: event.error,
            elapsedMs: elapsed,
            steps: state.steps.map((step) =>
              step.id === event.error.step ? { ...step, status: "error" } : step,
            ),
          };

        case "done":
          return {
            ...state,
            status: "done",
            artifact: event.artifact ?? state.artifact,
            elapsedMs: elapsed,
            steps: state.steps.map((step) =>
              step.id === event.step ? { ...step, status: "done", elapsedMs: elapsed } : step,
            ),
          };
      }
      return state;
    }

    case "fail":
      return { ...state, status: "error", error: action.error };

    case "cancel":
      return {
        ...state,
        status: "cancelled",
        steps: state.steps.map((step) =>
          step.status === "active" ? { ...step, status: "pending" } : step,
        ),
      };

    case "settle":
      // Stream closed cleanly but the script never sent `done` or `error`.
      return state.status === "streaming" ? { ...state, status: "done" } : state;

    case "tick":
      return state.status === "streaming" && state.startedAt
        ? { ...state, elapsedMs: action.at - state.startedAt }
        : state;

    case "review":
      return { ...state, review: action.decision };

    case "reset":
      return initialState;
  }
}

type StartOptions = { runId: string; prompt?: string; live?: boolean };

/**
 * Reads the SSE stream from /api/run with fetch rather than EventSource, so the
 * run can be POSTed, aborted mid-flight, and (in live mode) carry a prompt body.
 * Frame parsing is hand-rolled because that is all SSE is: `data:` lines
 * terminated by a blank line.
 */
export function useRunStream() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  // Elapsed clock. Real information, so it keeps running under reduced motion.
  useEffect(() => {
    if (state.status !== "streaming") return;
    const timer = window.setInterval(() => dispatch({ kind: "tick", at: Date.now() }), 100);
    return () => window.clearInterval(timer);
  }, [state.status]);

  const consume = useCallback(async (body: Record<string, unknown>) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok || !response.body) {
        dispatch({
          kind: "fail",
          error: {
            code: `HTTP_${response.status}`,
            message:
              response.status === 409
                ? "Live mode is switched off on this deployment. The recorded runs still work."
                : "The run stream could not be opened.",
            retryable: true,
          },
        });
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const data = frame
            .split("\n")
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice(5).trim())
            .join("\n");
          if (!data) continue;

          try {
            const event = JSON.parse(data) as StreamEvent;
            if (mountedRef.current) dispatch({ kind: "event", event, at: Date.now() });
          } catch {
            // A malformed frame is not worth killing the run over.
          }
        }
      }

      if (mountedRef.current) dispatch({ kind: "settle" });
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return;
      if (!mountedRef.current) return;
      dispatch({
        kind: "fail",
        error: {
          code: "STREAM_DROPPED",
          message: "The connection dropped mid-run.",
          retryable: true,
        },
      });
    }
  }, []);

  const start = useCallback(
    ({ runId, prompt, live }: StartOptions) => {
      dispatch({ kind: "start", at: Date.now() });
      void consume({ runId, prompt, live });
    },
    [consume],
  );

  const retry = useCallback(() => {
    dispatch({ kind: "retry", at: Date.now() });
    void consume({ runId: state.runId ?? "failure", phase: "retry", prompt: state.prompt });
  }, [consume, state.runId, state.prompt]);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    dispatch({ kind: "cancel" });
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    dispatch({ kind: "reset" });
  }, []);

  const review = useCallback((decision: ReviewDecision) => {
    dispatch({ kind: "review", decision });
  }, []);

  return { state, start, retry, cancel, reset, review };
}
