"use client";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { DashboardMockup } from "@/components/mockups/DashboardMockup";
import { PhoneFrame } from "@/components/mockups/PhoneFrame";
import { HERO_STEPS, ScanScreen, SuccessScreen } from "@/components/mockups/PhoneScreens";
import { useSequence } from "@/hooks/useSequence";
import { LINKS } from "@/lib/content";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Check, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-10%" });
  const phase = useSequence(HERO_STEPS, inView);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const dashY = useTransform(scrollYProgress, [0, 1], [0, 40]);

  return (
    <section ref={ref} id="top" className="relative overflow-hidden pb-24 pt-32 md:pb-32 md:pt-40">
      <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,black,transparent)]" />
      <div aria-hidden className="absolute -left-24 top-24 -z-10 size-96 animate-drift rounded-full bg-navy/10 blur-3xl" />
      <div aria-hidden className="absolute -right-24 top-64 -z-10 size-96 animate-drift rounded-full bg-lime/20 blur-3xl [animation-delay:-6s]" />

      <Container className="text-center">
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Link
            href="#product"
            className="group inline-flex items-center gap-2.5 rounded-full border border-line bg-white/80 px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-navy shadow-card backdrop-blur transition-all hover:border-navy/30"
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-navy/60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-navy" />
            </span>
            Event registration · Access · Attendance
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <LineReveal
          as="h1"
          immediate
          delay={0.1}
          className="mx-auto mt-8 text-[2.1rem] sm:text-5xl lg:text-[3.9rem]"
          lines={["Your Event Attendance", <span key="2" className="text-navy">Check-in in Flow</span>]}
        />

        <Reveal delay={0.5} className="mx-auto mt-7 max-w-3xl space-y-1 text-[15px] leading-relaxed text-muted md:text-base">
          <p>
            From weddings and private gatherings to conferences and large-scale events, EventFlow Check-in makes it easy to
            collect registrations, verify attendees and manage event attendance.
          </p>
          <p>Create your event, share your registration link and let your attendees check in seamlessly. No complicated setup. No mandatory integrations.</p>
        </Reveal>

        <Reveal delay={0.65} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href={LINKS.getStarted} size="lg">Create Your Event</Button>
          <Button href="#how-it-works" variant="secondary" icon="down" size="lg">See How It Works</Button>
        </Reveal>

        <Reveal delay={0.8} y={8} className="mt-5 flex items-start justify-center gap-2 text-xs text-muted sm:items-center">
          <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600 sm:mt-0" /> <span className="text-left">Start with 50 free attendee credits. No monthly subscription.</span>
        </Reveal>

        {/* Mockup */}
        <div className="relative mx-auto mt-16 max-w-5xl text-left [perspective:1600px]">
          <motion.div style={{ y: dashY }}>
            <motion.div
              initial={{ opacity: 0, y: 70, rotateX: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <DashboardMockup />
            </motion.div>
          </motion.div>

          <motion.div style={{ y: phoneY }} className="absolute -bottom-10 right-[-2%] z-10 hidden md:block">
            <motion.div
              initial={{ opacity: 0, y: 80, rotate: 10 }}
              animate={{ opacity: 1, y: 0, rotate: 4 }}
              transition={{ duration: 1.1, delay: 1.5, type: "spring", stiffness: 70, damping: 14 }}
            >
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
                <PhoneFrame scale={1.02}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={phase}
                      className="h-full"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      {phase === "scan" ? <ScanScreen /> : <SuccessScreen />}
                    </motion.div>
                  </AnimatePresence>
                </PhoneFrame>
              </motion.div>
            </motion.div>
          </motion.div>

          <AnimatePresence>
            {phase === "success" && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="absolute -bottom-6 left-3 z-10 flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-xs font-semibold shadow-float md:left-[6%]"
              >
                <span className="grid size-8 place-items-center rounded-full bg-mint text-emerald-600">
                  <CircleCheck className="size-4" />
                </span>
                One scan. A seamless welcome.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
}
