"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";

export type TextFieldProps = {
  label: string;
  error?: string;
  /** Rendered inside the input on the right (e.g. a show/hide toggle). */
  trailing?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, trailing, className, id, ...rest },
  ref,
) {
  const uid = useId();
  const inputId = id ?? uid;
  const errorId = `${inputId}-error`;

  return (
    <div>
      <label htmlFor={inputId} className="text-xs font-bold text-ink">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-ink outline-none transition-all duration-200 placeholder:text-muted/50 disabled:opacity-60",
            error
              ? "border-brand-red/60 focus:ring-4 focus:ring-brand-red/10"
              : "border-line hover:border-navy/25 focus:border-navy focus:ring-4 focus:ring-navy/10",
            !!trailing && "pr-11",
            className,
          )}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errorId}
            role="alert"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden text-xs text-brand-red"
          >
            <span className="block pt-1.5">{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});