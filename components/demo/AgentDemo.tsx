"use client";

import { useState } from "react";
import { ErrorPanel } from "./ErrorPanel";
import { PromptBar } from "./PromptBar";
import { ReviewPanel } from "./ReviewPanel";
import { StepTimeline } from "./StepTimeline";
import { StreamOutput } from "./StreamOutput";
import { ToolInspector } from "./ToolInspector";
import { formatDuration } from "./format";
import { useRunStream } from "./useRunStream";
import { defaultPresetId, runPresets, type RunPreset } from "@/content/runs/presets";

const liveAvailable = process.env.NEXT_PUBLIC_LIVE_AGENT === "true";

function statusText(status: string): string {
  if (status === "streaming") return "running";
  if (status === "cancelled") return "cancelled";
  if (status === "error") return "failed";
  if (status === "done") return "complete";
  return "idle";
}

export function AgentDemo() {
  const initial = runPresets.find((preset) => preset.id === defaultPresetId) ?? runPresets[0];
  const [selected, setSelected] = useState<RunPreset>(initial);
  const [prompt, setPrompt] = useState(initial.prompt);
  const [live, setLive] = useState(false);
  const { state, start, retry, cancel, review } = useRunStream();

  const streaming = state.status === "streaming";
  const edited = prompt.trim() !== selected.prompt;

  const handleSelect = (preset: RunPreset) => {
    setSelected(preset);
    setPrompt(preset.prompt);
  };

  return (
    <div className="on-panel border border-panel-rule bg-panel text-panel-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 border-b border-panel-rule px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-xs text-panel-ink">
            {state.title ?? selected.label}
          </span>
          <span className="font-mono text-[0.6875rem] text-panel-ink-2">
            {state.agent ?? selected.agent} agent
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[0.6875rem] text-panel-ink-2">
          <span className={streaming ? "text-signal-bright" : undefined}>
            {statusText(state.status)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {state.elapsedMs > 0 ? formatDuration(state.elapsedMs) : "0ms"}
          </span>
        </div>
      </div>

      <PromptBar
        presets={runPresets}
        selectedId={selected.id}
        prompt={prompt}
        running={streaming}
        live={live}
        liveAvailable={liveAvailable}
        onSelect={handleSelect}
        onPromptChange={setPrompt}
        onRun={() => start({ runId: selected.id, prompt, live })}
        onCancel={cancel}
        onLiveChange={setLive}
      />

      {/* One polite region for the whole run — announcing every token would make
          this unusable with a screen reader. */}
      <p className="sr-only" role="status">
        {streaming
          ? `Run in progress: ${statusText(state.status)}.`
          : state.status === "error"
            ? `Run failed: ${state.error?.message ?? "unknown error"}`
            : state.status === "done"
              ? "Run complete. Output ready for review."
              : ""}
      </p>

      <div className="grid lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)]">
        <div className="order-2 border-panel-rule lg:order-1 lg:border-r">
          <section
            aria-label="Run steps"
            className="border-t border-panel-rule px-4 py-4 lg:border-t-0 sm:px-5"
          >
            <p className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase">
              steps
            </p>
            <div className="mt-2">
              <StepTimeline steps={state.steps} />
            </div>
          </section>

          <section aria-label="Tool calls" className="border-t border-panel-rule px-4 py-4 sm:px-5">
            <p className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase">
              tool calls
              {state.tools.length > 0 ? (
                <span className="ml-2 normal-case tracking-normal">{state.tools.length}</span>
              ) : null}
            </p>
            <div className="mt-1">
              <ToolInspector tools={state.tools} />
            </div>
          </section>
        </div>

        <div className="order-1 flex min-w-0 flex-col lg:order-2">
          <section aria-label="Streamed output" className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-4 border-b border-panel-rule px-4 pt-4 pb-2 sm:px-5">
              <p className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase">
                output
              </p>
              {edited && state.status !== "idle" ? (
                <span className="font-mono text-[0.6875rem] text-panel-ink-2">
                  custom prompt · closest recorded run
                </span>
              ) : null}
            </div>
            <StreamOutput
              text={state.text}
              streaming={streaming}
              placeholder={
                state.status === "idle"
                  ? "Output streams here, token by token, over SSE."
                  : state.status === "error"
                    ? "The run stopped before it drafted anything."
                    : "Waiting for the first token…"
              }
            />
          </section>

          {state.error ? (
            <div className="px-4 pb-4 sm:px-5">
              <ErrorPanel error={state.error} attempt={state.attempt} onRetry={retry} />
            </div>
          ) : null}

          {state.status === "done" ? (
            <ReviewPanel artifact={state.artifact} decision={state.review} onDecide={review} />
          ) : null}
        </div>
      </div>

      <p className="border-t border-panel-rule px-4 py-3 font-mono text-[0.6875rem] leading-relaxed text-panel-ink-2 sm:px-5">
        {liveAvailable
          ? "Live mode is enabled on this deployment. Unchecked, runs replay a recording."
          : "Replaying a recorded run. The SSE transport, timings and failure handling are real; the content is fixed. Live mode available on request."}
      </p>
    </div>
  );
}
