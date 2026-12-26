"use client";

import { useEffect, useState } from "react";

/**
 * Hydration-safe, runtime-reactive prefers-reduced-motion hook.
 * Always returns false during SSR and first client render (zero hydration mismatch),
 * then syncs immediately on mount and subscribes to live OS media-query changes.
 */
export function useSafeReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Hydration-safe fine-pointer / hover-capability detector so touch devices
 * skip mouse-only hover lifts, tilt calculations, and fixed cursor glow layers.
 */
export function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFine(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setFine(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return fine;
}
