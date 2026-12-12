"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { EASE_OUT } from "./Reveal";

type LineRevealProps = {
  lines: ReactNode[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  delay?: number;
  once?: boolean;
  /** animate on mount instead of when scrolled into view (for the hero) */
  immediate?: boolean;
};

const line: Variants = {
  hidden: { y: "110%" },
  show: (custom: { i: number; delay: number }) => ({
    y: 0,
    transition: { duration: 0.85, delay: custom.delay + custom.i * 0.12, ease: EASE_OUT },
  }),
};

/**
 * Headline where each line slides up out of a mask — the "display" font is applied here.
 * The viewport observer sits on the *unclipped* wrapper (children are translated out of their
 * masks, so observing them directly would never fire) and drives the lines via variants.
 */
export function LineReveal({ lines, as: Tag = "h2", className, delay = 0, once = true, immediate = false }: LineRevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <Tag className={cn("display", className)}>
        {lines.map((l, i) => (
          <span key={i} className="block">
            {l}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className={cn("display", className)}>
      <motion.span
        className="block"
        initial="hidden"
        {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once, amount: 0.5 } })}
      >
        {lines.map((l, i) => (
          <span key={i} className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
            <motion.span className="block" variants={line} custom={{ i, delay }}>
              {l}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
