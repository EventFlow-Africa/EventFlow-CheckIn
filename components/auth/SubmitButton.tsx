"use client";

import type { AuthStatus } from "@/hooks/useAuthForm";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Loader2 } from "lucide-react";

type SubmitButtonProps = {
  status: AuthStatus;
  disabled?: boolean;
  labels: { idle: string; submitting: string; success: string };
  type?: "submit" | "button";
  onClick?: () => void;
};

export function SubmitButton({ status, disabled, labels, type = "submit", onClick }: SubmitButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-busy={status === "submitting"}
      className={cn(
        "group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg text-sm font-semibold text-white transition-all duration-300 active:scale-[0.98] disabled:pointer-events-none",
        status === "success" ? "bg-emerald-600" : "bg-navy shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] hover:-translate-y-0.5 hover:bg-navy-deep",
        disabled && status !== "success" && "opacity-90",
      )}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={status} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} className="relative flex items-center gap-2">
          {status === "submitting" && (
            <>
              <Loader2 className="size-4 animate-spin" /> {labels.submitting}
            </>
          )}
          {status === "success" && (
            <>
              <Check className="size-4" /> {labels.success}
            </>
          )}
          {status === "idle" && (
            <>
              {labels.idle} <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}