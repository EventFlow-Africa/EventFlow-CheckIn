"use client";

import { AnimatePresence, motion } from "framer-motion";

export function FormError({ message }: { message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden rounded-lg bg-red-50 px-3.5 text-xs text-brand-red"
        >
          <span className="block py-2.5">{message}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}