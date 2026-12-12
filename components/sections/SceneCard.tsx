"use client";

import { QrArt } from "@/components/mockups/QrArt";
import type { UseCase } from "@/lib/content";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, CheckCheck } from "lucide-react";
import Image from "next/image";

type SceneCardProps = { data: UseCase; index: number; total: number };

/**
 * One "picture" per gathering. Renders `data.photo` when provided; otherwise a generated scene:
 * tinted backdrop, floating guest pass and feature chips.
 */
export function SceneCard({ data, index, total }: SceneCardProps) {
  const { palette, pass, chips, icon: Icon } = data;
  const dark = palette.dark;
  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-3xl border border-black/5 shadow-[0_30px_60px_-30px_rgb(10_6_32/0.4)]"
      style={{ background: `linear-gradient(135deg, ${palette.from}, ${palette.to})` }}
    >
      {data.photo ? (
        <>
          <Image src={data.photo} alt={data.title} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
        </>
      ) : (
        <>
          <div aria-hidden className="absolute inset-0 opacity-60 [background-image:radial-gradient(rgb(255_255_255/0.7)_1.2px,transparent_1.2px)] [background-size:20px_20px]" />
          <span aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full blur-2xl" style={{ background: `${palette.accent}33` }} />
          <span aria-hidden className="absolute -bottom-20 -left-10 size-60 rounded-full blur-3xl" style={{ background: `${palette.accent}26` }} />
          <Icon aria-hidden strokeWidth={1.2} className="absolute -right-6 bottom-6 size-52 opacity-[0.1]" style={{ color: dark ? "#fff" : palette.accent }} />

          {/* Floating guest pass */}
          <motion.div
            initial={{ y: 30, opacity: 0, rotate: -6 }}
            whileInView={{ y: 0, opacity: 1, rotate: -3 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: "spring", stiffness: 90, damping: 14 }}
            className="absolute left-[6%] top-[22%] w-[64%] max-w-[270px] sm:top-[14%] sm:w-[58%]"
          >
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5 + index * 0.3, repeat: Infinity, ease: "easeInOut" }} className="rounded-2xl bg-white p-4 text-ink shadow-[0_24px_50px_-18px_rgb(10_6_32/0.45)]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[10px] font-extrabold tracking-tight">
                  <CheckCheck className="size-3 text-navy" strokeWidth={2.75} /> eventflow<span className="text-brand-red">.</span>
                </span>
                <span className="rounded-full bg-mint px-2 py-0.5 text-[8px] font-bold text-emerald-700">
                  <Check className="mr-0.5 inline size-2.5" />
                  Checked in
                </span>
              </div>
              <p className="mt-3 text-[9px] font-semibold uppercase tracking-wider text-muted">{pass.event}</p>
              <p className="mt-0.5 text-lg font-extrabold leading-tight">{pass.guest}</p>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <span className="inline-block rounded-md px-2 py-1 text-[10px] font-bold text-white" style={{ background: dark ? "#3b1b7a" : palette.accent }}>
                    {pass.category}
                  </span>
                  <p className="mt-2 font-mono text-[9px] text-muted">{pass.code}</p>
                </div>
                <QrArt size={54} cells={21} seed={index + 3} className="text-ink" />
              </div>
            </motion.div>
          </motion.div>

          {/* Feature chips */}
          {chips.map((c, i) => (
            <motion.span
              key={c}
              animate={{ y: [0, i ? 7 : -7, 0] }}
              transition={{ duration: 4.5 + i, repeat: Infinity, ease: "easeInOut" }}
              className={cn(
                "absolute rounded-full border px-3 py-1 text-[10px] font-semibold shadow-lg backdrop-blur sm:px-3.5 sm:py-1.5 sm:text-[11px]",
                i === 0 ? "right-[4%] top-[6%] sm:right-[6%] sm:top-[16%]" : "bottom-[22%] right-[6%] sm:bottom-[24%] sm:right-[10%]",
                dark ? "border-white/20 bg-white/15 text-white" : "border-white bg-white/80 text-ink",
              )}
            >
              <span className="mr-1.5 inline-block size-1.5 rounded-full" style={{ background: dark ? palette.accent : palette.accent }} />
              {c}
            </motion.span>
          ))}
        </>
      )}

      {/* Caption */}
      <div className={cn("absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-5", (dark || data.photo) && "text-white")}>
        <span className="flex items-center gap-3 text-sm font-bold md:text-base">
          <span className={cn("grid size-9 place-items-center rounded-xl", dark || data.photo ? "bg-white/15" : "bg-white/80")} style={{ color: dark || data.photo ? "#fff" : palette.accent }}>
            <Icon className="size-4.5" />
          </span>
          {data.title}
        </span>
        <span className={cn("shrink-0 text-xs font-bold tabular-nums", dark || data.photo ? "text-white/70" : "text-ink/50")}>
          0{index + 1} / 0{total}
        </span>
      </div>
    </div>
  );
}
