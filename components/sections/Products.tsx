"use client";

import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PRODUCT_FEATURES } from "@/lib/content";
import { cn } from "@/lib/utils";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const CHAIN_LINKS = 3;
const CYCLE = PRODUCT_FEATURES.length * (CHAIN_LINKS + 1) + 2; // pause at the end

/** Three interlocking links between two cards. `lit` is the index of the link currently energised (or -1). */
function Chain({ lit, delay, className }: { lit: number; delay: number; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute z-10 flex h-6 w-12 items-center justify-center", className)}>
      {Array.from({ length: CHAIN_LINKS }).map((_, j) => (
        <motion.span
          key={j}
          initial={{ scale: 0, opacity: 0, rotate: -40 }}
          whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ delay: delay + j * 0.12, type: "spring", stiffness: 380, damping: 16 }}
          className={cn(
            "-ml-1.5 block h-3.5 w-5 rounded-full border-[2.5px] bg-white transition-all duration-300 first:ml-0",
            j % 2 === 1 && "scale-y-[0.62]",
            lit === j ? "border-navy shadow-[0_0_14px_rgb(11_11_110/0.55)]" : "border-slate-300",
          )}
        />
      ))}
    </div>
  );
}

export function Products() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15%" });
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setTick((v) => (v + 1) % CYCLE), 420);
    return () => clearInterval(t);
  }, [inView, reduce]);

  const pos = hover !== null ? hover * (CHAIN_LINKS + 1) : tick;

  return (
    <section id="product" className="py-24 md:py-32">
      <Container>
        <SectionHeader eyebrow="Product" lines={["Everything you need to manage", "event attendance."]} />

        <div ref={ref} className="relative mt-16 grid gap-12 md:grid-cols-3">
          {PRODUCT_FEATURES.map((f, i) => {
            const lit = pos === i * (CHAIN_LINKS + 1);
            const chainLit = (chain: number) => {
              const local = pos - (chain * (CHAIN_LINKS + 1) + 1);
              return local >= 0 && local < CHAIN_LINKS ? local : -1;
            };
            return (
              <motion.article
                key={f.n}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.7, delay: i * 0.55, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                whileHover={{ y: -6 }}
                className={cn(
                  "relative rounded-2xl border bg-white p-7 transition-[box-shadow,border-color] duration-500",
                  lit ? "border-navy/40 shadow-[0_20px_50px_-20px_rgb(11_11_110/0.35)]" : "border-line shadow-card",
                )}
              >
                <span className={cn("grid size-11 place-items-center rounded-xl transition-all duration-500", lit ? "scale-110 bg-navy text-white" : "bg-navy/[0.06] text-navy")}>
                  <f.icon className="size-5" />
                </span>
                <p className="mt-6 text-[11px] font-bold tabular-nums text-muted">{f.n}</p>
                <h3 className="mt-2 text-base font-extrabold uppercase tracking-tight">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.text}</p>
                <span
                  aria-hidden
                  className={cn("absolute inset-x-6 bottom-0 h-0.5 origin-left rounded-full bg-navy transition-transform duration-500", lit ? "scale-x-100" : "scale-x-0")}
                />
                {i < PRODUCT_FEATURES.length - 1 && (
                  <Chain
                    lit={chainLit(i)}
                    delay={i * 0.55 + 0.35}
                    className="left-1/2 top-full mt-3 -translate-x-1/2 rotate-90 md:left-full md:top-1/2 md:mt-0 md:-translate-y-1/2 md:translate-x-0 md:rotate-0"
                  />
                )}
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
