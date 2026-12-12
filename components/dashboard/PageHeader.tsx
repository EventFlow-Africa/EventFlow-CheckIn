"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, actions, aside }: { title: string; subtitle: string; actions?: ReactNode; aside?: ReactNode }) {
  return (
    <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-start justify-between gap-5">
      <div>
        <h1 className="display text-[1.85rem] sm:text-[2.1rem]">{title}</h1>
        <p className="mt-3 text-[13.5px] text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      {aside}
    </motion.header>
  );
}