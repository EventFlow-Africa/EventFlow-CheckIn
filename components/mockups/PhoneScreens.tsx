"use client";

import { useTyped } from "@/hooks/useTyped";
import { cn } from "@/lib/utils";
import { motion, type Variants } from "framer-motion";
import { CheckCheck, CircleCheck, Loader2, ShieldCheck } from "lucide-react";
import { QrArt } from "./QrArt";

export type DoorPhase = "scan" | "verify" | "success";

/** The looping "screen recording" next to "A scan. And they're in." (the door team's phone). */
export const DOOR_STEPS = [
  { id: "scan", ms: 2600 },
  { id: "verify", ms: 900 },
  { id: "success", ms: 4800 },
] as const;

export const HERO_STEPS = [
  { id: "scan", ms: 2600 },
  { id: "success", ms: 5200 },
] as const;

function MiniLogo() {
  return (
    <div className="flex flex-col items-center leading-none">
      <span className="flex items-center gap-1">
        <CheckCheck className="size-3.5 text-navy" strokeWidth={2.75} />
        <span className="text-[15px] font-extrabold tracking-tight text-ink">
          eventflow<span className="text-brand-red">.</span>
        </span>
      </span>
      <span className="mt-1 text-[6px] font-semibold uppercase tracking-[0.3em] text-muted">Event check-in</span>
    </div>
  );
}

function SecureFooter() {
  return (
    <p className="flex items-center gap-1 text-[7.5px] text-muted">
      <ShieldCheck className="size-2.5" /> Secure check-in by EventFlow
    </p>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

export function SuccessScreen() {
  const name = useTyped("Ada Okafor", true, { speed: 85, delay: 1000 });
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex h-full flex-col items-center px-5 pt-7">
      <motion.div variants={rise}>
        <MiniLogo />
      </motion.div>
      <div className="relative mt-5 grid size-16 place-items-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-emerald-400/40"
          initial={{ scale: 0.7, opacity: 0.9 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.span
          className="absolute inset-0 rounded-full bg-mint"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 14 }}
        />
        <svg viewBox="0 0 24 24" className="relative size-8 text-emerald-600" fill="none">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.25, duration: 0.5, ease: "easeOut" }}
          />
        </svg>
      </div>
      <motion.h3 variants={rise} className="mt-4 text-[17px] font-extrabold text-ink">
        Checked in!
      </motion.h3>
      <motion.p variants={rise} className="mt-1 text-center text-[9px] text-muted">
        Future Leaders Conference
      </motion.p>
      <motion.p variants={rise} className="mt-3 min-h-[20px] text-[15px] font-bold text-ink">
        {name}
        <span className="ml-px inline-block h-3.5 w-px translate-y-0.5 animate-blink bg-ink/60" />
      </motion.p>
      <motion.div
        variants={rise}
        className="relative mt-2 w-full overflow-hidden rounded-xl border border-line bg-surface px-3 py-3 text-center"
      >
        <p className="text-[6.5px] font-semibold uppercase tracking-[0.25em] text-muted">Guest code</p>
        <motion.p
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.7, type: "spring", stiffness: 300, damping: 14 }}
          className="mt-1 text-[18px] font-extrabold tracking-tight text-navy"
        >
          4827 1936
        </motion.p>
        <motion.span
          aria-hidden
          className="absolute inset-y-0 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/80 to-transparent"
          initial={{ left: "-40%" }}
          animate={{ left: "140%" }}
          transition={{ delay: 1.1, duration: 0.9, ease: "easeInOut" }}
        />
      </motion.div>
      <motion.p variants={rise} className="mt-3 flex items-center gap-1 text-[8.5px] font-semibold text-emerald-600">
        <CircleCheck className="size-3" /> Successfully checked in
      </motion.p>
      <motion.p variants={rise} className="mt-0.5 text-[8.5px] text-muted">
        Ready for the next guest.
      </motion.p>
      <motion.div variants={rise} className="mt-auto pb-5">
        <SecureFooter />
      </motion.div>
    </motion.div>
  );
}

/** Camera view with a sweeping scan line, used before the success screen in the hero phone. */
export function ScanScreen({ verifying = false }: { verifying?: boolean }) {
  return (
    <div className="flex h-full flex-col items-center px-5 pt-7">
      <MiniLogo />
      <h3 className="mt-5 text-center text-[15px] font-extrabold text-ink">Scan a ticket</h3>
      <p className="mt-1 text-[9px] text-muted">Point the camera at the guest&apos;s QR ticket.</p>
      <div className="relative mt-4 grid aspect-square w-full place-items-center overflow-hidden rounded-2xl bg-night">
        <QrArt size={128} cells={25} seed={11} className="text-white/90" />
        {[
          "left-3 top-3 border-l-2 border-t-2 rounded-tl-lg",
          "right-3 top-3 border-r-2 border-t-2 rounded-tr-lg",
          "bottom-3 left-3 border-b-2 border-l-2 rounded-bl-lg",
          "bottom-3 right-3 border-b-2 border-r-2 rounded-br-lg",
        ].map((c) => (
          <motion.span
            key={c}
            className={cn("absolute size-6 border-lime", c)}
            animate={{ scale: [1, 0.9, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          />
        ))}
        <motion.span
          className="absolute inset-x-4 h-0.5 rounded-full bg-lime shadow-[0_0_16px_3px_rgb(163_230_53/0.8)]"
          animate={{ top: ["12%", "86%", "12%"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[9px] font-medium text-muted">
        <Loader2 className="size-3 animate-spin" /> {verifying ? "Verifying ticket…" : "Looking for a code…"}
      </p>
      <div className="mt-auto pb-5">
        <SecureFooter />
      </div>
    </div>
  );
}