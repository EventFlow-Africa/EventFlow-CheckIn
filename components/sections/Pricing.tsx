"use client";

import { Container } from "@/components/ui/Container";
import { Counter } from "@/components/ui/Counter";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { Tilt } from "@/components/ui/Tilt";
import { LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { ArrowRight, Coins } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const FREE = 50;

export function Pricing() {
  const [attendees, setAttendees] = useState(250);
  const extra = Math.max(0, attendees - FREE);
  const fill = ((attendees - 10) / (2000 - 10)) * 100;

  return (
    <section id="pricing" className="bg-surface py-24 md:py-32">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <Reveal y={10}>
              <p className="text-xs font-bold uppercase tracking-wide text-navy">Pricing</p>
            </Reveal>
            <LineReveal lines={["Simple pricing. No", "monthly commitment."]} className="mt-4 text-3xl sm:text-4xl md:text-[2.6rem]" />
            <Reveal delay={0.25} className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
              Start with 50 free attendee credits. Purchase additional capacity whenever needed.
            </Reveal>

            <Reveal delay={0.35} className="mt-8 max-w-md rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="attendees" className="font-semibold">How many attendees?</label>
                <span className="text-lg font-extrabold tabular-nums text-navy">{attendees.toLocaleString()}</span>
              </div>
              <input
                id="attendees"
                type="range"
                min={10}
                max={2000}
                step={10}
                value={attendees}
                onChange={(e) => setAttendees(Number(e.target.value))}
                style={{ ["--fill" as string]: `${fill}%` }}
                className="range mt-4 w-full"
              />
              <div className="mt-4 grid grid-cols-2 gap-3 text-center text-xs">
                <div className="rounded-xl bg-surface py-3">
                  <p className="text-muted">Covered free</p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums">{Math.min(attendees, FREE)}</p>
                </div>
                <div className="rounded-xl bg-navy/[0.06] py-3">
                  <p className="text-muted">Additional credits</p>
                  <motion.p key={extra} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-0.5 text-xl font-extrabold tabular-nums text-navy">
                    {extra.toLocaleString()}
                  </motion.p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.45} y={10} className="mt-7">
              <Link href={LINKS.getStarted} className="group inline-flex items-center gap-2 text-sm font-bold text-navy">
                See pricing <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" />
              </Link>
            </Reveal>
          </div>

          <Reveal x={40} y={0} scale={0.95}>
            <Tilt max={7}>
              <div className="relative mx-auto max-w-sm overflow-hidden rounded-3xl border border-line bg-white p-9 text-center shadow-float">
                <motion.span aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-lime/25 blur-2xl" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 5, repeat: Infinity }} />
                <div className="relative mx-auto grid size-14 place-items-center">
                  {[0, 1].map((i) => (
                    <motion.span key={i} className="absolute inset-0 rounded-full border border-navy/30" animate={{ scale: [1, 1.9], opacity: [0.6, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 1.2 }} />
                  ))}
                  <motion.span animate={{ rotateY: [0, 360] }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} className="text-navy">
                    <Coins className="size-8" />
                  </motion.span>
                </div>
                <p className="display relative mt-3 text-[5.5rem] leading-none text-navy">
                  <Counter value={50} duration={1.6} />
                </p>
                <p className="relative mt-3 text-lg font-bold">free attendee credits</p>
                <p className="relative mt-3 text-sm text-muted">One credit. One attendee. Check-ins are always free.</p>
              </div>
            </Tilt>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
