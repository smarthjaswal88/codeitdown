"use client";

import type { RunPreset } from "@/content/runs/presets";

export function PromptBar({
  presets,
  selectedId,
  prompt,
  running,
  live,
  liveAvailable,
  onSelect,
  onPromptChange,
  onRun,
  onCancel,
  onLiveChange,
}: {
  presets: readonly RunPreset[];
  selectedId: string;
  prompt: string;
  running: boolean;
  live: boolean;
  liveAvailable: boolean;
  onSelect: (preset: RunPreset) => void;
  onPromptChange: (value: string) => void;
  onRun: () => void;
  onCancel: () => void;
  onLiveChange: (value: boolean) => void;
}) {
  return (
    <div className="border-b border-panel-rule px-4 py-4 sm:px-5">
      <fieldset>
        <legend className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase">
          example prompts
        </legend>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {presets.map((preset) => {
            const active = preset.id === selectedId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(preset)}
                className={`flex min-w-0 flex-col items-start gap-0.5 border px-3 py-2 text-left transition-colors ${
                  active
                    ? "border-signal-bright/70 bg-signal-bright/10"
                    : "border-panel-rule hover:border-panel-ink-2"
                }`}
              >
                <span className="font-mono text-xs text-panel-ink">{preset.label}</span>
                <span className="font-mono text-[0.6875rem] text-panel-ink-2">
                  {preset.demonstrates}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4">
        <label
          htmlFor="run-prompt"
          className="font-mono text-[0.6875rem] tracking-[0.1em] text-panel-ink-2 uppercase"
        >
          prompt
        </label>
        <textarea
          id="run-prompt"
          rows={2}
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          className="mt-1.5 w-full resize-y border border-panel-rule bg-panel-2 px-3 py-2.5 font-mono text-xs leading-relaxed text-panel-ink placeholder:text-panel-ink-2/70"
          placeholder="Ask the Analyst agent something…"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {running ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center border border-panel-rule px-5 font-mono text-[0.8125rem] text-panel-ink transition-colors hover:border-panel-ink-2"
          >
            Cancel run
          </button>
        ) : (
          <button
            type="button"
            onClick={onRun}
            className="inline-flex h-10 items-center gap-2 bg-panel-ink px-5 font-mono text-[0.8125rem] text-panel transition-colors hover:bg-white"
          >
            Run
            <span aria-hidden="true">→</span>
          </button>
        )}

        {liveAvailable ? (
          <label className="flex items-center gap-2 font-mono text-[0.6875rem] text-panel-ink-2">
            <input
              type="checkbox"
              checked={live}
              onChange={(event) => onLiveChange(event.target.checked)}
              className="size-3.5 accent-signal-bright"
            />
            call the live model
          </label>
        ) : null}
      </div>
    </div>
  );
}
