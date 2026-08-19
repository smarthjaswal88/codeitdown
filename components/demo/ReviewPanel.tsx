"use client";

import { useState } from "react";
import type { Artifact, ReviewDecision } from "./types";

const decisionCopy: Record<ReviewDecision, string> = {
  approved: "Approved",
  "changes-requested": "Changes requested",
  rejected: "Rejected",
};

/**
 * Terminal state. The run is only half the story — what a reviewer can do with
 * the output is the part most agent UIs skip.
 */
export function ReviewPanel({
  artifact,
  decision,
  onDecide,
}: {
  artifact: Artifact | null;
  decision: ReviewDecision | null;
  onDecide: (decision: ReviewDecision) => void;
}) {
  const [noting, setNoting] = useState(false);
  const [note, setNote] = useState("");

  return (
    <div className="border-t border-panel-rule px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-mono text-xs tracking-[0.1em] text-panel-ink-2 uppercase">
          review
        </span>
        {artifact ? (
          <span className="font-mono text-[0.6875rem] text-panel-ink-2">
            routes to {artifact.routesTo}
          </span>
        ) : null}
      </div>

      {artifact ? (
        <p className="mt-2 text-[0.9375rem] text-panel-ink">
          {artifact.title}
          <span className="ml-2 font-mono text-[0.6875rem] text-panel-ink-2">{artifact.kind}</span>
        </p>
      ) : null}

      {decision ? (
        <div className="mt-4 border border-panel-rule bg-panel-2 px-3.5 py-3">
          <p className="font-mono text-xs text-panel-ink">
            {decisionCopy[decision]}
            <span className="text-panel-ink-2"> · recorded against this run</span>
          </p>
          {note.trim() ? (
            <p className="mt-2 text-[0.875rem] leading-relaxed text-panel-ink-2">“{note.trim()}”</p>
          ) : null}
          <p className="mt-2 font-mono text-[0.6875rem] leading-relaxed text-panel-ink-2">
            In production this decision routes to the human approval chain and the output stays
            unpublished until the chain clears it.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onDecide("approved")}
              className="inline-flex h-9 items-center bg-panel-ink px-4 font-mono text-xs text-panel transition-colors hover:bg-white"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => setNoting((value) => !value)}
              aria-expanded={noting}
              className="inline-flex h-9 items-center border border-panel-rule px-4 font-mono text-xs text-panel-ink transition-colors hover:border-panel-ink-2"
            >
              Request changes
            </button>
            <button
              type="button"
              onClick={() => onDecide("rejected")}
              className="inline-flex h-9 items-center border border-panel-rule px-4 font-mono text-xs text-panel-ink transition-colors hover:border-error-bright hover:text-error-bright"
            >
              Reject
            </button>
          </div>

          {noting ? (
            <div className="row-open mt-3">
              <label
                htmlFor="review-note"
                className="font-mono text-[0.6875rem] tracking-[0.08em] text-panel-ink-2 uppercase"
              >
                what needs to change
              </label>
              <textarea
                id="review-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Cap the bid rule at 10%, not 12%."
                className="mt-1.5 w-full resize-y border border-panel-rule bg-panel-2 px-3 py-2 font-mono text-xs text-panel-ink placeholder:text-panel-ink-2/70"
              />
              <button
                type="button"
                onClick={() => onDecide("changes-requested")}
                className="mt-2 inline-flex h-9 items-center bg-panel-ink px-4 font-mono text-xs text-panel transition-colors hover:bg-white"
              >
                Send back
              </button>
            </div>
          ) : null}

          <p className="mt-3 font-mono text-[0.6875rem] leading-relaxed text-panel-ink-2">
            Nothing publishes from here. In production the decision routes to a human approval
            chain.
          </p>
        </>
      )}
    </div>
  );
}
