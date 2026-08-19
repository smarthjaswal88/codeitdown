"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Scroll progress rail, scrubbed by ScrollTrigger.
 *
 * It sits in the signal colour because it is genuinely state — how far through
 * the page you are — not decoration. It keeps working under reduced motion:
 * a progress indicator that stops reporting progress is just broken, and
 * scroll-linked movement is not the autonomous motion that setting guards
 * against.
 */
export function ScrollRail() {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bar = container.current?.querySelector<HTMLElement>("[data-bar]");
      if (!bar) return;

      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: container },
  );

  return (
    <div
      ref={container}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-14 z-50 h-px sm:top-16"
    >
      <div data-bar className="h-full origin-left scale-x-0 bg-signal" />
    </div>
  );
}
