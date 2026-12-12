"use client";

import { Accordion } from "@/components/ui/Accordion";
import { Container } from "@/components/ui/Container";
import { LineReveal } from "@/components/ui/LineReveal";
import { Reveal } from "@/components/ui/Reveal";
import { PRICING_FAQS } from "@/lib/content";

export function PricingFaq() {
  return (
    <section id="faq" className="scroll-mt-20 py-24 md:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal y={10}>
              <p className="text-xs font-bold uppercase tracking-wide text-navy">Pricing FAQs</p>
            </Reveal>
            <LineReveal lines={["Questions about", "credits."]} className="mt-4 text-3xl sm:text-4xl md:text-[2.6rem]" />
          </div>
          <Accordion items={PRICING_FAQS} initialOpen={null} />
        </div>
      </Container>
    </section>
  );
}