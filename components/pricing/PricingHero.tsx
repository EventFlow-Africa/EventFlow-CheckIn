"use client";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function PricingHero() {
  return (
    <section className="relative overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <motion.div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-navy/[0.06] blur-3xl animate-drift" />
      <Container className="relative text-center">
        <Reveal y={10}>
          <Link href="#packages" className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wide text-navy shadow-card transition hover:-translate-y-0.5 hover:border-navy/30">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-navy/60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-navy" />
            </span>
            Attendee credits <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <LineReveal as="h1" immediate lines={["Simple pricing.", <span key="b" className="text-navy">No monthly commitment.</span>]} className="mt-8 text-[2.4rem] sm:text-5xl md:text-[3.6rem]" />
        <Reveal delay={0.35} y={14} className="mx-auto mt-7 max-w-3xl text-[15px] leading-relaxed text-muted">
          Start with 50 free attendee credits. Purchase additional capacity whenever your event needs it. No recurring subscriptions. No complicated plans.
        </Reveal>
        <Reveal delay={0.45} y={14} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button href={LINKS.getStarted}>Get 50 Free Credits</Button>
          <Button href="/#how-it-works" variant="secondary" icon="down">Explore How It Works</Button>
        </Reveal>
      </Container>
    </section>
  );
}