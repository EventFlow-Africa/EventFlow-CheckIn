"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

type Options = { speed?: number; delay?: number };

/** Types `text` out character by character while `run` is true. Resets when `run` flips off. */
export function useTyped(text: string, run: boolean, { speed = 55, delay = 0 }: Options = {}) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduce) return;
    if (!run) {
      const reset = setTimeout(() => setCount(0), 0);
      return () => clearTimeout(reset);
    }
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += 1;
      setCount(i);
      if (i < text.length) timer = setTimeout(tick, speed + Math.random() * 35);
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [text, run, speed, delay, reduce]);

  return reduce ? text : text.slice(0, count);
}
