"use client";

import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { USE_CASES } from "@/lib/content";
import { cn, clamp } from "@/lib/utils";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";
import { SceneCard } from "./SceneCard";

const N = USE_CASES.length;

function StackItem({ index, progress, children }: { index: number; progress: MotionValue<number>; children: React.ReactNode }) {
  // Cards beneath the stack shrink slightly as newer ones cover them.
  const scale = useTransform(progress, [index / N, 1], [1, 1 - (N - 1 - index) * 0.035]);
  return (
    <motion.div
      style={{ scale, top: `calc(6.5rem + ${index * 14}px)`, transformOrigin: "50% 0%" }}
      className={cn("sticky h-[340px] sm:h-[420px]", index < N - 1 && "mb-[26vh]")}
    >
      {children}
    </motion.div>
  );
}

export function UseCases() {
  const stackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start 35%", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(clamp(Math.floor(v * N), 0, N - 1)));

  const goTo = (i: number) => {
    const el = stackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35 + ((i + 0.5) / N) * (el.offsetHeight - window.innerHeight * 0.65);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section id="use-cases" className="py-24 md:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* Left — sticks while the cards stack */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal y={10}>
              <p className="text-xs font-bold uppercase tracking-wide text-navy">Use cases</p>
            </Reveal>
            <LineReveal lines={["Built for every kind of", "gathering."]} className="mt-4 text-3xl sm:text-4xl md:text-[2.6rem]" />
            <Reveal delay={0.25} className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              From intimate celebrations to large conferences, EventFlow Check-in works for free and paid events alike. Native paid ticket sales are available through EventFlow Tickets.
            </Reveal>

            <ul className="mt-8 space-y-1.5">
              {USE_CASES.map((u, i) => {
                const on = i === active;
                return (
                  <motion.li key={u.id} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.07 }}>
                    <button onClick={() => goTo(i)} className={cn("group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold transition-colors", on ? "text-navy" : "text-ink/70 hover:text-ink")}>
                      {on && <motion.span layoutId="usecase-pill" className="absolute inset-0 rounded-xl bg-navy/[0.06]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                      <u.icon className={cn("relative size-[18px] shrink-0 transition-transform duration-300", on && "scale-125")} />
                      <span className="relative">{u.title}</span>
                      <motion.span className="relative ml-auto h-0.5 rounded-full bg-navy" initial={false} animate={{ width: on ? 28 : 0, opacity: on ? 1 : 0 }} />
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </div>

          {/* Right — stacking cards */}
          <div ref={stackRef} className="relative">
            {USE_CASES.map((u, i) => (
              <StackItem key={u.id} index={i} progress={scrollYProgress}>
                <SceneCard data={u} index={i} total={N} />
              </StackItem>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
