"use client";

import { Button } from "@/components/ui/Button";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { STEP_PANELS } from "@/components/mockups/StepPanels";
import { LINKS, STEPS } from "@/lib/content";
import { cn, clamp } from "@/lib/utils";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";

const N = STEPS.length;

function TabTrack({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const scaleX = useTransform(progress, [index / N, (index + 1) / N], [0, 1], { clamp: true });
  return <motion.span style={{ scaleX }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-navy" />;
}

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(clamp(Math.floor(v * N), 0, N - 1)));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / N) * scrollable;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  const step = STEPS[active];
  const Panel = STEP_PANELS[active];

  return (
    <section id="how-it-works" ref={ref} className="relative bg-surface" style={{ height: `${(N + 1) * 100}vh` }}>
      <div className="sticky top-0 flex h-screen min-h-[620px] flex-col justify-center overflow-hidden pt-16">
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal y={10}>
              <p className="text-xs font-bold uppercase tracking-wide text-navy">How it works</p>
            </Reveal>
            <LineReveal lines={["From registration to recognition", "in six simple steps."]} className="mt-3 text-2xl sm:text-3xl md:text-[2.25rem]" />
            <p className="mt-3 hidden text-sm text-muted sm:block">One place for your guest list, your attendee codes and every arrival.</p>
          </div>

          {/* Tabs */}
          <div className="mt-6 grid grid-cols-6 border-b border-line md:mt-8">
            {STEPS.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <button key={s.id} onClick={() => goTo(i)} className="group relative flex flex-col items-center gap-1.5 px-1 pb-4 pt-2 text-center" aria-current={on}>
                  <span className={cn("text-[10px] tabular-nums transition-colors", on ? "text-navy" : "text-muted")}>0{i + 1}</span>
                  <motion.span animate={{ scale: on ? 1.2 : 1, y: on ? -2 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className={cn("transition-colors", on || done ? "text-navy" : "text-muted group-hover:text-ink")}>
                    <s.icon className="size-5" />
                  </motion.span>
                  <span className={cn("hidden text-[11px] font-semibold leading-tight transition-colors md:block", on ? "text-navy" : "text-muted group-hover:text-ink")}>{s.tab}</span>
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-line" />
                  {done ? <span className="absolute inset-x-0 bottom-0 h-0.5 bg-navy" /> : <TabTrack progress={scrollYProgress} index={i} />}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="mt-6 grid items-center gap-6 md:mt-10 md:grid-cols-2 md:gap-12">
            <div className="min-h-[190px] md:pl-4">
              <AnimatePresence mode="wait">
                <motion.div key={step.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-navy">Step 0{active + 1}</p>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight md:text-[2rem]">{step.title}</h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">{step.text}</p>
                  {(active === 0 || active === N - 1) && (
                    <div className="mt-6">
                      <Button href={LINKS.getStarted}>Create Your Event</Button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex min-h-[300px] items-center justify-center md:min-h-[400px]">
              <AnimatePresence mode="wait">
                <Panel key={step.id} />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
