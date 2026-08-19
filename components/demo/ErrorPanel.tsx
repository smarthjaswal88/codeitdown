"use client";

import { formatDuration } from "./format";
import type { RunError } from "./types";

/** The failure path, on display rather than hidden. */
export function ErrorPanel({
  error,
  attempt,
  onRetry,
}: {
  error: RunError;
  attempt: number;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="border border-error-bright/40 bg-error-bright/[0.07] px-4 py-4 sm:px-5"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-xs tracking-[0.08em] text-error-bright uppercase">
          run failed
        </span>
        <span className="font-mono text-[0.6875rem] text-panel-ink-2">
          {error.code}
          {attempt > 1 ? ` · attempt ${attempt}` : ""}
        </span>
      </div>

      <p className="mt-2 max-w-prose text-[0.9375rem] leading-relaxed text-panel-ink">
        {error.message}
      </p>

      {error.retryable ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-9 items-center bg-panel-ink px-4 font-mono text-xs text-panel transition-colors hover:bg-white"
          >
            Retry with backoff
          </button>
          {error.retryAfterMs ? (
            <span className="font-mono text-[0.6875rem] text-panel-ink-2">
              retry-after {formatDuration(error.retryAfterMs)} · batch size will be reduced
            </span>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 font-mono text-[0.6875rem] text-panel-ink-2">
          Not retryable — this one needs a person.
        </p>
      )}
    </div>
  );
}
