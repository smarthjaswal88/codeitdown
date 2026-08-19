"use client";

import { useRef } from "react";
import { FULL_MOTION, REDUCED_MOTION, ease, gsap, SplitText, useGSAP } from "@/lib/gsap";
import { SCRAMBLE_CHARS, loadScramble } from "@/lib/scramble";

/**
 * Scroll reveal for server-rendered children. Transform and opacity only, and
 * it never pins — content a fast scroller can't finish reading is worse than no
 * effect at all.
 *
 * Elements marked `data-split` get a SplitText line stagger (section and case
 * study headings), `data-scramble` elements decode into place like a readout
 * settling, and everything else marked `data-animate` gets a plain rise-and-fade.
 * All of it hangs off one ScrollTrigger per container, so a section arrives as a
 * single gesture rather than a sequence of unrelated effects.
 *
 * Anything with `data-animate` is pre-hidden by CSS, but only when the `js`
 * class is present — so if this never runs, the content is simply visible.
 */
export function Reveal({
  children,
  stagger = 0.09,
  className,
}: {
  children: React.ReactNode;
  stagger?: number;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, (context) => {
        const root = container.current;
        if (!root) return;

        let alive = true;
        const splits: SplitText[] = [];

        const build = async () => {
          if (!alive || !root.isConnected) return;

          // ScrambleText is only fetched if this container actually needs it.
          if (root.querySelector("[data-scramble]")) await loadScramble(gsap);
          if (!alive || !root.isConnected) return;

          // context.add keeps async-created tweens under this context's cleanup.
          context.add(() => {
            const headings = gsap.utils.toArray<HTMLElement>("[data-split]", root);
            const plain = gsap.utils.toArray<HTMLElement>(
              "[data-animate]:not([data-split])",
              root,
            );
            if (headings.length === 0 && plain.length === 0) return;

            const timeline = gsap.timeline({
              defaults: { ease: ease.out },
              scrollTrigger: { trigger: root, start: "top 70%", once: true },
            });

            for (const heading of headings) {
              const split = SplitText.create(heading, { type: "lines", mask: "lines" });
              splits.push(split);
              gsap.set(heading, { opacity: 1 });
              timeline.from(
                split.lines,
                {
                  yPercent: 106,
                  duration: 0.62,
                  stagger: 0.07,
                  // Reverting leaves plain text behind — nothing to clip on resize.
                  onComplete: () => split.revert(),
                },
                0,
              );
            }

            for (const el of gsap.utils.toArray<HTMLElement>("[data-scramble]", root)) {
              const original = el.textContent ?? "";
              timeline.to(
                el,
                {
                  duration: 1.1,
                  ease: "none",
                  scrambleText: { text: original, chars: SCRAMBLE_CHARS, speed: 0.45, revealDelay: 0.28 },
                },
                0,
              );
            }

            if (plain.length > 0) {
              timeline.fromTo(
                plain,
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, stagger, clearProps: "transform" },
                headings.length > 0 ? 0.14 : 0,
              );
            }
          });
        };

        // SplitText measures wrong against fallback metrics, so wait for fonts.
        if (document.fonts?.status === "loaded") void build();
        else void document.fonts?.ready.then(() => void build());

        return () => {
          alive = false;
          for (const split of splits) split.revert();
        };
      });

      mm.add(REDUCED_MOTION, () => {
        gsap.set(gsap.utils.toArray("[data-animate]", container.current), {
          opacity: 1,
          y: 0,
          clearProps: "transform",
        });
      });

      return () => mm.revert();
    },
    { scope: container },
  );

  return (
    <div ref={container} className={className}>
      {children}
    </div>
  );
}
