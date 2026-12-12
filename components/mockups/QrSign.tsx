"use client";

import { motion } from "framer-motion";
import { Tilt } from "@/components/ui/Tilt";
import { cn } from "@/lib/utils";
import { CheckCheck } from "lucide-react";
import { useState } from "react";
import { QrArt } from "./QrArt";

type QrSignProps = { compact?: boolean; className?: string };

/** Entrance sign with a hoverable, scanning QR code. */
export function QrSign({ compact = false, className }: QrSignProps) {
  const [scanning, setScanning] = useState(false);
  return (
    <Tilt max={7} className={className}>
      <div
        onPointerEnter={() => setScanning(true)}
        onPointerLeave={() => setScanning(false)}
        className={cn(
          "relative mx-auto flex flex-col items-center rounded-2xl bg-white text-center shadow-float",
          compact ? "w-[230px] px-5 py-5" : "w-[270px] px-7 py-8",
        )}
      >
        <span className="flex items-center gap-1">
          <CheckCheck className="size-4 text-navy" strokeWidth={2.75} />
          <span className="text-lg font-extrabold tracking-tight">
            eventflow<span className="text-brand-red">.</span>
          </span>
        </span>
        <span className="mt-0.5 text-[6px] font-semibold uppercase tracking-[0.3em] text-muted">Check-in</span>
        <p className={cn("font-bold leading-snug text-ink", compact ? "mt-3 text-sm" : "mt-5 text-lg")}>
          Future Leaders
          <br />
          Conference
        </p>
        <p className={cn("font-bold text-ink", compact ? "mt-2 text-[10px]" : "mt-4 text-xs")}>Scan to check-in</p>
        <div className="relative mt-3 overflow-hidden rounded-lg">
          <QrArt size={compact ? 130 : 170} className="text-ink" />
          <motion.span
            className="absolute inset-x-0 h-8 bg-linear-to-b from-transparent via-lime/60 to-transparent"
            initial={false}
            animate={scanning ? { top: ["-15%", "100%"], opacity: 1 } : { top: "-15%", opacity: 0 }}
            transition={scanning ? { duration: 1.1, repeat: Infinity, ease: "linear" } : { duration: 0.2 }}
          />
          {scanning && (
            <motion.span
              className="absolute inset-0 rounded-lg ring-2 ring-lime"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
        </div>
        <p className={cn("font-bold text-ink", compact ? "mt-3 text-[9px]" : "mt-5 text-[11px]")}>Your welcome starts here.</p>
        <p className="mt-1 text-[8px] text-muted">Illustrative entrance sign</p>
      </div>
    </Tilt>
  );
}
