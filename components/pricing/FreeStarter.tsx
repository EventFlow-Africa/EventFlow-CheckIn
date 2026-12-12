"use client";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Counter } from "@/components/ui/Counter";
import { FREE_STARTER, LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export function FreeStarter() {
  return (
    <section aria-labelledby="free-starter" className="pb-20 md:pb-28">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: "spring", stiffness: 140, damping: 22 }}
          className="grid gap-10 rounded-2xl border border-line bg-surface p-7 md:grid-cols-[1fr_1.4fr] md:p-10"
        >
          <div>
            <p id="free-starter" className="text-[10.5px] font-bold uppercase tracking-wide text-navy">Free starter</p>
            <p className="display mt-4 text-5xl">
              <Counter value={0} prefix="₦" duration={0.6} />
            </p>
            <p className="mt-4 text-[14px] text-muted">{FREE_STARTER.credits} attendee credits, once per workspace</p>
            <div className="mt-6"><Button href={LINKS.getStarted}>Get Started Free</Button></div>
          </div>
          <ul className="grid content-start gap-x-8 gap-y-3.5 sm:grid-cols-2">
            {FREE_STARTER.features.map((f, i) => (
              <motion.li
                key={f}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.06 }}
                className="flex items-start gap-3 text-[14px]"
              >
                <motion.span initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.06, type: "spring", stiffness: 400, damping: 14 }} className="mt-0.5 grid size-4 shrink-0 place-items-center text-navy">
                  <Check className="size-4" strokeWidth={2.5} />
                </motion.span>
                {f}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </Container>
    </section>
  );
}