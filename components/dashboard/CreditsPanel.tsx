"use client";

import { Counter } from "@/components/ui/Counter";
import { CREDITS, CREDIT_HISTORY } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Link2, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useDashboard } from "./DashboardProvider";

const METRICS = [
  { key: "available", label: "Available", hint: "Ready to assign to new attendees" },
  { key: "reserved", label: "Reserved for events", hint: "Held for confirmed registrations" },
  { key: "used", label: "Used", hint: "Attendees already confirmed" },
  { key: "purchased", label: "Purchased", hint: "Credits you bought" },
  { key: "promotional", label: "Promotional", hint: "Free credits from EventFlow" },
] as const;

export function CreditsPanel({ showHistory = false }: { showHistory?: boolean }) {
  const { notify } = useDashboard();
  const [hovered, setHovered] = useState<string | null>(null);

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
        <button
          type="button"
          onClick={() => notify("Credit purchases are coming soon.")}
          className="group flex h-9 shrink-0 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[12px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card active:scale-[0.98]"
        >
          <ShoppingCart className="size-3.5 transition-transform group-hover:-rotate-12" /> Buy credits
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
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
              <Counter value={CREDITS[m.key]} />
            </dd>
            <p className={cn("pointer-events-none absolute left-0 top-full z-10 mt-1 whitespace-nowrap text-[11px] text-muted transition-all duration-300", hovered === m.key ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>{m.hint}</p>
          </div>
        ))}
      </dl>
      <p className="mt-7 text-[12px] text-muted">
        WhatsApp message credits: {CREDITS.whatsapp} · WhatsApp messaging is not connected yet.
      </p>

      {showHistory && (
        <div className="mt-6">
          <h3 className="text-[15px] font-semibold">Credit history</h3>
          <ul className="mt-3 border-t border-line">
            {CREDIT_HISTORY.map((h, i) => (
              <motion.li
                key={h.id}
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="-mx-3 flex items-center justify-between gap-4 border-b border-line px-3 py-4 transition-colors hover:bg-surface"
              >
                <div>
                  <p className="text-[14px] font-semibold">{h.title}</p>
                  <p className="mt-1 text-[12px] text-muted">{h.detail}</p>
                </div>
                <span className={cn("text-[14px] font-medium tabular-nums", h.amount > 0 ? "text-navy" : "text-muted")}>
                  {h.amount > 0 ? "+" : "−"}{Math.abs(h.amount)}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}    </motion.section>
  );
}