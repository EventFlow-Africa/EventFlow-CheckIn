"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

export type Step<T extends string> = { readonly id: T; readonly ms: number };

/**
 * Cycles through timed steps forever while `active` is true — like a looping screen recording.
 * `steps` must be a stable (module-level) array.
 */
export function useSequence<T extends string>(steps: readonly Step<T>[], active: boolean): T {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || reduce) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % steps.length), steps[index].ms);
    return () => clearTimeout(timer);
  }, [active, reduce, index, steps]);

  return steps[reduce ? steps.length - 1 : index].id;
}
