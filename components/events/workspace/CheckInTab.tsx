"use client";

import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { LoadError } from "@/components/dashboard/LoadError";
import { pct } from "@/lib/dashboard";
import { formatWhen, type EventRecord } from "@/lib/event-form";
import { AlreadyCheckedIn, dbErrorMessage, setCheckedIn } from "@/lib/events-db";
import type { Registration } from "@/lib/registration";
import { digitsOf, formatCode, parseScan } from "@/lib/ticket";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, Loader2, ScanLine, Search, Undo2, UserCheck } from "lucide-react";
import { useState } from "react";
import { DoorLinkCard } from "./DoorLinkCard";
import { ScannerModal } from "./ScannerModal";

export function CheckInTab({ event, rows, loading, error }: { event: EventRecord; rows: Registration[]; loading: boolean; error?: string }) {
  const { notify } = useDashboard();
  const [q, setQ] = useState("");
  const [scanning, setScanning] = useState(false);
  const [working, setWorking] = useState<string | null>(null);

  const approved = rows.filter((r) => r.status === "approved");
  const arrived = approved.filter((r) => r.checkedInAt).length;
  const rate = pct(arrived, approved.length);
  const term = q.trim().toLowerCase();
  const token = parseScan(q);
  const shown = approved.filter((r) => !term || (token ? r.ticket === token : [r.name, r.email, r.phone].some((v) => v.toLowerCase().includes(term)) || (digitsOf(term).length >= 4 && !!r.code && r.code.includes(digitsOf(term)))));

  const toggle = async (r: Registration) => {
    setWorking(r.id);
    try {
      await setCheckedIn(event.id, r.id, !r.checkedInAt);
      if (!r.checkedInAt) notify(`${r.name} checked in.`);
    } catch (err) {
      notify(err instanceof AlreadyCheckedIn ? `${r.name} was already checked in.` : err instanceof Error && !("code" in err) ? err.message : dbErrorMessage(err));
    } finally {
      setWorking(null);
    }
  };

  if (error) return <LoadError message={error} />;
  const live = event.status === "published";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white p-5 shadow-card">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted">Checked in</p>
          <p className="display mt-1 text-[1.75rem] tabular-nums">{arrived}<span className="text-[1rem] text-muted"> / {approved.length}</span></p>
          <div className="mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={rate} aria-valuemin={0} aria-valuemax={100} aria-label="Check-in progress">
            <motion.div className="h-full rounded-full bg-navy" animate={{ width: `${rate}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
          </div>
          {event.draft.checkinOpens && <p className="mt-3 text-[12px] text-muted">Check-in opens {formatWhen(event.draft.checkinOpens, event.draft.timezone)}</p>}
        </div>
        <button type="button" onClick={() => setScanning(true)} disabled={!live} className="flex h-12 items-center gap-2.5 rounded-lg bg-navy px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.98] disabled:opacity-50">
          <ScanLine className="size-5" /> Scan QR
        </button>
      </div>

      <div className="mt-4"><DoorLinkCard eventId={event.id} live={live} /></div>

      {!live && <p className="mt-4 rounded-lg bg-surface px-4 py-3 text-[13px] text-muted ring-1 ring-line">Publish the event before check-in. People can only register on a published event.</p>}

      <div className="relative mt-6 max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find by name, email, phone or code" aria-label="Find an attendee" className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10" />
      </div>

      {loading ? (
        <div role="status" aria-label="Loading attendees" className="mt-4 space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-line/70" />)}</div>
      ) : approved.length === 0 ? (
        <div className="mt-4 grid place-items-center rounded-xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <span className="grid size-11 place-items-center rounded-2xl bg-navy/8 text-navy"><UserCheck className="size-5" /></span>
          <p className="mt-4 text-sm font-semibold">No approved attendees yet</p>
          <p className="mt-1.5 max-w-sm text-[13px] text-muted">Approved registrations appear here so you can check them in.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white shadow-card">
          {shown.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-5 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold">{r.name}</span>
                <span className="block truncate text-[12px] text-muted">{r.code ? `Code ${formatCode(r.code)} · ` : ""}{r.email}{r.checkedInAt ? ` · in at ${new Date(r.checkedInAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : ""}</span>
              </span>
              <button type="button" onClick={() => toggle(r)} disabled={working !== null || !live} aria-label={`${r.checkedInAt ? "Undo check-in for" : "Check in"} ${r.name}`} className={cn("flex h-9 w-32 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-semibold transition active:scale-[0.97] disabled:opacity-60", r.checkedInAt ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-navy text-white hover:bg-navy-deep")}>
                {working === r.id ? <Loader2 className="size-3.5 animate-spin" /> : r.checkedInAt ? <><Check className="size-3.5" /> Checked in <Undo2 className="size-3 opacity-60" /></> : "Check in"}
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-muted">No one matches &ldquo;{q}&rdquo;.</li>}
        </ul>
      )}

      <ScannerModal open={scanning} onClose={() => setScanning(false)} eventId={event.id} rows={rows} />
    </div>
  );
}