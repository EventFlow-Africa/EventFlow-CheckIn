"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

const LEVELS = [
  { label: "Weak", bar: "bg-brand-red", text: "text-brand-red" },
  { label: "Fair", bar: "bg-amber-500", text: "text-amber-600" },
  { label: "Good", bar: "bg-lime", text: "text-emerald-700" },
  { label: "Strong", bar: "bg-emerald-500", text: "text-emerald-700" },
] as const;

function score(password: string) {
  let s = 0;
  if (password.length >= 8) s++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) s++;
  if (/\d/.test(password)) s++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 14) s++;
  return s;
}

/** Four-segment meter that slides in while the user types a password. */
export function PasswordStrength({ password }: { password: string }) {
  const s = password ? Math.max(1, score(password)) : 0;
  const level = LEVELS[Math.max(0, s - 1)];
  return (
    <AnimatePresence initial={false}>
      {password && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden" aria-live="polite">
          <div className="flex items-center gap-3 pt-2.5">
            <div className="flex flex-1 gap-1.5">
              {LEVELS.map((l, i) => (
                <span key={l.label} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <motion.span className={cn("block h-full rounded-full", level.bar)} initial={false} animate={{ width: i < s ? "100%" : "0%" }} transition={{ duration: 0.3, delay: i * 0.04 }} />
                </span>
              ))}
            </div>
            <span className={cn("w-11 text-right text-[11px] font-semibold", level.text)}>{level.label}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}