"use client";

import { motion } from "framer-motion";
import { CircleAlert, RotateCw } from "lucide-react";

export function LoadError({ message }: { message: string }) {
  return (
    <motion.div role="alert" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-red-200 bg-red-50 p-5">
      <CircleAlert className="size-5 shrink-0 text-red-600" />
      <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-red-800">{message}</p>
      <button type="button" onClick={() => window.location.reload()} className="flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[12px] font-semibold text-red-700 shadow-sm ring-1 ring-red-200 transition hover:bg-red-100">
        <RotateCw className="size-3.5" /> Reload
      </button>
    </motion.div>
  );
}