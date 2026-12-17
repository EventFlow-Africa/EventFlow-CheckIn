"use client";

import { normalizeInvite, optionList, splitSuccessMessage, type CustomField } from "@/lib/event-form";
import { validateRegistration, type Answers, type AnswerValue, type RegistrationInput } from "@/lib/registration";
import { QrImage } from "@/components/ui/QrImage";
import { formatCode, qrValue } from "@/lib/ticket";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Clock, ExternalLink, Loader2 } from "lucide-react";
import { useState } from "react";
import { Check, Field, Select, TextInput } from "./fields";

type Props = {
  fields: CustomField[];
  successMessage: string;
  /** Resolve when saved (optionally with the ticket token); throw an Error with a readable message to show it under the form. */
  onSubmit: (input: RegistrationInput) => Promise<{ token: string; code: string } | void>;
  /** Approval-required events tell the attendee their registration is waiting. */
  needsApproval?: boolean;
  /** Preview mode lets the organizer try the form without saving anything. */
  allowAnother?: boolean;
  /** Invitation-only events ask for the organizer's 8-character code. */
  needsInvite?: boolean;
};

function Choice({ field, value, onChange, error }: { field: CustomField; value: AnswerValue | undefined; onChange: (v: AnswerValue) => void; error?: string }) {
  const multiple = field.type === "multiple";
  const options = field.type === "yesno" ? ["Yes", "No"] : optionList(field.options);
  const picked = Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
  const toggle = (o: string) => onChange(multiple ? (picked.includes(o) ? picked.filter((x) => x !== o) : [...picked, o]) : o);
  return (
    <fieldset aria-invalid={!!error}>
      <legend className="text-[13px] font-semibold">
        {field.label}{field.required && <span className="text-red-500"> *</span>}
        {multiple && <span className="ml-1.5 font-normal text-muted">Select all that apply</span>}
      </legend>
      <div className={field.type === "yesno" ? "mt-2.5 flex gap-3" : "mt-2.5 space-y-2.5"}>
        {options.map((o) => (
          <label key={o} className={field.type === "yesno" ? "flex min-w-24 cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-white px-4 py-2.5 text-sm transition has-[:checked]:border-navy has-[:checked]:bg-navy/5" : "flex cursor-pointer items-center gap-2.5 text-sm"}>
            <input type={multiple ? "checkbox" : "radio"} name={field.id} value={o} checked={picked.includes(o)} onChange={() => toggle(o)} className="size-4 cursor-pointer accent-navy" />
            {o}
          </label>
        ))}
      </div>
      <FieldError message={error} />
    </fieldset>
  );
}

function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-[12px] font-medium text-red-600">
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** The organizer's message with the attendee's own code (QR + number) at the spot they chose. */
function SuccessMessage({ message, ticket }: { message: string; ticket: { token: string; code: string } | null }) {
  const { before, after } = splitSuccessMessage(message);
  const text = "whitespace-pre-line text-sm font-medium text-emerald-900 [overflow-wrap:anywhere]";
  return (
    <div className="mt-3">
      {before && <p className={text}>{before}</p>}
      {ticket && (
        <div className="my-5 flex flex-col items-center">
          <div className="rounded-xl bg-white p-3 shadow-sm"><QrImage value={qrValue(ticket.token)} size={170} label="Your QR ticket" /></div>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-emerald-800/70">Your check-in code</p>
          <p className="mt-1 font-mono text-[1.7rem] font-bold tracking-[0.18em] text-navy tabular-nums">{formatCode(ticket.code)}</p>
        </div>
      )}
      {after && <p className={text}>{after}</p>}
    </div>
  );
}

