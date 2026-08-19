"use client";

import type { gsap as GsapType } from "gsap";

/**
 * ScrambleTextPlugin, loaded on demand.
 *
 * It is only ever needed after hydration (a decode effect on labels), so it is
 * dynamically imported rather than registered in lib/gsap.ts — that keeps it out
 * of the initial bundle and off the critical path. The promise is memoised so
 * several callers share one request and one registration.
 */
let pending: Promise<void> | null = null;

export function loadScramble(gsap: typeof GsapType): Promise<void> {
  pending ??= import("gsap/ScrambleTextPlugin").then(({ ScrambleTextPlugin }) => {
    gsap.registerPlugin(ScrambleTextPlugin);
  });
  return pending;
}

/** Uppercase plus digits reads like a machine resolving, not like noise. */
export const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
