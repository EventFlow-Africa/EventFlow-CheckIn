"use client";

import { LoadError } from "@/components/dashboard/LoadError";
import { downloadCsv, registrationsCsv } from "@/lib/csv";
import type { EventRecord } from "@/lib/event-form";
import type { Registration } from "@/lib/registration";
import { formatCode } from "@/lib/ticket";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ImportCsvModal } from "../ImportCsvModal";
import { ChevronDown, Download, Search, Upload, UserPlus } from "lucide-react";
import { useState } from "react";

const when = (ms: number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(ms);

export function RegistrationsTab({ rows, loading, error, published, event }: { rows: Registration[]; loading: boolean; error?: string; published: boolean; event: EventRecord }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const term = q.trim().toLowerCase();
  const shown = term ? rows.filter((r) => [r.name, r.email, r.phone].some((v) => v.toLowerCase().includes(term))) : rows;

  if (error) return <LoadError message={error} />;
  if (loading) return <div role="status" aria-label="Loading registrations" className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-line/70" />)}</div>;

  if (rows.length === 0) {
    return (
      <div className="grid place-items-center rounded-xl border border-dashed border-line bg-white px-6 py-16 text-center">
        <span className="grid size-11 place-items-center rounded-2xl bg-navy/8 text-navy"><UserPlus className="size-5" /></span>
        <p className="mt-4 text-sm font-semibold">No registrations yet</p>
        <p className="mt-1.5 max-w-sm text-[13px] text-muted">{published ? "They'll appear here the moment someone registers." : "Publish the event and share your link to start collecting registrations."}</p>
        <button type="button" onClick={() => setImporting(true)} className="mt-5 flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98]"><Upload className="size-4" /> Import a guest list (CSV)</button>
        <ImportCsvModal open={importing} onClose={() => setImporting(false)} eventId={event.id} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="relative w-full max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" aria-label="Search registrations" className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10" />
      </div>
      <div className="flex gap-2">
      <button type="button" onClick={() => setImporting(true)} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98]"><Upload className="size-4" /> Import CSV</button>
      <button type="button" onClick={() => downloadCsv(`${(event.draft.name || "event").replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-") || "event"}-registrations.csv`, registrationsCsv(rows, event.draft.customFields))} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98]"><Download className="size-4" /> Export CSV</button>
      </div>
      </div>
      <ImportCsvModal open={importing} onClose={() => setImporting(false)} eventId={event.id} />

      <p className="mt-4 text-[12.5px] text-muted" aria-live="polite">{shown.length} of {rows.length} {rows.length === 1 ? "registration" : "registrations"}</p>

      <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white shadow-card">
        {shown.map((r) => {
          const expanded = open === r.id;
          return (
            <li key={r.id}>
              <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : r.id)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-surface">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy/10 text-[12px] font-bold text-navy">{r.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold">{r.name}</span>
                  <span className="block truncate text-[12px] text-muted">{r.email}</span>
                </span>
                <span className="hidden text-[12px] text-muted sm:block">{when(r.createdAt)}</span>
                <span className={cn("shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold", r.status === "pending" ? "bg-amber-50 text-amber-700" : r.status === "rejected" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700")}>{r.status === "pending" ? "Pending" : r.status === "rejected" ? "Rejected" : "Registered"}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-muted transition-transform", expanded && "rotate-180")} />
              </button>
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.dl initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-surface/60 px-5 text-[13px]">
                    <div className="grid gap-1 py-3 sm:grid-cols-[160px_1fr]"><dt className="text-muted">Phone</dt><dd>{r.phone}</dd></div>
                    {r.code && <div className="grid gap-1 border-t border-line/70 py-3 sm:grid-cols-[160px_1fr]"><dt className="text-muted">Check-in code</dt><dd className="font-mono tabular-nums">{formatCode(r.code)}</dd></div>}
                    {r.answers.map((a) => (
                      <div key={a.id} className="grid gap-1 border-t border-line/70 py-3 sm:grid-cols-[160px_1fr]"><dt className="text-muted">{a.label}</dt><dd className="[overflow-wrap:anywhere]">{a.value}</dd></div>
                    ))}
                  </motion.dl>
                )}
              </AnimatePresence>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-muted">No one matches “{q}”.</li>}
      </ul>
    </div>
  );
}