"use client";

import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { LoadError } from "@/components/dashboard/LoadError";
import { Modal } from "@/components/dashboard/Modal";
import { LINKS } from "@/lib/content";
import { CreditsBanner } from "@/components/dashboard/CreditsBanner";
import { useCredits } from "@/hooks/useCredits";
import { validateForPublish, type EventRecord } from "@/lib/event-form";
import { dbErrorMessage, setEventState } from "@/lib/events-db";
import { useEventRecord, useRegistrations } from "@/lib/events-store";
import { registrationState, type RegistrationState } from "@/lib/registration";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CircleSlash, ExternalLink, Loader2, Pause, Pencil, Play, Rocket, Undo2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CheckInTab } from "./CheckInTab";
import { AccessTab } from "./AccessTab";
import { OverviewTab } from "./OverviewTab";
import { RegistrationsTab } from "./RegistrationsTab";

const TABS = ["Overview", "Registrations", "Access", "Check-in"] as const;
type Tab = (typeof TABS)[number];

const PILL: Record<RegistrationState | "draft", { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "bg-surface text-muted ring-1 ring-line" },
  open: { label: "Registration open", cls: "bg-emerald-50 text-emerald-700" },
  paused: { label: "Paused", cls: "bg-amber-50 text-amber-700" },
  full: { label: "Full", cls: "bg-navy/8 text-navy" },
  closed: { label: "Closed", cls: "bg-surface text-muted ring-1 ring-line" },
  "not-yet": { label: "Opens soon", cls: "bg-indigo-50 text-indigo-700" },
  unpublished: { label: "Draft", cls: "bg-surface text-muted ring-1 ring-line" },
};

export function EventWorkspace({ id }: { id: string }) {
  const { event, loading, error } = useEventRecord(id);

  if (loading) return <WorkspaceSkeleton />;
  if (error) return <div className="mx-auto max-w-[1100px] px-4 pt-8 sm:px-9"><LoadError message={error} /></div>;
  if (!event) return <NotFound />;
  return <Loaded event={event} />;
}

