"use client";

import { useEffect } from "react";

/**
 * Lenis, deliberately standalone.
 *
 * It runs its own rAF loop and scrolls the window, so native scroll events
 * still fire and ScrollTrigger stays in sync without importing GSAP here — this
 * component lives in the root layout, and pulling GSAP in would put it in every
 * route's initial bundle. No pinning is used anywhere, so native sync is enough.
 *
 * Under `prefers-reduced-motion: reduce` Lenis never initialises and the browser
 * keeps its own instant scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;

      const lenis = new Lenis({
        duration: 0.9,
        smoothWheel: true,
        // Touch devices keep native scrolling — smoothing it costs more than it buys.
        syncTouch: false,
      });

      let frame = requestAnimationFrame(function raf(time) {
        lenis.raf(time);
        frame = requestAnimationFrame(raf);
      });

      // Same-page anchors: hand them to Lenis so the header offset is respected.
      const onClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
        const anchor = (event.target as HTMLElement | null)?.closest("a");
        if (!anchor) return;

        const href = anchor.getAttribute("href");
        if (!href?.includes("#")) return;

        const url = new URL(href, window.location.href);
        if (url.pathname !== window.location.pathname || !url.hash) return;

        const target = document.querySelector(url.hash);
        if (!target) return;

        event.preventDefault();
        lenis.scrollTo(target as HTMLElement, { offset: -72 });
        history.pushState(null, "", url.hash);
        // Keep the keyboard where the eye went.
        (target as HTMLElement).setAttribute("tabindex", "-1");
        (target as HTMLElement).focus({ preventScroll: true });
      };

      document.addEventListener("click", onClick);

      cleanup = () => {
        document.removeEventListener("click", onClick);
        cancelAnimationFrame(frame);
        lenis.destroy();
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
