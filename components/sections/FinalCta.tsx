"use client";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { LINKS } from "@/lib/content";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Check } from "lucide-react";
import type { PointerEvent } from "react";

export function FinalCta() {
  const reduce = useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const my = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    my.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section className="relative overflow-hidden bg-night py-24 text-center text-white md:py-32">
      <div aria-hidden className="line-grid absolute inset-0 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_50%,black,transparent)]" />
      <span aria-hidden className="absolute -left-20 top-0 size-80 animate-drift rounded-full bg-navy/60 blur-3xl" />
      <span aria-hidden className="absolute -right-20 bottom-0 size-80 animate-drift rounded-full bg-lime/15 blur-3xl [animation-delay:-7s]" />

      {/* arrivals popping in */}
      {[
        { l: "12%", t: "26%", d: 0 },
        { l: "84%", t: "34%", d: 1.1 },
        { l: "20%", t: "72%", d: 2.2 },
        { l: "76%", t: "76%", d: 3.3 },
      ].map((p, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute hidden size-9 place-items-center rounded-full border border-lime/40 bg-lime/10 text-lime md:grid"
          style={{ left: p.l, top: p.t }}
          animate={{ scale: [0, 1, 1, 0], opacity: [0, 1, 1, 0], y: [10, 0, -6, -16] }}
          transition={{ duration: 4.4, repeat: Infinity, delay: p.d, times: [0, 0.2, 0.75, 1] }}
        >
          <Check className="size-4" />
        </motion.span>
      ))}

      <Container className="relative">
        <LineReveal lines={["Make every arrival count."]} className="text-4xl text-white sm:text-5xl md:text-6xl" />
        <Reveal delay={0.25} className="mx-auto mt-6 max-w-xl text-[15px] text-white/70">
          Start managing your event registrations and attendance with a simpler, smarter check-in experience.
        </Reveal>
        <Reveal delay={0.4} className="mt-9 flex justify-center">
          <motion.div style={{ x: mx, y: my }} onPointerMove={onMove} onPointerLeave={onLeave} className="p-6">
            <Button href={LINKS.getStarted} size="lg" className="shadow-[0_0_50px_-8px_rgb(60_60_255/0.8)]">
              Create Your Free Event
            </Button>
          </motion.div>
        </Reveal>
        <Reveal delay={0.5} y={8} className="-mt-3 text-xs text-white/55">50 free attendee credits. No monthly subscription.</Reveal>
      </Container>
    </section>
  );
}
