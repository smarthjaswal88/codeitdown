"use client";

import { useEffect, useState } from "react";

/**
 * For the non-GSAP micro-states (streaming caret, step pulse) that need to
 * know about motion preference in render, not in a timeline.
 * Starts `true` so the first paint is always the calm one.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return reduced;
}