/** The attendee-facing registration form: used on the public page and in the organizer's preview. */
export function RegistrationForm({ fields, successMessage, onSubmit, needsApproval, allowAnother, needsInvite }: Props) {
  const [base, setBase] = useState({ name: "", email: "", phone: "" });
  const [invite, setInvite] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [done, setDone] = useState(false);
  const [ticket, setTicket] = useState<{ token: string; code: string } | null>(null);

  const clear = (key: string) => setErrors((e) => (e[key] ? { ...e, [key]: "" } : e));
  const setAnswer = (id: string, v: AnswerValue) => { setAnswers((a) => ({ ...a, [id]: v })); clear(id); };
  const reset = () => { setInvite(""); setBase({ name: "", email: "", phone: "" }); setAnswers({}); setErrors({}); setFailure(""); setDone(false); setTicket(null); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget; // currentTarget is cleared after the event, so keep it for the focus below
    const input: RegistrationInput = { ...base, answers, ...(needsInvite ? { inviteCode: invite.trim().toUpperCase() } : {}) };
    const found = validateRegistration(fields, input, needsInvite);
    if (Object.keys(found).length) {
      setErrors(found);
      setFailure("");
      requestAnimationFrame(() => form.querySelector<HTMLElement>('input[aria-invalid="true"], select[aria-invalid="true"], fieldset[aria-invalid="true"] input')?.focus());
      return;
    }
    setBusy(true);
    setFailure("");
    try {
      setTicket((await onSubmit(input)) || null);
      setDone(true);
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {done ? (
        <motion.div key="ok" role="status" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="rounded-xl bg-emerald-50 p-6 text-center">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }} className="inline-block">
            <CircleCheck className="mx-auto size-10 text-emerald-600" />
          </motion.span>
          <SuccessMessage message={successMessage} ticket={needsApproval ? null : ticket} />
          {needsApproval && (
            <p className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-1.5 text-[12.5px] text-emerald-800/80"><Clock className="size-3.5 shrink-0" /> The organizer reviews each registration. Your code and QR appear on the page below once you&apos;re approved.</p>
          )}
          {ticket && !allowAnother && (
            <a href={`/t/${ticket.token}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy hover:underline"><ExternalLink className="size-3.5" /> {needsApproval ? "Track your registration" : "Open your ticket"}</a>
          )}
          {allowAnother && <button type="button" onClick={reset} className="mt-4 text-[13px] font-semibold text-navy hover:underline">Try again</button>}
        </motion.div>
      ) : (
        <motion.form key="form" noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={submit} className="space-y-5">
          {needsInvite && (
            <Field label="Invitation code" error={errors.inviteCode} hint="Enter the 8-character code the organizer gave you.">
              {(a) => <TextInput {...a} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={8} className="font-mono uppercase tracking-[0.2em]" value={invite} onChange={(e) => { setInvite(normalizeInvite(e.target.value)); clear("inviteCode"); }} />}
            </Field>
          )}
          <Field label="Full name" error={errors.name}>
            {(a) => <TextInput {...a} autoComplete="name" value={base.name} onChange={(e) => { setBase({ ...base, name: e.target.value }); clear("name"); }} />}
          </Field>
          <Field label="Email address" error={errors.email}>
            {(a) => <TextInput {...a} type="email" autoComplete="email" inputMode="email" value={base.email} onChange={(e) => { setBase({ ...base, email: e.target.value }); clear("email"); }} />}
          </Field>
          <Field label="Phone number" error={errors.phone}>
            {(a) => <TextInput {...a} type="tel" autoComplete="tel" inputMode="tel" value={base.phone} onChange={(e) => { setBase({ ...base, phone: e.target.value }); clear("phone"); }} />}
          </Field>

          {fields.map((f) => {
            const v = answers[f.id];
            const err = errors[f.id];
            if (f.type === "checkbox") {
              return (
                <div key={f.id}>
                  <Check label={`${f.label}${f.required ? " *" : ""}`} checked={v === true} onChange={(c) => setAnswer(f.id, c)} />
                  <FieldError message={err} />
                </div>
              );
            }
            if (f.type === "yesno" || f.type === "single" || f.type === "multiple") {
              return <Choice key={f.id} field={f} value={v} onChange={(x) => setAnswer(f.id, x)} error={err} />;
            }
            return (
              <Field key={f.id} label={f.required ? `${f.label} *` : f.label} error={err}>
                {(a) =>
                  f.type === "dropdown" ? (
                    <Select {...a} value={typeof v === "string" ? v : ""} onChange={(e) => setAnswer(f.id, e.target.value)}>
                      <option value="">Select…</option>
                      {optionList(f.options).map((o) => <option key={o} value={o}>{o}</option>)}
                    </Select>
                  ) : (
                    <TextInput {...a} type={f.type === "email" ? "email" : f.type === "number" ? "number" : "text"} value={typeof v === "string" ? v : ""} onChange={(e) => setAnswer(f.id, e.target.value)} />
                  )
                }
              </Field>
            );
          })}

          {failure && <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700">{failure}</p>}

          <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.99] disabled:opacity-70">
            {busy ? <><Loader2 className="size-4 animate-spin" /> Registering…</> : "Register"}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}