"use client";

import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { PhoneFrame } from "@/components/mockups/PhoneFrame";
import { CHECKIN_STEPS, SuccessScreen, WelcomeScreen, type CheckinPhase } from "@/components/mockups/PhoneScreens";
import { useSequence } from "@/hooks/useSequence";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import { Check } from "lucide-react";
import { useRef } from "react";

const PILLS: { label: string; on: CheckinPhase[] }[] = [
  { label: "Enter code", on: ["idle", "typing"] },
  { label: "Verify", on: ["press", "loading"] },
  { label: "You're in", on: ["success"] },
];

function Bullet({ children, delay }: { children: string; delay: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-3 text-sm font-medium"
    >
      <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-navy" fill="none">
        <motion.path
          d="M4 12.5l5 5L20 6.5"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ delay: delay + 0.2, duration: 0.5 }}
        />
      </svg>
      {children}
    </motion.li>
  );
}

export function AttendeeCheckin() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15%" });
  const phase = useSequence(CHECKIN_STEPS, inView);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const phoneY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const blobY = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  return (
    <section className="pb-24 md:pb-32">
      <Container>
        <div ref={ref} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal x={-40} y={0} scale={0.96}>
            <div className="relative grid place-items-center overflow-hidden rounded-3xl bg-mint py-12">
              <motion.span aria-hidden style={{ y: blobY }} className="absolute -left-10 top-6 size-40 rounded-full bg-white/50 blur-2xl" />
              <motion.span aria-hidden style={{ y: blobY }} className="absolute -right-8 bottom-4 size-48 rounded-full bg-lime/30 blur-3xl" />
              <motion.div style={{ y: phoneY }} className="relative">
                <PhoneFrame>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={phase === "success" ? "success" : "welcome"}
                      className="h-full"
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.3 }}
                    >
                      {phase === "success" ? <SuccessScreen /> : <WelcomeScreen phase={phase} />}
                    </motion.div>
                  </AnimatePresence>
                </PhoneFrame>
              </motion.div>
            </div>
          </Reveal>

          <div>
            <Reveal y={10}>
              <p className="text-xs font-bold uppercase tracking-wide text-navy">Attendee check-in</p>
            </Reveal>
            <LineReveal lines={["A code.", "And they're in."]} className="mt-4 text-4xl md:text-5xl" />
            <Reveal delay={0.3} className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
              Attendees scan your event QR code, enter their unique code and confirm their details. Ticket categories show clearly, so your door team knows who&apos;s arriving.
            </Reveal>
            <ul className="mt-7 space-y-3">
              <Bullet delay={0.4}>No app download. No attendee account.</Bullet>
              <Bullet delay={0.55}>Duplicate and revoked codes are rejected</Bullet>
            </ul>

            <Reveal delay={0.6} className="mt-9 flex flex-wrap items-center gap-2" >
              {PILLS.map((p, i) => {
                const on = p.on.includes(phase);
                const done = PILLS.findIndex((x) => x.on.includes(phase)) > i;
                return (
                  <div key={p.label} className="flex items-center gap-2">
                    <motion.span
                      animate={{ scale: on ? 1.06 : 1 }}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-300",
                        on ? "border-navy bg-navy text-white" : done ? "border-emerald-200 bg-mint text-emerald-700" : "border-line bg-white text-muted",
                      )}
                    >
                      {done ? <Check className="size-3" /> : <span className="tabular-nums">{i + 1}</span>}
                      {p.label}
                    </motion.span>
                    {i < PILLS.length - 1 && <span className="h-px w-5 bg-line" />}
                  </div>
                );
              })}
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
