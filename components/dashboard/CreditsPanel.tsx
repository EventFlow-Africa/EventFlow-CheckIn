"use client";

import { LINKS } from "@/lib/content";
import Link from "next/link";
import { Counter } from "@/components/ui/Counter";
import { useCredits } from "@/hooks/useCredits";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Link2, ShoppingCart } from "lucide-react";
import { useState } from "react";

const METRICS = [
  { key: "available", label: "Available", hint: "Left to use for guests" },
  { key: "free", label: "Free credits", hint: "Starter credits from EventFlow" },
  { key: "purchased", label: "Purchased", hint: "Credits you bought" },
  { key: "used", label: "Used", hint: "One per registered guest" },
] as const;

export function CreditsPanel() {
  const [hovered, setHovered] = useState<string | null>(null);
  const live = useCredits();

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 200, damping: 24 }}
      className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6"
      aria-labelledby="credits-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="credits-title" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
            <Link2 className="size-[18px] text-navy" strokeWidth={2} /> Attendee credits
          </h2>
          <p className="mt-2 text-[13px] text-muted">One credit covers one confirmed attendee. Check-ins never use extra credits.</p>
        </div>
        <Link
          href={LINKS.billing}
          className="group flex h-9 shrink-0 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[12px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card active:scale-[0.98]"
        >
          <ShoppingCart className="size-3.5 transition-transform group-hover:-rotate-12" /> Buy credits
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {METRICS.map((m, i) => (
          <div key={m.key} className="group relative pt-3" onMouseEnter={() => setHovered(m.key)} onMouseLeave={() => setHovered(null)}>
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
            <motion.span
              aria-hidden
              className={cn("absolute left-0 top-0 h-[2px] origin-left", i === 0 ? "bg-navy" : "bg-navy/40")}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: i === 0 || hovered === m.key ? 1 : 0 }}
              style={{ width: "100%" }}
              transition={{ duration: 0.45, delay: i === 0 ? 0.3 : 0, ease: "easeOut" }}
            />
            <dt className="text-[11.5px] text-muted">{m.label}</dt>
            <dd className="display mt-2 text-[1.5rem] tabular-nums">
              <Counter value={live[m.key]} />
            </dd>
            <p className={cn("pointer-events-none absolute left-0 top-full z-10 mt-1 whitespace-nowrap text-[11px] text-muted transition-all duration-300", hovered === m.key ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>{m.hint}</p>
          </div>
        ))}
      </dl>
    </motion.section>
  );
}