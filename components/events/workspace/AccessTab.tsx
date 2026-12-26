"use client";

import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { OutOfCredits, setRegistrationStatus } from "@/lib/events-db";
import type { EventRecord } from "@/lib/event-form";
import type { Registration } from "@/lib/registration";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, MailCheck, Undo2, X } from "lucide-react";
import { useState } from "react";

export function AccessTab({ event, rows }: { event: EventRecord; rows: Registration[] }) {
  const { notify } = useDashboard();
  const [working, setWorking] = useState<string | null>(null);
  const pending = rows.filter((r) => r.status === "pending");
  const rejected = rows.filter((r) => r.status === "rejected");
  const capacity = Number(event.draft.capacity) || 0;
  const approval = event.draft.access === "approval";

  const act = async (r: Registration, next: "approved" | "rejected" | "pending") => {
    if (r.status === "rejected" && event.registered >= capacity) return notify("The event is full. Raise the capacity to restore this registration.");
    setWorking(r.id);
    try {
      await setRegistrationStatus(event.id, r, next);
    } catch (err) {
      notify(err instanceof OutOfCredits ? err.message : err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setWorking(null);
    }
  };

  const approveAll = async () => {
    setWorking("all");
    try {
      for (const r of pending) await setRegistrationStatus(event.id, r, "approved");
      notify(`Approved ${pending.length} ${pending.length === 1 ? "registration" : "registrations"}.`);
    } catch (err) {
      notify(err instanceof OutOfCredits ? err.message : err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setWorking(null);
    }
  };

  return (
    <div className="space-y-8">
      {!approval && (
        <p className="rounded-xl bg-surface px-5 py-4 text-[13px] text-muted ring-1 ring-line">
          This event doesn&apos;t need approval, so people are registered as soon as they sign up. Turn on &quot;Approval required&quot; in Edit → Access if you want to review each one.
        </p>
      )}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold">Waiting for approval {pending.length > 0 && <span className="ml-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] text-amber-700">{pending.length}</span>}</h2>
          {pending.length > 1 && (
            <button type="button" onClick={approveAll} disabled={working !== null} className="flex h-9 items-center gap-2 rounded-lg bg-navy px-3.5 text-[12.5px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.98] disabled:opacity-60">
              {working === "all" ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Approve all
            </button>
          )}
        </div>

        {pending.length === 0 ? (
          <div className="mt-4 grid place-items-center rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><MailCheck className="size-5" /></span>
            <p className="mt-4 text-sm font-semibold">Nothing to review</p>
            <p className="mt-1.5 text-[13px] text-muted">New registrations that need your approval will show up here.</p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white shadow-card">
            <AnimatePresence initial={false}>
              {pending.map((r) => (
                <motion.li key={r.id} layout exit={{ opacity: 0, height: 0 }} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold">{r.name}</span>
                    <span className="block truncate text-[12px] text-muted">{r.email} · {r.phone}</span>
                  </span>
                  <button type="button" disabled={working !== null} onClick={() => act(r, "rejected")} className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-semibold text-red-600 transition hover:bg-red-50 active:scale-[0.97] disabled:opacity-60"><X className="size-3.5" /> Reject</button>
                  <button type="button" disabled={working !== null} onClick={() => act(r, "approved")} className="flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-[12.5px] font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.97] disabled:opacity-60">
                    {working === r.id ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Approve
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      {rejected.length > 0 && (
        <section>
          <h2 className="text-[15px] font-semibold">Rejected <span className="ml-1 text-[12px] font-normal text-muted">Their spots were freed</span></h2>
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {rejected.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{r.name}</span><span className="block truncate text-[12px] text-muted">{r.email}</span></span>
                <button type="button" disabled={working !== null} onClick={() => act(r, "pending")} className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold text-navy transition hover:bg-navy/5 disabled:opacity-60"><Undo2 className="size-3.5" /> Move back to review</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}