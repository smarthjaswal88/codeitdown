"use client";

/**
 * Single registration point for GSAP and its plugins.
 * Everything animated imports from here, never from "gsap" directly, so
 * registration happens exactly once and stays out of server bundles.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const FULL_MOTION = "(prefers-reduced-motion: no-preference)";

/** Shared easing so the four or five motion moments feel like one system. */
export const ease = {
  out: "power3.out",
  inOut: "power2.inOut",
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
