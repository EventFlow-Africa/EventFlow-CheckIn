"use client";

import { Counter } from "@/components/ui/Counter";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

const TONES = {
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-indigo-50 text-indigo-700",
  amber: "bg-amber-50 text-amber-500",
} as const;

type StatCardProps = {
  label: string;
  value: number;
  suffix?: string;
  hint: string;
  icon: LucideIcon;
  tone: keyof typeof TONES;
  index: number;
};

export function StatCard({ label, value, suffix, hint, icon: Icon, tone, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 220, damping: 24 }}
      whileHover={{ y: -4 }}
      className="group rounded-xl border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-[0_20px_40px_-20px_rgb(11_11_110/0.25)]"
    >
      <div className="flex items-start justify-between">
        <p className="text-[13px] text-muted">{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-lg transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110", TONES[tone])}>
          <Icon className="size-4" strokeWidth={2} />
        </span>
      </div>
      <p className="display mt-5 text-[1.75rem] tabular-nums">
        <Counter value={value} suffix={suffix} />
      </p>
      <p className="mt-3 text-[11.5px] text-muted">{hint}</p>
    </motion.div>
  );
}