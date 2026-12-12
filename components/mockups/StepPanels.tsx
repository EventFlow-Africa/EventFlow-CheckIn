"use client";

import { Counter } from "@/components/ui/Counter";
import { useSequence } from "@/hooks/useSequence";
import { useTyped } from "@/hooks/useTyped";
import { REG_LINK_PLACEHOLDER } from "@/lib/content";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, Clock, Copy, KeyRound, Mail, MapPin, MessageCircle, Share2, ShieldCheck, Ticket, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { PhoneFrame } from "./PhoneFrame";
import { HERO_STEPS, ScanScreen, SuccessScreen } from "./PhoneScreens";
import { QrSign } from "./QrSign";

function Shell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full max-w-[460px] rounded-2xl border border-line bg-white p-6 shadow-float", className)}
    >
      {children}
    </motion.div>
  );
}

/* 1 — Create */
const ROWS: { icon: LucideIcon; value: string; label: string }[] = [
  { icon: Calendar, value: "Product Launch Conference", label: "Event name" },
  { icon: MapPin, value: "Eko Convention Centre, Lagos", label: "Venue" },
  { icon: ShieldCheck, value: "Approval required", label: "Registration" },
  { icon: Ticket, value: "250 attendee credits", label: "Capacity" },
];

function CreateRow({ icon: Icon, value, label, index }: (typeof ROWS)[number] & { index: number }) {
  const typed = useTyped(value, true, { speed: 38, delay: 300 + index * 900 });
  return (
    <motion.li initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.12 }} className="flex items-center gap-4 border-b border-line py-4 last:border-0">
      <span className="grid size-9 place-items-center rounded-lg bg-navy/[0.06] text-navy">
        <Icon className="size-4" />
      </span>
      <span className="ml-auto text-right">
        <span className="block min-h-[18px] text-[13px] font-bold">{typed}</span>
        <span className="text-[10px] text-muted">{label}</span>
      </span>
    </motion.li>
  );
}

export function CreatePanel() {
  return (
    <Shell>
      <h4 className="text-base font-bold">Create an Event</h4>
      <ul className="mt-2">
        {ROWS.map((r, i) => (
          <CreateRow key={r.label} {...r} index={i} />
        ))}
      </ul>
      <p className="mt-3 text-[10px] text-muted">Illustrative event setup</p>
    </Shell>
  );
}

/* 2 — Share */
export function SharePanel() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setCopied(true), 1600);
    return () => clearTimeout(t);
  }, []);
  const chips: { icon: LucideIcon; label: string }[] = [
    { icon: MessageCircle, label: "WhatsApp" },
    { icon: Mail, label: "Email" },
    { icon: Share2, label: "Social" },
  ];
  return (
    <Shell>
      <h4 className="text-base font-bold">Registration link</h4>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-surface p-2 pl-3.5">
        <span className="truncate text-[12px] font-medium text-navy">{REG_LINK_PLACEHOLDER}</span>
        <button
          onClick={() => setCopied((c) => !c)}
          className={cn("ml-auto flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold transition-colors", copied ? "bg-mint text-emerald-700" : "bg-navy text-white")}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {chips.map((c, i) => (
          <motion.button
            key={c.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.12 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-2 rounded-xl border border-line py-4 text-[11px] font-semibold hover:border-navy/30"
          >
            <c.icon className="size-5 text-navy" />
            {c.label}
          </motion.button>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between rounded-xl bg-surface px-4 py-3 text-[12px]">
        <span className="text-muted">Registered via your link</span>
        <span className="text-lg font-extrabold tabular-nums text-navy">
          <Counter value={38} duration={2.4} />
        </span>
      </div>
    </Shell>
  );
}

/* 3 — Codes */
const GUESTS = [
  { name: "Amara Okafor", code: "EF-2026-83495", pending: false },
  { name: "Tunde Bello", code: "EF-2026-83496", pending: false },
  { name: "Ngozi Eze", code: "EF-2026-83497", pending: true },
];

export function CodesPanel() {
  const [approved, setApproved] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setApproved(true), 2200);
    return () => clearTimeout(t);
  }, []);
  return (
    <Shell>
      <div className="flex items-center justify-between">
        <h4 className="text-base font-bold">Attendee codes</h4>
        <motion.span animate={{ rotate: [0, -14, 14, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }} className="grid size-8 place-items-center rounded-lg bg-navy/[0.06] text-navy">
          <KeyRound className="size-4" />
        </motion.span>
      </div>
      <ul className="mt-4 space-y-2.5">
        {GUESTS.map((g, i) => {
          const ok = !g.pending || approved;
          return (
            <motion.li key={g.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.18 }} className="flex items-center justify-between rounded-xl border border-line p-3.5">
              <span>
                <span className="block text-[13px] font-bold">{g.name}</span>
                <AnimatePresence mode="wait">
                  <motion.span key={String(ok)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-0.5 block font-mono text-[11px] text-muted">
                    {ok ? g.code : "Awaiting approval…"}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className={cn("flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors", ok ? "bg-mint text-emerald-700" : "bg-amber-100 text-amber-700")}>
                {ok ? <Check className="size-3" /> : <Clock className="size-3" />}
                {ok ? "Approved" : "Pending"}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </Shell>
  );
}

/* 4 — QR */
export function QrPanel() {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ type: "spring", stiffness: 140, damping: 16 }}>
      <QrSign compact />
    </motion.div>
  );
}

/* 5 — Scan */
export function ScanPanel() {
  const phase = useSequence(HERO_STEPS, true);
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="relative">
      <PhoneFrame scale={0.7}>
        <AnimatePresence mode="wait">
          <motion.div key={phase} className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {phase === "scan" ? <ScanScreen /> : <SuccessScreen />}
          </motion.div>
        </AnimatePresence>
      </PhoneFrame>
      <AnimatePresence>
        {phase === "success" && (
          <motion.span
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute -right-24 top-1/3 hidden rounded-xl border border-line bg-white px-3 py-2 text-[11px] font-semibold shadow-float sm:block"
          >
            Door team sees <b className="text-navy">VIP ACCESS</b>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* 6 — Live */
export function LivePanel() {
  const [n, setN] = useState(312);
  useEffect(() => {
    const t = setInterval(() => setN((v) => v + 1 + Math.floor(Math.random() * 3)), 900);
    return () => clearInterval(t);
  }, []);
  const bars = [14, 22, 31, 40, 52, 61, 74, 88];
  return (
    <Shell>
      <div className="flex items-center justify-between">
        <h4 className="text-base font-bold">Live attendance</h4>
        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-emerald-400" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
          Live
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-surface p-4">
          <p className="text-[10px] text-muted">Checked in</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums text-navy">{n}</p>
        </div>
        <div className="rounded-xl bg-surface p-4">
          <p className="text-[10px] text-muted">Yet to arrive</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">{Math.max(0, 1200 - n)}</p>
        </div>
      </div>
      <div className="mt-4 flex h-24 items-end gap-1.5 rounded-xl bg-surface p-3">
        {bars.map((b, i) => (
          <motion.span key={i} className="flex-1 origin-bottom rounded-t bg-navy" style={{ height: `${b}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.07, type: "spring", stiffness: 160, damping: 16 }} />
        ))}
      </div>
    </Shell>
  );
}

export const STEP_PANELS = [CreatePanel, SharePanel, CodesPanel, QrPanel, ScanPanel, LivePanel];
