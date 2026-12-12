"use client";

import { Container } from "@/components/ui/Container";
import { Counter } from "@/components/ui/Counter";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CREDIT_PACKAGES, LINKS, PACKAGE_FEATURES } from "@/lib/content";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Link from "next/link";

const BASE_RATE = CREDIT_PACKAGES[0].per;
const naira = (n: number) => `₦${n.toLocaleString("en-US")}`;

export function CreditPackages() {
  return (
    <section id="packages" className="scroll-mt-20 pb-24 md:pb-32">
      <Container>
        <SectionHeader eyebrow="Credit packages" lines={["Buy capacity when you need it."]} sub="One-time purchases. Prices in Nigerian naira." />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CREDIT_PACKAGES.map((pkg, i) => {
            const save = Math.round((1 - pkg.per / BASE_RATE) * 100);
            return (
              <motion.article
                key={pkg.credits}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: (i % 3) * 0.1, type: "spring", stiffness: 160, damping: 22 }}
                whileHover={{ y: -8 }}
                className={cn(
                  "group relative flex flex-col rounded-xl bg-white p-6 transition-shadow duration-300",
                  pkg.popular
                    ? "border-2 border-navy shadow-[0_24px_60px_-28px_rgb(11_11_110/0.5)]"
                    : "border border-line shadow-card hover:border-navy/30 hover:shadow-[0_24px_50px_-26px_rgb(11_11_110/0.35)]",
                )}
              >
                {pkg.popular && (
                  <span className="absolute -top-3 left-5 rounded-full bg-navy px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Popular choice
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{pkg.credits.toLocaleString("en-US")} credits</p>
                  {save > 0 && <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">Save {save}%</span>}
                </div>
                <p className="display mt-5 text-[2.1rem] tabular-nums">
                  <Counter value={pkg.price} prefix="₦" duration={1.1} />
                </p>
                <p className="mt-2 text-[12px] text-muted">One-time · {naira(pkg.per)} per attendee</p>

                <ul className="mt-6 space-y-3 text-[13px]">
                  {PACKAGE_FEATURES(pkg.credits).map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-navy transition-transform duration-300 group-hover:scale-125" strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`${LINKS.getStarted}?credits=${pkg.credits}`}
                  className={cn(
                    "relative mt-7 flex h-11 items-center justify-center overflow-hidden rounded-lg text-[14px] font-semibold transition-all active:scale-[0.98]",
                    pkg.popular ? "bg-navy text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] hover:bg-navy-deep" : "border border-line bg-white shadow-sm hover:border-navy hover:bg-navy hover:text-white",
                  )}
                >
                  Purchase Credits
                </Link>
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}