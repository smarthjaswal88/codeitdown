import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/**
 * Every section carries a mono label. The labels are real information — what
 * the section is, and how much of it there is — not decorative 01 / 02 / 03
 * numbering. The sections aren't a sequence.
 *
 * The header sits inside its own Reveal. It has to: anything tagged
 * `data-animate` is pre-hidden by CSS, so a tagged element with no Reveal
 * around it would never come back.
 */
export function Section({
  id,
  label,
  meta,
  heading,
  lede,
  children,
  tone = "paper",
}: {
  id: string;
  label: string;
  meta?: string;
  heading: string;
  lede?: string;
  children: ReactNode;
  tone?: "paper" | "surface";
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`border-t border-rule ${tone === "surface" ? "bg-surface" : "bg-paper"}`}
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal stagger={0.07}>
          <div
            data-animate
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 font-mono text-xs text-ink-3"
          >
            <span data-scramble className="uppercase tracking-[0.14em]">
              {label}
            </span>
            {meta ? (
              <span data-scramble className="tracking-tight">
                {meta}
              </span>
            ) : null}
          </div>

          <h2
            id={`${id}-heading`}
            data-animate
            data-split
            className="mt-4 max-w-3xl font-display text-section leading-[1.12] font-semibold tracking-tight text-balance text-ink"
          >
            {heading}
          </h2>

          {lede ? (
            <p data-animate className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-2">
              {lede}
            </p>
          ) : null}
        </Reveal>

        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}
