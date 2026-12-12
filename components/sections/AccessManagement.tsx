"use client";

import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useTyped } from "@/hooks/useTyped";
import { ACCESS_FEATURES } from "@/lib/content";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Loader2, X } from "lucide-react";
import { useState, type ReactNode } from "react";

/* Tiny interactive demos, one per feature. All purely illustrative. */
function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "bad" }) {
  return (
    <motion.span
      key={String(children)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold",
        tone === "good" && "bg-mint text-emerald-700",
        tone === "bad" && "bg-red-100 text-red-700",
        tone === "neutral" && "bg-surface text-muted",
      )}
    >
      {children}
    </motion.span>
  );
}

function InviteDemo() {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => setOk((v) => !v)} className="flex items-center gap-2 text-[10px]">
      <span className="rounded-md border border-line px-2 py-1 font-mono">INV-4821</span>
      <AnimatePresence mode="wait">{ok ? <Pill tone="good"><Check className="size-3" />Accepted</Pill> : <Pill>Tap to enter</Pill>}</AnimatePresence>
    </button>
  );
}

function ApproveDemo() {
  const [s, setS] = useState<"pending" | "yes" | "no">("pending");
  if (s !== "pending")
    return (
      <button onClick={() => setS("pending")}>
        <AnimatePresence mode="wait">{s === "yes" ? <Pill tone="good"><Check className="size-3" />Approved</Pill> : <Pill tone="bad"><X className="size-3" />Declined</Pill>}</AnimatePresence>
      </button>
    );
  return (
    <div className="flex gap-1.5 text-[10px] font-semibold">
      <button onClick={() => setS("yes")} className="rounded-md bg-navy px-2.5 py-1 text-white transition-transform hover:-translate-y-0.5">Approve</button>
      <button onClick={() => setS("no")} className="rounded-md border border-line px-2.5 py-1 transition-transform hover:-translate-y-0.5">Decline</button>
    </div>
  );
}

function CredsDemo({ run }: { run: boolean }) {
  const t = useTyped("EF-2026-83495", run, { speed: 60, delay: 400 });
  return <span className="font-mono text-[10px] font-medium text-navy">{t}<span className="animate-blink">▍</span></span>;
}

function RevokeDemo() {
  const [on, setOn] = useState(true);
  return (
    <button onClick={() => setOn((v) => !v)} className="flex items-center gap-2 text-[10px] font-semibold">
      <span className={cn("relative h-4 w-7 rounded-full transition-colors", on ? "bg-emerald-500" : "bg-red-400")}>
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("absolute top-0.5 size-3 rounded-full bg-white", on ? "right-0.5" : "left-0.5")} />
      </span>
      <span className={on ? "text-emerald-700" : "text-red-600"}>{on ? "Code active" : "Code revoked"}</span>
    </button>
  );
}

function SearchDemo() {
  const [q, setQ] = useState("ama");
  const hit = q.trim().length > 1 && "amara okafor".includes(q.trim().toLowerCase());
  return (
    <div className="flex items-center gap-2">
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Try searching for a guest" className="w-16 rounded-md border border-line bg-white px-2 py-1 text-[10px] outline-none focus:border-navy" />
      <AnimatePresence mode="wait">{hit ? <Pill tone="good">Amara Okafor</Pill> : <Pill>No match</Pill>}</AnimatePresence>
    </div>
  );
}

function ManualDemo() {
  const [s, setS] = useState<"idle" | "busy" | "done">("idle");
  const go = () => {
    if (s !== "idle") return setS("idle");
    setS("busy");
    setTimeout(() => setS("done"), 700);
  };
  return (
    <button onClick={go} className={cn("flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold transition-colors", s === "done" ? "bg-mint text-emerald-700" : "bg-navy text-white")}>
      {s === "busy" && <Loader2 className="size-3 animate-spin" />}
      {s === "done" && <Check className="size-3" />}
      {s === "idle" ? "Check in" : s === "busy" ? "Checking…" : "Checked in"}
    </button>
  );
}

function StaffDemo() {
  return (
    <div className="flex items-center gap-2 text-[10px]">
      <div className="flex -space-x-1.5">
        {["AO", "TB", "NE"].map((n) => (
          <span key={n} className="grid size-5 place-items-center rounded-full border-2 border-white bg-navy/10 text-[7px] font-bold text-navy">{n}</span>
        ))}
      </div>
      <Pill tone="good"><Check className="size-3" />Door team verified</Pill>
    </div>
  );
}

export function AccessManagement() {
  const reduce = useReducedMotion();
  const demos: Record<string, (run: boolean) => ReactNode> = {
    invite: () => <InviteDemo />,
    approve: () => <ApproveDemo />,
    creds: (run) => <CredsDemo run={run} />,
    revoke: () => <RevokeDemo />,
    search: () => <SearchDemo />,
    manual: () => <ManualDemo />,
    staff: () => <StaffDemo />,
  };

  return (
    <section className="bg-surface py-24 md:py-32">
      <Container>
        <SectionHeader eyebrow="Access management" lines={["Your event. Your rules. Your guest list."]} sub="Decide who can register, who gets a code and who walks through the door." />

        <div className="mt-14 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ACCESS_FEATURES.map((f, i) => (
            <DropCard key={f.id} index={i} reduce={!!reduce} icon={<f.icon className="size-[18px]" />} title={f.title} text={f.text} demo={demos[f.id]} />
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted">Tap the little demos — they&apos;re live.</p>
      </Container>
    </section>
  );
}

function DropCard({ index, reduce, icon, title, text, demo }: { index: number; reduce: boolean; icon: ReactNode; title: string; text: string; demo: (run: boolean) => ReactNode }) {
  const [inView, setInView] = useState(false);
  return (
    <motion.div
      initial={reduce ? false : { y: -150, opacity: 0, rotate: index % 2 ? 7 : -7, scale: 0.92 }}
      whileInView={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
      // replays every time the grid scrolls back into view
      viewport={{ once: false, amount: 0.35 }}
      onViewportEnter={() => setInView(true)}
      onViewportLeave={() => setInView(false)}
      transition={{ type: "spring", stiffness: 210, damping: 13, mass: 0.9, delay: (index % 4) * 0.14 + Math.floor(index / 4) * 0.35 }}
      whileHover={{ y: -5 }}
      className="group flex min-h-[188px] flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-navy/25 hover:shadow-[0_22px_44px_-22px_rgb(11_11_110/0.3)]"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-navy/[0.06] text-navy transition-all duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-navy group-hover:text-white">
        {icon}
      </span>
      <h3 className="mt-4 text-[15px] font-bold leading-snug">{title}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{text}</p>
      <div className="mt-auto pt-4">{demo(inView)}</div>
    </motion.div>
  );
}
