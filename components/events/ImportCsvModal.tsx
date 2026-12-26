"use client";

import { Modal } from "@/components/dashboard/Modal";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { LINKS } from "@/lib/content";
import { analyzeImport, guessMapping, parseCsv, type Mapping } from "@/lib/csv-import";
import type { EventRecord } from "@/lib/event-form";
import { dbErrorMessage, importAttendees } from "@/lib/events-db";
import { useCredits } from "@/hooks/useCredits";
import { useEventRecord, useRegistrations, useWorkspaceEvents } from "@/lib/events-store";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { CircleCheck, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Select } from "./fields";

const MAX_BYTES = 2 * 1024 * 1024;

type Props = { open: boolean; onClose: () => void; /** Pre-selects an event (used from an event's own page). */ eventId?: string };

export function ImportCsvModal({ open, onClose, eventId }: Props) {
  return (
    <Modal open={open} onClose={onClose} title="Import guest list" description="Add people from a CSV file. They're registered as approved and each gets a ticket and code.">
      {open && <ImportFlow eventId={eventId} onClose={onClose} />}
    </Modal>
  );
}

function ImportFlow({ eventId: preset, onClose }: { eventId?: string; onClose: () => void }) {
  const { notify } = useDashboard();
  const { events, loading: listLoading } = useWorkspaceEvents();
  const [chosen, setChosen] = useState(preset ?? "");
  const eventId = preset ?? chosen;
  const { event, loading: eventLoading } = useEventRecord(eventId || "none");
  const { rows: regs, loading: regsLoading } = useRegistrations(eventId || "none", !!eventId);

  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [table, setTable] = useState<string[][] | null>(null);
  const [map, setMap] = useState<Mapping>({ name: -1, email: -1, phone: -1 });
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ imported: number; skipped: number } | null>(null);
  const { available } = useCredits();

  const spots = event ? Math.max(0, (Number(event.draft.capacity) || 0) - event.registered) : 0;
  const existing = useMemo(() => new Set(regs.filter((r) => r.status !== "rejected").map((r) => r.email.toLowerCase())), [regs]);
  const analysis = useMemo(() => (table && event ? analyzeImport(table, map, event.draft.customFields, existing, spots) : null), [table, map, event, existing, spots]);

  const read = async (file: File | undefined) => {
    if (!file) return;
    setProblem("");
    if (!/\.(csv|txt)$/i.test(file.name) && !/csv|text\/plain/.test(file.type)) return setProblem("Choose a .csv file. In Excel or Sheets, use Save as / Download → CSV.");
    if (file.size > MAX_BYTES) return setProblem("That file is larger than 2 MB.");
    const parsed = parseCsv(await file.text());
    if (parsed.length < 2) return setProblem("The file needs a header row and at least one person.");
    setFileName(file.name);
    setTable(parsed);
    setMap(guessMapping(parsed[0]));
  };

  const run = async (ev: EventRecord) => {
    if (!analysis?.ready.length) return;
    setBusy(true);
    try {
      const n = await importAttendees(ev, analysis.ready);
      setDone(n);
      notify(`Imported ${n.imported} ${n.imported === 1 ? "person" : "people"}.`);
    } catch (err) {
      setProblem(err instanceof Error && !("code" in err) ? err.message : dbErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const headers = table?.[0] ?? [];
  const mapped = map.name >= 0 && map.email >= 0;
  const options = (
    <>
      <option value={-1}>Not in the file</option>
      {headers.map((h, i) => <option key={i} value={i}>{h.trim() || `Column ${i + 1}`}</option>)}
    </>
  );

  if (done !== null && event) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} role="status" className="mt-6 rounded-xl bg-emerald-50 p-6 text-center">
        <CircleCheck className="mx-auto size-9 text-emerald-600" />
        <p className="mt-3 text-sm font-semibold text-emerald-800">{done.imported} {done.imported === 1 ? "person" : "people"} imported into {event.draft.name}</p>
        <p className="mt-1 text-[12.5px] text-emerald-800/80">They&apos;re approved and can check in with their code. Tickets aren&apos;t emailed yet.{done.skipped > 0 && ` ${done.skipped} already registered, so they were skipped.`} Each new person used one credit.</p>
        <Link href={`${LINKS.events}/${event.id}`} onClick={onClose} className="mt-4 inline-block text-[13px] font-semibold text-navy hover:underline">Open the event</Link>
      </motion.div>
    );
  }

  const realEvents = events.filter((e) => e.kind === "real");

  return (
    <div className="mt-5 space-y-5">
      {!preset && (
        <label className="block text-[13px] font-semibold">
          Event
          <div className="mt-2 font-normal">
            <Select value={chosen} onChange={(e) => { setChosen(e.target.value); setTable(null); setFileName(""); setProblem(""); }} disabled={listLoading}>
              <option value="">{listLoading ? "Loading events…" : realEvents.length ? "Choose an event" : "No events yet. Create one first."}</option>
              {realEvents.map((e) => <option key={e.id} value={e.id}>{e.title}{e.status === "draft" ? " (draft)" : ""}</option>)}
            </Select>
          </div>
        </label>
      )}

      {eventId && (eventLoading || regsLoading) && <p role="status" className="flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" /> Loading event…</p>}

      {eventId && event && !regsLoading && (
        <>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); void read(e.dataTransfer.files[0]); }}
            className={cn("rounded-xl border border-dashed p-5 text-center transition-colors", dragging ? "border-navy bg-navy/[0.04]" : "border-line bg-white")}
          >
            <FileSpreadsheet className="mx-auto size-7 text-muted" />
            <button type="button" onClick={() => input.current?.click()} className="mt-2 text-[13px] font-semibold text-navy hover:underline">{fileName ? "Choose a different file" : "Choose a CSV file"}</button>
            <p className="mt-1 text-[12px] text-muted">{fileName || `Needs a header row with name and email columns (phone is optional). ${spots} ${spots === 1 ? "spot" : "spots"} left.`}</p>
            <input ref={input} type="file" accept=".csv,text/csv,text/plain" className="sr-only" tabIndex={-1} onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} />
          </div>

          {table && analysis && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {(["name", "email", "phone"] as const).map((k) => (
                  <label key={k} className="block text-[12px] font-semibold capitalize">
                    {k} column{k === "phone" && <span className="font-normal text-muted"> (optional)</span>}
                    <div className="mt-1.5 font-normal"><Select value={map[k]} onChange={(e) => setMap({ ...map, [k]: Number(e.target.value) })} aria-invalid={k !== "phone" && map[k] < 0}>{options}</Select></div>
                  </label>
                ))}
              </div>

              {!mapped ? (
                <p role="alert" className="rounded-lg bg-amber-50 px-3.5 py-3 text-[13px] font-medium text-amber-800">Pick the name and email columns to continue.</p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2 text-[12px] font-semibold">
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">{analysis.ready.length} ready to import</span>
                    {analysis.skipped.length > 0 && <span className="rounded-md bg-amber-50 px-2.5 py-1 text-amber-700">{analysis.skipped.length} skipped</span>}
                  </div>

                  {analysis.skipped.length > 0 && (
                    <details className="rounded-lg border border-line bg-white text-[12.5px]">
                      <summary className="cursor-pointer px-3.5 py-2.5 font-semibold">See skipped rows</summary>
                      <ul className="max-h-40 divide-y divide-line overflow-y-auto border-t border-line">
                        {analysis.skipped.map((s) => (
                          <li key={s.line} className="flex justify-between gap-3 px-3.5 py-2"><span className="truncate">Row {s.line}: {s.label}</span><span className="shrink-0 text-muted">{s.reason}</span></li>
                        ))}
                      </ul>
                    </details>
                  )}

                  {analysis.ready.length > available && (
                    <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
                      You have {available} credit{available === 1 ? "" : "s"} left, and this file adds {analysis.ready.length} new {analysis.ready.length === 1 ? "person" : "people"}. Each person uses one credit. <Link href={LINKS.billing} onClick={onClose} className="font-semibold underline">Buy credits</Link> or import fewer.
                    </p>
                  )}
                  {analysis.ready.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border border-line">
                      <table className="w-full text-left text-[12.5px]">
                        <thead className="bg-surface text-muted"><tr><th className="px-3 py-2 font-semibold">Name</th><th className="px-3 py-2 font-semibold">Email</th><th className="px-3 py-2 font-semibold">Phone</th></tr></thead>
                        <tbody className="divide-y divide-line">
                          {analysis.ready.slice(0, 5).map((r) => <tr key={r.line}><td className="px-3 py-2">{r.name}</td><td className="px-3 py-2">{r.email}</td><td className="px-3 py-2">{r.phone || "—"}</td></tr>)}
                        </tbody>
                      </table>
                      {analysis.ready.length > 5 && <p className="border-t border-line px-3 py-2 text-[12px] text-muted">…and {analysis.ready.length - 5} more</p>}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {problem && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700">{problem}</p>}

          <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={onClose} className="h-10 rounded-lg px-4 text-[13px] font-semibold text-muted hover:text-ink">Cancel</button>
            <button type="button" disabled={busy || !mapped || !analysis?.ready.length || analysis.ready.length > available} onClick={() => run(event)} className="flex h-10 items-center gap-2 rounded-lg bg-navy px-5 text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.98] disabled:opacity-50">
              {busy ? <><Loader2 className="size-4 animate-spin" /> Importing…</> : <><Upload className="size-4" /> Import {analysis?.ready.length ? `${analysis.ready.length} ` : ""}{analysis?.ready.length === 1 ? "person" : "people"}</>}
            </button>
          </div>
        </>
      )}
      {problem && !(eventId && event) && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700">{problem}</p>}
    </div>
  );
}