"use client";

import { STEPS } from "@/lib/event-form";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

type StepperProps = { current: number; reached: number; onSelect: (i: number) => void };

export function Stepper({ current, reached, onSelect }: StepperProps) {
  return (
    <nav aria-label="Event creation steps" className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <ol className="flex min-w-max items-center gap-2 sm:gap-4">
        {STEPS.map((s, i) => {
          const active = i === current;
          const done = i < reached && !active;
          const locked = i > reached;
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={locked}
                aria-current={active ? "step" : undefined}
                onClick={() => onSelect(i)}
                className={cn(
                  "relative flex h-10 items-center gap-2.5 rounded-lg px-3 text-[13.5px] font-medium transition-colors",
                  active ? "text-ink" : locked ? "cursor-not-allowed text-muted/60" : "text-ink/80 hover:bg-white/70",
                )}
              >
                {active && <motion.span layoutId="step-pill" className="absolute inset-0 rounded-lg bg-white shadow-card ring-1 ring-line" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative grid size-5 place-items-center text-[12px]">
                  {done ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </motion.span>
                  ) : (
                    <span className={cn("grid size-5 place-items-center rounded-full text-[11px] font-semibold", active ? "bg-navy text-white" : "text-muted")}>{i + 1}</span>
                  )}
                </span>
                <span className="relative whitespace-nowrap">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}