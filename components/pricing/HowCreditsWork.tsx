"use client";

import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { motion } from "framer-motion";
import { Coins, Layers, Repeat, ScanLine } from "lucide-react";

const POINTS = [
  { icon: Coins, title: "One confirmed registration", text: "Each attendee credit covers one confirmed registration slot." },
  { icon: ScanLine, title: "Check-ins are free", text: "You do not pay again when an attendee scans their code or checks in. Repeated scans and failed verification attempts do not consume additional credits." },
  { icon: Layers, title: "Shared across events", text: "Your purchased credits can be allocated across eligible events within your workspace." },
];

export function HowCreditsWork() {
  return (
    <section className="bg-surface py-24 md:py-28">
      <Container>
        <SectionHeader eyebrow="How credits work" lines={["One credit. One attendee. That's it."]} />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.12, type: "spring", stiffness: 160, damping: 22 }}
              whileHover={{ y: -6 }}
              className="group rounded-xl border border-line bg-white p-6 shadow-card transition-shadow hover:shadow-[0_24px_50px_-26px_rgb(11_11_110/0.3)]"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-navy/[0.06] text-navy transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                <Icon className="size-5" strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 text-[16px] font-bold tracking-tight">{title}</h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{text}</p>
            </motion.div>
          ))}
        </div>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 }} className="mt-8 flex items-center justify-center gap-3 text-center text-[13.5px] text-muted">
          <Repeat className="size-4 shrink-0" />
          Pending registrations use a credit only once approved. Revoked registrations return their credit to the event.
        </motion.p>
      </Container>
    </section>
  );
}