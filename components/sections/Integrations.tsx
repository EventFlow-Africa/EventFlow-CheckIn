"use client";

import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { INTEGRATIONS } from "@/lib/content";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { CheckCheck } from "lucide-react";
import type { PointerEvent } from "react";

function SpotlightCard({ index, children }: { index: number; children: React.ReactNode }) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const bg = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, rgb(163 230 53 / 0.16), transparent 70%)`;
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };
  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={() => {
        x.set(-200);
        y.set(-200);
      }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: index * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-7 transition-colors hover:border-lime/40"
    >
      <motion.div aria-hidden style={{ background: bg }} className="pointer-events-none absolute inset-0" />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

export function Integrations() {
  return (
    <section className="relative overflow-hidden bg-night py-24 text-white md:py-32">
      <div aria-hidden className="line-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <div aria-hidden className="absolute left-1/2 top-0 size-[520px] -translate-x-1/2 rounded-full bg-lime/10 blur-3xl" />
      <Container className="relative">
        <SectionHeader
          tone="dark"
          eyebrow="Optional integrations"
          lines={["Works independently. Connects beautifully."]}
          sub="EventFlow Check-in does the whole job on its own. Connect other EventFlow products only if you want extra capabilities."
        />

        {/* hub + dashed connectors */}
        <div className="relative mt-14 hidden h-24 md:block">
          <motion.span
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="absolute left-1/2 top-0 z-10 grid size-12 -translate-x-1/2 place-items-center rounded-2xl bg-lime text-night shadow-[0_0_40px_rgb(163_230_53/0.5)]"
          >
            <CheckCheck className="size-6" strokeWidth={2.75} />
          </motion.span>
          <svg viewBox="0 0 900 96" preserveAspectRatio="none" className="absolute inset-0 size-full text-lime/50" fill="none">
            {["M450 48 C 450 80, 145 60, 145 96", "M450 48 L450 96", "M450 48 C 450 80, 755 60, 755 96"].map((d) => (
              <path key={d} d={d} stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" className="animate-dash" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </div>

        <div className="mt-6 grid gap-5 md:mt-2 md:grid-cols-3">
          {INTEGRATIONS.map((it, i) => (
            <SpotlightCard key={it.title} index={i}>
              <span className="grid size-11 place-items-center rounded-xl border border-lime/30 text-lime transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]">
                <it.icon className="size-5" />
              </span>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-white/60">
                Optional
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-lime opacity-0 transition-opacity group-hover:opacity-100">Coming soon</span>
              </div>
              <h3 className="mt-1.5 text-base font-extrabold uppercase tracking-tight">{it.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">{it.text}</p>
            </SpotlightCard>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-white/45">Integrations are optional and not yet available for connection. You never need them to use Check-in.</p>
      </Container>
    </section>
  );
}
