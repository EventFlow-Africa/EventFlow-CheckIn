"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  /** false = animation replays every time the element re-enters the viewport */
  once?: boolean;
  amount?: number;
  className?: string;
};

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, y = 24, x = 0, scale = 1, once = true, amount = 0.2, className }: RevealProps) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.75, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