function Loaded({ event }: { event: EventRecord }) {
  const { notify } = useDashboard();
  const { allowance: credits } = useCredits();
  const { rows, loading: regsLoading, error: regsError } = useRegistrations(event.id);
  const [tab, setTab] = useState<Tab>("Overview");
  const [busy, setBusy] = useState<"publish" | "pause" | null>(null);
  const [confirmHide, setConfirmHide] = useState(false);

  const d = event.draft;
  const state = registrationState({ ...d, status: event.status, registered: event.registered });
  const pill = PILL[event.status === "draft" ? "draft" : state];
  const published = event.status === "published";
  const pending = rows.filter((r) => r.status === "pending").length;

  const run = async (kind: "publish" | "pause", patch: Parameters<typeof setEventState>[1], message: string) => {
    setBusy(kind);
    try {
      await setEventState(event.id, patch);
      notify(message);
    } catch (err) {
      notify(dbErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const publish = () => {
    const { errors } = validateForPublish(d, credits);
    if (Object.keys(errors).length) return notify("Finish the event details first. Open Edit to see what's missing.");
    void run("publish", { status: "published" }, "Event published. Your registration page is live.");
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 pb-14 pt-8 sm:px-6 lg:px-9">
      <Link href={LINKS.events} className="group inline-flex items-center gap-2 text-[13px] text-muted transition hover:text-ink">
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" /> All events
      </Link>
      <CreditsBanner className="mt-5" />

      <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <span className={cn("inline-block rounded-md px-2.5 py-1 text-[11px] font-semibold", pill.cls)}>{pill.label}</span>
          <h1 className="display mt-3 text-[1.7rem] [overflow-wrap:anywhere] sm:text-[2.1rem]">{d.name || "Untitled event"}</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href={`${LINKS.events}/${event.id}/edit`} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98]"><Pencil className="size-4" /> Edit</Link>
          {published ? (
            <>
              <button type="button" disabled={busy !== null} onClick={() => run("pause", { paused: !d.paused }, d.paused ? "Registration resumed." : "Registration paused.")} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98] disabled:opacity-60">
                {busy === "pause" ? <Loader2 className="size-4 animate-spin" /> : d.paused ? <Play className="size-4" /> : <Pause className="size-4" />} {d.paused ? "Resume" : "Pause"}
              </button>
              <button type="button" onClick={() => setConfirmHide(true)} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold text-muted shadow-sm transition hover:text-ink active:scale-[0.98]"><Undo2 className="size-4" /> Unpublish</button>
            </>
          ) : (
            <button type="button" disabled={busy !== null} onClick={publish} className="flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.98] disabled:opacity-60">
              {busy === "publish" ? <Loader2 className="size-4 animate-spin" /> : <Rocket className="size-4" />} Publish
            </button>
          )}
          {published && (
            <a href={`/e/${event.id}`} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.98]"><ExternalLink className="size-4" /> View page</a>
          )}
        </div>
      </motion.header>

      <div role="tablist" aria-label="Event sections" className="mt-8 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={cn("relative flex h-11 shrink-0 items-center gap-2 px-4 text-[13.5px] font-semibold transition-colors", tab === t ? "text-navy" : "text-muted hover:text-ink")}>
            {t}
            {t === "Registrations" && event.registered > 0 && <span className="rounded-full bg-navy/10 px-1.5 text-[11px] tabular-nums">{event.registered}</span>}
            {t === "Access" && pending > 0 && <span className="rounded-full bg-amber-100 px-1.5 text-[11px] tabular-nums text-amber-700">{pending}</span>}
            {tab === t && <motion.span layoutId="ws-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-navy" />}
          </button>
        ))}
      </div>

      <div className="mt-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {tab === "Overview" && <OverviewTab event={event} registrations={rows} pending={pending} state={state} onSeeAll={() => setTab("Registrations")} />}
            {tab === "Registrations" && <RegistrationsTab rows={rows} loading={regsLoading} error={regsError} published={published} event={event} />}
            {tab === "Access" && <AccessTab event={event} rows={rows} />}
            {tab === "Check-in" && <CheckInTab event={event} rows={rows} loading={regsLoading} error={regsError} />}
          </motion.div>
        </AnimatePresence>
      </div>

      <Modal open={confirmHide} onClose={() => setConfirmHide(false)} title="Unpublish this event?" description="Your registration page will stop working. Existing registrations are kept.">
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setConfirmHide(false)} className="h-10 rounded-lg px-4 text-[13px] font-semibold text-muted hover:text-ink">Keep it live</button>
          <button type="button" data-autofocus onClick={() => { setConfirmHide(false); void run("publish", { status: "draft" }, "Event unpublished."); }} className="h-10 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white hover:bg-navy-deep">Unpublish</button>
        </div>
      </Modal>
    </div>
  );
}

function WorkspaceSkeleton() {
  return (
    <div role="status" aria-label="Loading event" className="mx-auto max-w-[1100px] space-y-5 px-4 pt-10 sm:px-9">
      <div className="h-4 w-24 animate-pulse rounded bg-line/70" />
      <div className="h-9 w-2/3 animate-pulse rounded bg-line/70" />
      <div className="grid gap-4 pt-6 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-line/70" />)}</div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-[1100px] place-items-center px-4 py-16">
      <div className="max-w-sm text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-navy/8 text-navy"><CircleSlash className="size-5" /></span>
        <h1 className="display mt-6 text-[1.5rem]">Event not found</h1>
        <p className="mt-3 text-[13px] text-muted">It may have been removed, or it belongs to another account.</p>
        <Link href={LINKS.events} className="group mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-navy"><ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" /> Back to events</Link>
      </div>
    </div>
  );
}