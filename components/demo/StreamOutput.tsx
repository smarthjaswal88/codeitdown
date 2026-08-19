"use client";

import { useEffect, useRef } from "react";

/**
 * The drafted output. Set in the body face, not mono: this is a document a
 * person has to read and sign off, not machine log output.
 */
export function StreamOutput({
  text,
  streaming,
  placeholder,
}: {
  text: string;
  streaming: boolean;
  placeholder: string;
}) {
  const endRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // Follow the stream, but only while it is actually growing.
  useEffect(() => {
    if (!streaming || !boxRef.current) return;
    const box = boxRef.current;
    const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    if (nearBottom) box.scrollTop = box.scrollHeight;
  }, [text, streaming]);

  return (
    <div
      ref={boxRef}
      aria-busy={streaming}
      className="max-h-[22rem] min-h-[8rem] overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
    >
      {text.length === 0 ? (
        <p className="font-mono text-xs text-panel-ink-2">{placeholder}</p>
      ) : (
        <p className="text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-panel-ink">
          {text}
          {streaming ? (
            <span
              ref={endRef}
              aria-hidden="true"
              className="caret ml-0.5 inline-block h-[1.05em] w-[0.5ch] translate-y-[0.15em] bg-signal-bright"
            />
          ) : null}
        </p>
      )}
    </div>
  );
}
