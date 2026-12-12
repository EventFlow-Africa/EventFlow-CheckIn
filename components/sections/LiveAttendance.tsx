"use client";

import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { DashboardMockup } from "@/components/mockups/DashboardMockup";

export function LiveAttendance() {
  return (
    <section className="py-24 md:py-32">
      <Container>
        <SectionHeader eyebrow="Live attendance" lines={["Know exactly who has arrived."]} sub="See registrations, arrivals and ticket categories update as guests check in." />
        <Reveal y={60} scale={0.96} delay={0.1} className="relative mx-auto mt-14 max-w-5xl">
          <div aria-hidden className="absolute -inset-x-6 -bottom-8 top-10 -z-10 rounded-[2rem] bg-linear-to-b from-navy/10 to-transparent blur-2xl" />
          <DashboardMockup live />
        </Reveal>
        <Reveal delay={0.2} y={10} className="mt-6 text-center text-xs text-muted">
          Watch the numbers — new arrivals check in every few seconds. Try the sidebar and chart bars too.
        </Reveal>
      </Container>
    </section>
  );
}
