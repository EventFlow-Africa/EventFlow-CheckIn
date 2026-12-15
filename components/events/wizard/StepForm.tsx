"use client";

import { CODE_TOKEN, DEFAULT_FIELDS, splitSuccessMessage, FIELD_TYPES, HAS_OPTIONS, optionList, type CustomField, type FieldType } from "@/lib/event-form";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Lock, Plus, QrCode, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Check, Field, Select, TextInput } from "../fields";
import { FormPreview } from "./FormPreview";
import type { StepProps } from "./StepDetails";

/** Message shown after registering. The code can be moved (Insert code) but never edited: it is filled in per attendee. */
function SuccessEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const box = useRef<HTMLTextAreaElement>(null);
  const hasCode = value.includes(CODE_TOKEN);
  const { before, after } = splitSuccessMessage(value);

  const insert = () => {
    const el = box.current;
    const at = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? at;
    // Only one code per message: inserting moves it, so any old placeholder is removed first.
    const left = value.slice(0, at).split(CODE_TOKEN).join("");
    const right = value.slice(end).split(CODE_TOKEN).join("");
    onChange(left + CODE_TOKEN + right);
    const caret = left.length + CODE_TOKEN.length;
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(caret, caret); });
  };

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label htmlFor="success-msg" className="text-[13px] font-semibold">Message after registering</label>
        <button type="button" onClick={insert} className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[12px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.97]"><QrCode className="size-3.5" /> Insert code here</button>
      </div>
      <textarea ref={box} id="success-msg" value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 min-h-28 w-full resize-y rounded-lg border border-line bg-white px-3.5 py-3 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10" />
      <p className="mt-1.5 text-[12px] text-muted">
        <code className="rounded bg-surface px-1 py-0.5 text-ink">{CODE_TOKEN}</code> is swapped for each attendee&apos;s own random QR and 8-digit code. Edit the words around it and put it where you like, but the code itself can&apos;t be changed.
        {!hasCode && <span className="font-medium text-amber-700"> It&apos;s missing, so the code will be added after your message.</span>}
      </p>
      <div className="mt-3 rounded-xl bg-emerald-50 p-4 text-center">
        <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800/60">What attendees will see</p>
        {before && <p className="whitespace-pre-line text-[13px] font-medium text-emerald-900 [overflow-wrap:anywhere]">{before}</p>}
        <div className="my-3 inline-flex flex-col items-center rounded-lg bg-white px-5 py-3 shadow-sm"><QrCode className="size-9 text-navy" /><span className="mt-1.5 font-mono text-lg font-bold tracking-[0.18em] text-navy">4829 1037</span></div>
        {after && <p className="whitespace-pre-line text-[13px] font-medium text-emerald-900 [overflow-wrap:anywhere]">{after}</p>}
      </div>
    </div>
  );
}

export function StepForm({ draft, set }: StepProps) {
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState(false);
  const [label, setLabel] = useState("");
  const [type, setType] = useState<FieldType>("text");
  const [required, setRequired] = useState(false);
  const [options, setOptions] = useState("");
  const [err, setErr] = useState("");

  const reset = () => { setAdding(false); setLabel(""); setType("text"); setRequired(false); setOptions(""); setErr(""); };

  const add = () => {
    if (label.trim().length < 2) return setErr("Give the field a label.");
    if (HAS_OPTIONS.includes(type) && optionList(options).length < 2) return setErr("Add at least two options, separated by commas.");
    const field: CustomField = { id: `f${Date.now().toString(36)}`, label: label.trim(), type, required, options: HAS_OPTIONS.includes(type) ? optionList(options).join(", ") : "" };
    set("customFields", [...draft.customFields, field]);
    reset();
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <ul className="flex flex-wrap gap-2" aria-label="Form fields">
          {DEFAULT_FIELDS.map((f) => (
            <li key={f} className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[13px] text-muted ring-1 ring-line"><Lock className="size-3" /> {f}</li>
          ))}
          <AnimatePresence initial={false}>
            {draft.customFields.map((f) => (
              <motion.li key={f.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex items-center gap-2 rounded-lg bg-navy/[0.06] py-1.5 pl-3 pr-1.5 text-[13px] font-medium text-navy">
                {f.label}{f.required && <span className="text-red-500">*</span>}
                <span className="rounded bg-navy/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">{FIELD_TYPES.find((t) => t.value === f.type)?.label}</span>
                <button type="button" aria-label={`Remove ${f.label}`} onClick={() => set("customFields", draft.customFields.filter((x) => x.id !== f.id))} className="grid size-5 place-items-center rounded-md hover:bg-navy/10"><Trash2 className="size-3" /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <button type="button" onClick={() => setPreview(true)} className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98]">
          <Eye className="size-4" /> Preview
        </button>
      </div>

      <div className="mt-6">
        <AnimatePresence mode="wait" initial={false}>
          {adding ? (
            <motion.div key="editor" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="grid gap-5 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
                <Field label="Field label" error={err}>
                  {(a) => <TextInput {...a} autoFocus value={label} onChange={(e) => { setLabel(e.target.value); setErr(""); }} placeholder="e.g. Company" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} />}
                </Field>
                <Field label="Field type">
                  {(a) => <Select {...a} value={type} onChange={(e) => setType(e.target.value as FieldType)}>{FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>}
                </Field>
                {HAS_OPTIONS.includes(type) && (
                  <Field label="Options" hint="Separate options with commas. Duplicates are removed." className="sm:col-span-2">
                    {(a) => <TextInput {...a} value={options} onChange={(e) => setOptions(e.target.value)} placeholder={type === "multiple" ? "Workshops, Networking, Panel" : "Student, Professional, Speaker"} />}
                  </Field>
                )}
                <div className="sm:col-span-2"><Check label="Required" checked={required} onChange={setRequired} /></div>
                <div className="flex gap-3 sm:col-span-2">
                  <button type="button" onClick={add} className="h-10 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.98]">Add field</button>
                  <button type="button" onClick={reset} className="h-10 rounded-lg px-4 text-[13px] font-semibold text-muted hover:text-ink">Cancel</button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.button key="add" type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setAdding(true)} className="group flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13.5px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card active:scale-[0.98]">
              <Plus className="size-4 transition-transform group-hover:rotate-90" /> Add field
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <SuccessEditor value={draft.successMessage} onChange={(v) => set("successMessage", v)} />

      <FormPreview open={preview} onClose={() => setPreview(false)} eventName={draft.name} fields={draft.customFields} successMessage={draft.successMessage} />
    </div>
  );
}