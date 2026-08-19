"use client";

import { useRef } from "react";
import { FULL_MOTION, gsap, useGSAP } from "@/lib/gsap";
import { SCRAMBLE_CHARS, loadScramble } from "@/lib/scramble";

/**
 * The one text animation above the fold: the mono eyebrow decodes into place,
 * like a readout settling.
 *
 * Deliberately not the H1 — that is the LCP element, and gating it on hydration
 * cost 2.4s of render delay when it was animated this way. This label is small
 * and inconsequential to the metric, so it can afford to wait for JavaScript.
 * The real text is server-rendered, so with JS off (or reduced motion on) it is
 * simply there.
 */
export function HeroEyebrow({ text }: { text: string }) {
  const container = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const el = container.current;
        if (!el) return;

        let alive = true;
        void loadScramble(gsap).then(() => {
          if (!alive || !el.isConnected) return;
          // Tuned so the decode is actually watchable: at 1.1s it resolved
          // inside ~600ms and was over before anyone noticed it started.
          gsap.to(el, {
            duration: 1.5,
            ease: "none",
            scrambleText: {
              text,
              chars: SCRAMBLE_CHARS,
              speed: 0.4,
              revealDelay: 0.45,
            },
          });
        });

        return () => {
          alive = false;
          el.textContent = text;
        };
      });

      return () => mm.revert();
    },
    { scope: container },
  );

  return (
    <p ref={container} className="font-mono text-xs tracking-[0.14em] text-ink-3 uppercase">
      {text}
    </p>
  );
}
