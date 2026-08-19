"use client";

import { useState } from "react";
import { formatDuration, formatJson } from "./format";
import type { ToolCall } from "./types";

const statusMark: Record<ToolCall["status"], string> = {
  running: "···",
  ok: "ok",
  warn: "warn",
  error: "error",
};

function statusClass(status: ToolCall["status"]): string {
  if (status === "running") return "text-signal-bright";
  if (status === "error") return "text-error-bright";
  return "text-panel-ink-2";
}

function Row({ tool, index }: { tool: ToolCall; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = `tool-panel-${tool.id}`;

  return (
    <li className={index > 0 ? "border-t border-panel-rule/60" : ""}>
      {/* Name gets its own line so a long tool path is never truncated —
          the call signature is the whole point of the row. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start gap-2.5 py-2.5 text-left font-mono text-xs transition-colors hover:bg-panel-2"
      >
        <span aria-hidden="true" className="mt-px w-3 shrink-0 text-panel-ink-2">
          {open ? "−" : "+"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-all text-panel-ink">{tool.name}</span>
          <span className="mt-0.5 block text-[0.6875rem] text-panel-ink-2">
            {tool.durationMs !== undefined ? (
              <span className="tabular-nums">{formatDuration(tool.durationMs)} · </span>
            ) : null}
            <span className={statusClass(tool.status)}>{statusMark[tool.status]}</span>
          </span>
        </span>
      </button>

      {open ? (
        <div id={panelId} className="row-open pb-3.5">
          <dl className="flex flex-col gap-3">
            {tool.args !== undefined ? (
              <div>
                <dt className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase">
                  call
                </dt>
                <dd className="mt-1.5 overflow-x-auto border border-panel-rule bg-panel-2 p-3">
                  <pre className="font-mono text-[0.6875rem] leading-relaxed whitespace-pre text-panel-ink">
                    {formatJson(tool.args)}
                  </pre>
                </dd>
              </div>
            ) : null}

            {tool.result !== undefined ? (
              <div>
                <dt className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase">
                  result
                </dt>
                <dd className="mt-1.5 overflow-x-auto border border-panel-rule bg-panel-2 p-3">
                  <pre className="font-mono text-[0.6875rem] leading-relaxed whitespace-pre text-panel-ink">
                    {formatJson(tool.result)}
                  </pre>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      ) : null}
    </li>
  );
}

/**
 * Collapsed one-line rows the visitor can open to see the actual call and what
 * came back. Rows stay in place after a failure — a tool call that errored is
 * the most interesting row on the panel.
 */
export function ToolInspector({ tools }: { tools: ToolCall[] }) {
  if (tools.length === 0) {
    return <p className="font-mono text-xs text-panel-ink-2">No tool calls yet.</p>;
  }

  return (
    <ul className="flex flex-col">
      {tools.map((tool, index) => (
        <Row key={tool.id} tool={tool} index={index} />
      ))}
    </ul>
  );
}
