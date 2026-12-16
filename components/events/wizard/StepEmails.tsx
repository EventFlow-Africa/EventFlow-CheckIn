"use client";

import { DEFAULT_EMAILS, EMAIL_META, EMAIL_TOKENS, fillTemplate, withCode, type EmailKind } from "@/lib/event-form";
import { formatWhen } from "@/lib/event-form";
import { MapPin, QrCode, RotateCcw } from "lucide-react";
import { useRef } from "react";
import type { StepProps } from "./StepDetails";

const ORDER: EmailKind[] = ["confirmation", "reminder", "checkin"];

function Card({ kind, draft, set, errors }: StepProps & { kind: EmailKind }) {
  const meta = EMAIL_META[kind];
  const t = draft.emails[kind];
  const box = useRef<HTMLTextAreaElement>(null);
  const update = (patch: Partial<typeof t>) => set("emails", { ...draft.emails, [kind]: { ...t, ...patch } });

  const insert = (token: string) => {
    const el = box.current;
    const at = el?.selectionStart ?? t.body.length;
    const end = el?.selectionEnd ?? at;
    // The code appears once per message: inserting it moves it.
    const left = token === EMAIL_TOKENS.code ? t.body.slice(0, at).split(token).join("") : t.body.slice(0, at);
    const right = token === EMAIL_TOKENS.code ? t.body.slice(end).split(token).join("") : t.body.slice(end);
    update({ body: left + token + right });
    const caret = left.length + token.length;
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(caret, caret); });
  };

  const tokens = [EMAIL_TOKENS.event, EMAIL_TOKENS.name, EMAIL_TOKENS.date, ...(meta.code ? [EMAIL_TOKENS.code] : [])];
  const sample = { event: draft.name.trim() || "Your event", name: "Ada", code: "4829 1037", date: formatWhen(draft.checkinOpens, draft.timezone) || "Date" };
  const body = fillTemplate(meta.code ? withCode(t.body) : t.body.split(EMAIL_TOKENS.code).join(""), sample);
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const place = [draft.venue.trim(), draft.address.trim()].filter(Boolean).join(", ");

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold">{meta.title}</h3>
          <p className="mt-1 text-[12.5px] text-muted">{meta.when}</p>
        </div>
        <button type="button" onClick={() => update({ ...DEFAULT_EMAILS[kind] })} className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] font-semibold transition hover:bg-surface active:scale-[0.97]">
          <RotateCcw className="size-3.5" /> Reset
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <label htmlFor={`${kind}-subject`} className="text-[13px] font-semibold">Subject</label>
          <input id={`${kind}-subject`} value={t.subject} onChange={(e) => update({ subject: e.target.value })} aria-invalid={!!errors[`${kind}Subject`]} className="mt-2 h-11 w-full rounded-lg border border-line bg-white px-3.5 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10 aria-[invalid=true]:border-red-500" />
          {errors[`${kind}Subject`] && <p className="mt-1.5 text-[12px] text-red-600">{errors[`${kind}Subject`]}</p>}

          <label htmlFor={`${kind}-body`} className="mt-4 block text-[13px] font-semibold">Message</label>
          <textarea ref={box} id={`${kind}-body`} value={t.body} onChange={(e) => update({ body: e.target.value })} aria-invalid={!!errors[`${kind}Body`]} className="mt-2 min-h-36 w-full resize-y rounded-lg border border-line bg-white px-3.5 py-3 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10 aria-[invalid=true]:border-red-500" />
          {errors[`${kind}Body`] && <p className="mt-1.5 text-[12px] text-red-600">{errors[`${kind}Body`]}</p>}

          <div className="mt-3 flex flex-wrap gap-2">
            {tokens.map((tok) => (
              <button key={tok} type="button" onClick={() => insert(tok)} className="rounded-md bg-surface px-2.5 py-1.5 font-mono text-[11.5px] font-semibold transition hover:bg-navy/10 active:scale-[0.97]">{tok}</button>
            ))}
          </div>
          <p className="mt-2.5 text-[12px] text-muted">
            {meta.code ? "Each guest's own QR and 8-digit code replace {code}. It's always included." : "This email has no code and no location."}
            {meta.map && " A Google Maps link to your venue is added automatically."}
          </p>
        </div>

        <div className="rounded-xl bg-surface p-4">
          <p className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-widest text-muted">Preview</p>
          <div className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-line">
            <div className="border-b border-line px-4 py-2.5 text-[12px] font-semibold [overflow-wrap:anywhere]">{fillTemplate(t.subject, sample) || "Subject"}</div>
            <div className="space-y-3 px-4 py-4 text-[13px] leading-relaxed">
              {paragraphs.map((p, i) =>
                p === sample.code ? (
                  <div key={i} className="flex flex-col items-center rounded-lg bg-surface py-3"><QrCode className="size-9 text-navy" /><span className="mt-1.5 font-mono text-lg font-bold tracking-[0.18em] text-navy">{sample.code}</span></div>
                ) : (
                  <p key={i} className="whitespace-pre-line [overflow-wrap:anywhere]">{p}</p>
                ),
              )}
              {meta.map && (
                <div className="flex items-start gap-2 rounded-lg border border-line px-3 py-2.5 text-[12.5px]">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-navy" />
                  <span className="min-w-0"><span className="block font-semibold text-navy underline">Open in Google Maps</span><span className="text-muted [overflow-wrap:anywhere]">{place || "Venue"}</span></span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StepEmails(props: StepProps) {
  return (
    <div className="space-y-6">
      <p className="text-[13.5px] text-muted">Three emails go out automatically. We&apos;ve written them for you; edit any of them.</p>
      {ORDER.map((k) => <Card key={k} kind={k} {...props} />)}
    </div>
  );
}