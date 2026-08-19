import { HeroEyebrow } from "./HeroEyebrow";
import { Backdrop } from "@/components/shared/Backdrop";
import { profile } from "@/content/profile";

/**
 * The H1 is the LCP element, so it is server-rendered and revealed by CSS —
 * nothing about it waits on hydration. The two client children are deliberately
 * inconsequential to that metric: a decorative backdrop and a small mono label.
 */
export function Hero() {
  return (
    <section id="top" className="relative isolate">
      <Backdrop />

      <div className="mx-auto max-w-6xl px-5 pt-28 pb-16 sm:px-8 sm:pt-36 sm:pb-24">
        <HeroEyebrow text={profile.name} />

        <h1 className="hero-rise mt-6 max-w-[19ch] font-display text-display leading-[0.98] font-bold tracking-[-0.03em] text-ink sm:max-w-[22ch]">
          {profile.hero.h1}
        </h1>

        <p
          className="hero-in mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-2 sm:mt-7 sm:text-xl"
          style={{ "--hero-step": 0 } as React.CSSProperties}
        >
          {profile.hero.sub}
        </p>

        <ul
          className="hero-in mt-8 flex flex-col border-y border-rule py-3 font-mono text-xs text-ink-3 sm:flex-row sm:items-center"
          style={{ "--hero-step": 1 } as React.CSSProperties}
        >
          {profile.hero.meta.map((item, index) => (
            <li key={item} className="flex items-center py-1 sm:py-0">
              {index > 0 ? (
                <span aria-hidden="true" className="hidden text-rule-strong sm:mx-3 sm:inline">
                  ·
                </span>
              ) : null}
              {item}
            </li>
          ))}
        </ul>

        <div
          className="hero-in mt-8 flex flex-wrap items-center gap-3"
          style={{ "--hero-step": 2 } as React.CSSProperties}
        >
          <a
            href="#demo"
            className="inline-flex h-11 items-center gap-2 bg-ink px-5 font-mono text-[0.8125rem] text-paper transition-colors hover:bg-ink-2"
          >
            See it running
            <span aria-hidden="true">↓</span>
          </a>
          <a
            href={profile.contact.resume}
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center gap-2 border border-rule-strong px-5 font-mono text-[0.8125rem] text-ink transition-colors hover:border-ink"
          >
            Resume
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
