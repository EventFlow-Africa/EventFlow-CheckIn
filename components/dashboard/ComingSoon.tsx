"use client";

import { LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { ArrowLeft, Hammer } from "lucide-react";
import Link from "next/link";

export function ComingSoon({ title, note }: { title: string; note: string }) {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-[1100px] place-items-center px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-navy/8 text-navy">
          <Hammer className="size-5" />
        </span>
        <h1 className="display mt-6 text-[1.5rem]">{title}</h1>
        <p className="mt-3 text-[13px] text-muted">{note}</p>
        <Link href={LINKS.dashboard} className="group mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-navy">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" /> Back to overview
        </Link>
      </motion.div>
    </div>
  );
}