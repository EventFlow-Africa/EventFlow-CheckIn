"use client";

import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tilt } from "@/components/ui/Tilt";
import { START_OPTIONS } from "@/lib/content";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

function CreateArt() {
  return (
    <div className="mt-5 space-y-2">
      {[88, 64, 76].map((w, i) => (
        <motion.div key={i} className="h-2 rounded-full bg-navy/10" initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.15, duration: 0.8 }} />
      ))}
    </div>
  );
}

function ImportArt() {
  return (
    <div className="mt-5 space-y-1.5">
      {["Amara Okafor", "Tunde Bello", "Ngozi Eze"].map((n, i) => (
        <motion.div
          key={n}
          className="flex items-center justify-between rounded-md bg-surface px-2.5 py-1.5 text-[10px] font-medium"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 + i * 0.2 }}
        >
          {n}
          <span className="text-[9px] font-semibold text-navy">EF-26-{4821 + i}</span>
        </motion.div>
      ))}
    </div>
  );
}

function ConnectArt() {
  return (
    <div className="mt-5 flex items-center justify-center gap-0 opacity-60">
      <span className="grid size-9 place-items-center rounded-lg border border-line bg-surface text-[9px] font-bold">Tix</span>
      <svg width="64" height="12" className="text-navy/40">
        <line x1="0" y1="6" x2="64" y2="6" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" className="animate-dash" />
      </svg>
      <span className="grid size-9 place-items-center rounded-lg border border-navy/30 bg-navy/5 text-[9px] font-bold text-navy">Chk</span>
    </div>
  );
}

const ART = [CreateArt, ImportArt, ConnectArt];

export function StartAnywhere() {
  return (
    <section className="bg-surface py-24 md:py-32">
      <Container>
        <SectionHeader
          eyebrow="Independent by design"
          lines={["Start from anywhere."]}
          sub={
            <>
              <p>You don&apos;t need another event platform to manage your attendance.</p>
              <p className="mx-auto mt-4 max-w-xl">Create your event directly on EventFlow Check-in, build a registration page and start collecting attendees.</p>
            </>
          }
        />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {START_OPTIONS.map((o, i) => {
            const Art = ART[i];
            return (
              <motion.div
                key={o.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <Tilt max={5} className="h-full">
                  <div className="group h-full rounded-2xl border border-line bg-white p-7 shadow-card transition-all duration-300 hover:border-navy/25 hover:shadow-[0_24px_50px_-24px_rgb(11_11_110/0.35)]">
                    <span className="grid size-11 place-items-center rounded-xl bg-navy/[0.06] text-navy transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-110 group-hover:bg-navy group-hover:text-white">
                      <o.icon className="size-5" />
                    </span>
                    <p className={cn("mt-6 flex items-center gap-2 text-[11px] font-semibold", o.available ? "text-muted" : "text-muted")}>
                      {o.available && <span className="size-1.5 rounded-full bg-emerald-500" />}
                      {o.status}
                    </p>
                    <h3 className="mt-1.5 text-[17px] font-bold">{o.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{o.text}</p>
                    <Art />
                  </div>
                </Tilt>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
