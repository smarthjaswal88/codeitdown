"use client";

import { useRef } from "react";
import { FULL_MOTION, gsap, useGSAP } from "@/lib/gsap";

/**
 * Positions are chosen to sit clear of the hero's real rules (the meta row's
 * border-y, the section boundary). A decorative hairline landing 20px from a
 * structural one reads as a mistake rather than a device.
 */
const LINES = [
  { top: "13%", drift: 2.4, duration: 9 },
  { top: "36%", drift: -3.1, duration: 12 },
  { top: "88%", drift: 1.8, duration: 10.5 },
];

/**
 * Motion moment — the hero backdrop, an instrument "measure field".
 *
 * A CSS survey grid (no per-frame paint) that GSAP moves three ways: a scrubbed
 * parallax as you scroll off the hero, hairlines drifting on their own slow
 * timelines, and a sweep crossing the field like a scan. `gsap.quickTo` adds a
 * few pixels of pointer parallax on fine-pointer devices.
 *
 * Everything is transform-only, the whole layer is aria-hidden and
 * pointer-events-none, and under reduced motion nothing moves at all — the grid
 * simply sits there, which is a perfectly good backdrop on its own.
 */
export function Backdrop() {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const root = container.current;
        if (!root) return;

        const plate = root.querySelector<HTMLElement>("[data-plate]");
        const grid = root.querySelector<HTMLElement>("[data-grid]");
        const sweep = root.querySelector<HTMLElement>("[data-sweep]");
        const lines = gsap.utils.toArray<HTMLElement>("[data-line]", root);

        // Parallax: the plate lags the page as the hero scrolls away.
        if (plate) {
          gsap.to(plate, {
            yPercent: -9,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        lines.forEach((line, index) => {
          const spec = LINES[index % LINES.length];
          gsap.to(line, {
            xPercent: spec.drift,
            duration: spec.duration,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        });

        if (sweep) {
          gsap.fromTo(
            sweep,
            { xPercent: 0 },
            {
              xPercent: 112,
              duration: 7.5,
              ease: "none",
              repeat: -1,
              repeatDelay: 5,
            },
          );
        }

        // Pointer parallax, fine pointers only — quickTo keeps it cheap.
        if (grid && window.matchMedia("(pointer: fine)").matches) {
          const moveX = gsap.quickTo(grid, "x", { duration: 0.9, ease: "power2.out" });
          const moveY = gsap.quickTo(grid, "y", { duration: 0.9, ease: "power2.out" });

          const onMove = (event: PointerEvent) => {
            const x = (event.clientX / window.innerWidth - 0.5) * 14;
            const y = (event.clientY / window.innerHeight - 0.5) * 10;
            moveX(x);
            moveY(y);
          };

          window.addEventListener("pointermove", onMove, { passive: true });
          return () => window.removeEventListener("pointermove", onMove);
        }
      });

      return () => mm.revert();
    },
    { scope: container },
  );

  return (
    <div
      ref={container}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div data-plate className="absolute -inset-x-[8%] -top-[10%] -bottom-[18%]">
        <div data-grid className="backdrop-grid absolute inset-0" />

        {LINES.map((line) => (
          <div
            key={line.top}
            data-line
            style={{ top: line.top }}
            className="backdrop-line absolute -left-[10%] h-px w-[120%]"
          />
        ))}

        <div data-sweep className="absolute inset-y-0 left-0 w-full">
          {/* Width is a percentage so the travel below can be too: at
              xPercent 112 the band is exactly off the right edge at any
              viewport size, which a fixed rem width cannot guarantee. */}
          <span className="backdrop-sweep absolute inset-y-0 -left-[12%] w-[12%]" />
        </div>
      </div>
    </div>
  );
}
