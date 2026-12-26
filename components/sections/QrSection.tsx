"use client";

import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { QrSign } from "@/components/mockups/QrSign";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export function QrSection() {
  return (
    <section className="pb-24 md:pb-32">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <Reveal y={10}>
              <p className="text-xs font-bold uppercase tracking-wide text-navy">Guest QR tickets</p>
            </Reveal>
            <LineReveal lines={["One QR ticket.", "For every guest."]} className="mt-4 text-4xl md:text-5xl" />
            <Reveal delay={0.3} className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
              Every confirmed guest gets a personal ticket with their own QR code and 8-digit code. Your door team scans it, or types the code, and the guest is checked in.
            </Reveal>
            <Reveal delay={0.45} y={10} className="mt-6 flex items-center gap-3 text-sm font-medium">
              <motion.span
                whileInView={{ rotate: [0, -12, 0] }}
                viewport={{ once: true }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="grid size-5 place-items-center rounded-full bg-navy text-white"
              >
                <Check className="size-3" />
              </motion.span>
              Duplicate codes are rejected at the door
            </Reveal>
            <Reveal delay={0.55} y={10} className="mt-6 text-xs text-muted">
              Hover the ticket to see it scan →
            </Reveal>
          </div>

          <Reveal x={40} y={0} scale={0.96} className="order-1 lg:order-2">
            <div className="relative grid place-items-center overflow-hidden rounded-3xl bg-surface px-6 py-14">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute size-72 rounded-full border border-navy/10"
                  animate={{ scale: [0.7, 1.5], opacity: [0.6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, delay: i * 1.3, ease: "easeOut" }}
                />
              ))}
              <QrSign className="relative" />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}