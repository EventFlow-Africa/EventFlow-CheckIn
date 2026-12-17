import { INVITE_CODE, optionList, type CustomField, type EventDraft } from "./event-form";
import { zonedInstant } from "./event-time";

/** What an attendee typed for one custom question: text, "Yes"/"No", a picked option, or several options. */
export type AnswerValue = string | string[] | boolean;
export type Answers = Record<string, AnswerValue>;
export type RegistrationInput = { name: string; email: string; phone: string; answers: Answers; inviteCode?: string };
export type RegistrationStatus = "pending" | "approved" | "rejected";

export type StoredAnswer = { id: string; label: string; value: string };
export type Registration = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: RegistrationStatus;
  answers: StoredAnswer[];
  createdAt: number;
  /** Ticket token (absent on registrations made before tickets existed). */
  ticket?: string;
  /** 8-digit check-in code shown to the attendee. */
  code?: string;
  /** When they were checked in, if they have been. */
  checkedInAt?: number;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Validates the attendee's form. Keys: name, email, phone, or a custom field id. */
export function validateRegistration(fields: CustomField[], input: RegistrationInput, needsInvite = false): Record<string, string> {
  const e: Record<string, string> = {};
  if (input.name.trim().length < 2) e.name = "Enter your full name.";
  if (!EMAIL.test(input.email.trim())) e.email = "Enter a valid email address.";
  else if (input.email.trim().length > 254) e.email = "That email address is too long.";
  if (input.phone.replace(/[^\d]/g, "").length < 7) e.phone = "Enter a phone number with at least 7 digits.";
  if (needsInvite && !INVITE_CODE.test((input.inviteCode ?? "").trim().toUpperCase())) e.inviteCode = "Enter the 8-character invitation code.";
  for (const f of fields) {
    const v = input.answers[f.id];
    const empty = v === undefined || v === "" || (Array.isArray(v) && v.length === 0) || (f.type === "checkbox" && v !== true);
    if (f.required && empty) {
      e[f.id] = f.type === "checkbox" ? "You need to tick this to continue." : "This question is required.";
      continue;
    }
    if (empty) continue;
    if (f.type === "email" && !EMAIL.test(String(v).trim())) e[f.id] = "Enter a valid email address.";
    if (f.type === "number" && !Number.isFinite(Number(v))) e[f.id] = "Enter a number.";
    if (["dropdown", "single"].includes(f.type) && !optionList(f.options).includes(String(v))) e[f.id] = "Pick one of the options.";
    if (f.type === "multiple" && Array.isArray(v) && v.some((x) => !optionList(f.options).includes(x))) e[f.id] = "Pick from the options listed.";
    if (typeof v === "string" && v.length > 500) e[f.id] = "Please keep this under 500 characters.";
  }
  return e;
}

/** Flattens answers into what is stored (labels are copied so later form edits don't rewrite history). */
export function toStoredAnswers(fields: CustomField[], answers: Answers): StoredAnswer[] {
  return fields.flatMap((f) => {
    const v = answers[f.id];
    if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) return [];
    const value = Array.isArray(v) ? v.join(", ") : typeof v === "boolean" ? (f.type === "checkbox" ? (v ? "Yes" : "") : v ? "Yes" : "No") : v.trim();
    return value ? [{ id: f.id, label: f.label, value }] : [];
  });
}

/** Stable id for "one registration per email": the same email always maps to the same document. */
export async function emailDocId(email: string): Promise<string> {
  const bytes = new TextEncoder().encode(email.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export type RegistrationState = "open" | "unpublished" | "paused" | "not-yet" | "closed" | "full";

type Gate = Pick<EventDraft, "access" | "paused" | "regOpens" | "regCloses" | "timezone" | "capacity"> & { status: string; registered: number };

/** Can this event take registrations right now? The Firestore rules enforce status, pause, access and capacity again. */
export function registrationState(ev: Gate, now = Date.now()): RegistrationState {
  if (ev.status !== "published") return "unpublished";
  if (ev.paused) return "paused";
  const opens = ev.regOpens ? zonedInstant(ev.regOpens, ev.timezone) : null;
  if (opens !== null && now < opens) return "not-yet";
  const closes = ev.regCloses ? zonedInstant(ev.regCloses, ev.timezone) : null;
  if (closes !== null && now > closes) return "closed";
  if (ev.registered >= (Number(ev.capacity) || 0)) return "full";
  return "open";
}