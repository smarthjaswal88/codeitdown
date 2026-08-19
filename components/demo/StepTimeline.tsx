"use client";

import { formatDuration } from "./format";
import type { StepState } from "./types";

const statusLabel: Record<StepState["status"], string> = {
  pending: "pending",
  active: "running",
  done: "done",
  error: "failed",
};

function Marker({ status }: { status: StepState["status"] }) {
  if (status === "active") {
    return (
      <span className="relative flex size-2.5 shrink-0 items-center justify-center">
        <span className="signal-pulse absolute inset-0 rounded-full" />
        <span className="relative size-2.5 rounded-full bg-signal-bright" />
      </span>
    );
  }
  if (status === "done") {
    return <span className="size-2.5 shrink-0 bg-panel-ink-2" />;
  }
  if (status === "error") {
    return (
      <span className="flex size-2.5 shrink-0 items-center justify-center font-mono text-[0.875rem] leading-none text-error-bright">
        ×
      </span>
    );
  }
  return <span className="size-2.5 shrink-0 border border-panel-rule" />;
}

/**
 * The run's stage list. Status and elapsed time are real information pulled
 * from the stream, not decoration — which is why they get the mono face.
 */
export function StepTimeline({ steps }: { steps: StepState[] }) {
  if (steps.length === 0) {
    return (
      <p className="font-mono text-xs text-panel-ink-2">
        No run yet. Pick a prompt and press Run.
      </p>
    );
  }

  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => (
        <li
          key={step.id}
          className={`flex items-start gap-3 py-2.5 font-mono text-xs ${
            index > 0 ? "border-t border-panel-rule/60" : ""
          }`}
        >
          <span className="mt-1">
            <Marker status={step.status} />
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={
                step.status === "pending"
                  ? "text-panel-ink-2"
                  : step.status === "error"
                    ? "text-error-bright"
                    : step.status === "active"
                      ? "text-signal-bright"
                      : "text-panel-ink"
              }
            >
              {step.label}
            </span>
            <span className="sr-only"> — {statusLabel[step.status]}</span>
            {step.note ? (
              <span className="mt-1 block text-[0.6875rem] leading-relaxed text-panel-ink-2">
                {step.note}
              </span>
            ) : null}
          </span>

          <span className="shrink-0 tabular-nums text-panel-ink-2">
            {step.elapsedMs !== undefined ? formatDuration(step.elapsedMs) : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}
