"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

type AccordionProps = { items: { q: string; a: string }[]; initialOpen?: number | null };

/** Single-open FAQ accordion with staggered entrance. */
export function Accordion({ items, initialOpen = 0 }: AccordionProps) {
  const [open, setOpen] = useState<number | null>(initialOpen);

  return (
    <ul className="border-t border-line">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <motion.li key={f.q} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: i * 0.04, duration: 0.5 }} className="border-b border-line">
            <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[15px] font-medium">
              <span className={cn("transition-colors", isOpen ? "text-navy" : "group-hover:text-navy")}>{f.q}</span>
              <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className={cn("shrink-0", isOpen ? "text-navy" : "text-muted")}>
                <ChevronDown className="size-4" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <p className="max-w-xl pb-6 text-sm leading-relaxed text-muted">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ul>
  );
}