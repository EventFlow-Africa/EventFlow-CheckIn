"use client";

import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { INTEGRATIONS } from "@/lib/content";
import { motion, useMotionTemplate, useMotionValue, useInView, useReducedMotion } from "framer-motion";
import { CheckCheck, Sheet } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";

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

/** Put each logo in public/logos/ with the file name below. Until the file exists, the small placeholder mark shows. */
const SOURCES: { name: string; logo: string; bg: string; fg: string; mark: React.ReactNode }[] = [
  { name: "Google Sheets", logo: "/logos/google-sheets.png", bg: "#0f9d58", fg: "#fff", mark: <Sheet className="size-5" strokeWidth={2.2} /> },
  { name: "Selar", logo: "/logos/selar.png", bg: "#ffffff", fg: "#111827", mark: <span className="text-[15px] font-black">S</span> },
  { name: "TixAfrica", logo: "/logos/tixafrica.png", bg: "#f97316", fg: "#fff", mark: <span className="text-[13px] font-black">Tix</span> },
  { name: "Excel", logo: "/logos/excel.png", bg: "#217346", fg: "#fff", mark: <span className="text-[15px] font-black">X</span> },
];

function Logo({ s }: { s: (typeof SOURCES)[number] }) {
  const [missing, setMissing] = useState(false);
  if (missing) return <span className="grid size-full place-items-center rounded-full" style={{ background: s.bg, color: s.fg }}>{s.mark}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={s.logo} alt={s.name} onError={() => setMissing(true)} className="size-full rounded-full object-contain p-2" />;
}

/** Logos drop from above and roll into the tray like balls. */
function CsvTray() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div ref={ref} className="relative mt-6" aria-label="Works with exports from Google Sheets, Selar, TixAfrica and Excel">
      <div className="relative flex h-20 items-end justify-center gap-2 rounded-b-2xl rounded-t-md border-x-2 border-b-2 border-dashed border-lime/40 bg-white/[0.04] px-3 pb-2">
        {SOURCES.map((s, i) => {
          const dx = 46 + i * 10;
          return (
            <motion.span
              key={s.name}
              title={s.name}
              initial={reduce ? false : { y: -340, x: dx, rotate: 0 }}
              animate={reduce ? undefined : seen ? { y: [-340, 0, -34, 0, -10, 0, 0], x: [dx, dx, 0], rotate: [0, 0, -360] } : { y: -340, x: dx, rotate: 0 }}
              transition={{
                delay: i * 0.25,
                y: { duration: 1.6, times: [0, 0.32, 0.46, 0.58, 0.68, 0.78, 1], ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn", "linear"] },
                x: { duration: 1.6, times: [0, 0.32, 1], ease: "easeOut" },
                rotate: { duration: 1.6, times: [0, 0.32, 1], ease: "easeOut" },
              }}
              style={{ background: "#ffffff", color: s.fg }}
              className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full shadow-lg ring-1 ring-black/10"
            >
              <Logo s={s} />
            </motion.span>
          );
        })}
      </div>
      <p className="mt-2 text-center text-[11px] text-white/50">Google Sheets · Selar · TixAfrica · and more</p>
    </div>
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
              <div className="mt-6 text-xs font-semibold text-white/60">{it.kind === "csv" ? "Available now" : "Optional"}</div>
              <h3 className="mt-1.5 text-base font-extrabold uppercase tracking-tight">{it.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">{it.text}</p>
              {it.kind === "csv" && <CsvTray />}
            </SpotlightCard>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-white/45">Everything here is optional. You never need it to use Check-in.</p>
      </Container>
    </section>
  );
}