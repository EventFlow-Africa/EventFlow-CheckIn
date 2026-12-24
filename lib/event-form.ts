import { CREDITS, type DashboardEvent } from "./dashboard";
import { zonedInstant } from "./event-time";

export type AccessMode = "open" | "approval" | "invitation";
export type FieldType = "text" | "email" | "number" | "yesno" | "dropdown" | "single" | "multiple" | "checkbox";

export type CustomField = { id: string; label: string; type: FieldType; required: boolean; options: string };

export type EventDraft = {
  name: string;
  description: string;
  coverUrl: string;
  timezone: string;
  venue: string;
  address: string;
  regOpens: string;
  regCloses: string;
  capacity: string;
  paused: boolean;
  customFields: CustomField[];
  /** Sent to each guest right after they are checked in. Tokens: {event}, {name}. */
  checkinMessage: string;
  /** Subject line of the after-check-in email. Tokens: {event}, {name}. */
  checkinSubject: string;
  /** Name guests see as the sender of this event's emails. Empty means the event name. */
  senderName: string;
  /** Invitation-only events: the 8-character code guests must enter. Stored apart from the event (owner-only), never in the event document. */
  inviteCode: string;
  access: AccessMode;
  /** Required. When check-in starts; the 1-hour reminder is timed from it. */
  checkinOpens: string;
};

/** Placeholder replaced with each attendee's own code. */
export const CODE_TOKEN = "{code}";

/** Confirmation and reminder emails are fixed (not editable). Only the after-check-in message belongs to the organizer. */
export const CONFIRMATION_BODY = `Your registration for {event} has been confirmed.\n\n${CODE_TOKEN}\n\nShow this code at the entrance to check-in.`;
export const DEFAULT_CHECKIN_MESSAGE = "Thank you for checking in to {event}, {name}! We hope you enjoy the experience.";
export const DEFAULT_CHECKIN_SUBJECT = "Thanks for checking in to {event}";
export const SENDER_NAME_MAX = 60;
export const SUBJECT_MAX = 120;

/** Invitation codes: exactly 8 letters or digits, stored upper-case. */
export const INVITE_CODE = /^[A-Z0-9]{8}$/;
export const normalizeInvite = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
/** A random code without look-alike characters (no 0/O, 1/I). */
export function newInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((b) => chars[b % chars.length]).join("");
}

/** Replaces {event}, {name}, {code} and {date}. Unknown tokens are left as they are. */
export function fillTemplate(text: string, vars: Partial<Record<"event" | "name" | "code" | "date", string>>) {
  return text.replace(/\{(event|name|code|date)\}/g, (m, k: keyof typeof vars) => vars[k] ?? m);
}

/**
 * Splits a message around the code so the code can be drawn as a QR and big digits.
 * The code is always shown: without the placeholder it goes after the message.
 */
export function splitSuccessMessage(message: string): { before: string; after: string } {
  const i = message.indexOf(CODE_TOKEN);
  const clean = (t: string) => t.split(CODE_TOKEN).join("").trim();
  if (i < 0) return { before: clean(message) || "Your registration has been received.", after: "" };
  return { before: clean(message.slice(0, i)), after: clean(message.slice(i + CODE_TOKEN.length)) };
}

/** What the registration page shows after signing up: the confirmation text with the event filled in. */
export function confirmationMessage(eventName: string) {
  return fillTemplate(CONFIRMATION_BODY, { event: eventName.trim() || "this event", name: "you" });
}

export const INITIAL_DRAFT: EventDraft = {
  name: "",
  description: "",
  coverUrl: "",
  timezone: "Africa/Lagos",
  venue: "",
  address: "",
  regOpens: "",
  regCloses: "",
  capacity: String(CREDITS.available),
  paused: false,
  customFields: [],
  checkinMessage: DEFAULT_CHECKIN_MESSAGE,
  checkinSubject: DEFAULT_CHECKIN_SUBJECT,
  senderName: "",
  inviteCode: "",
  access: "open",
  checkinOpens: "",
};

export const STEPS = [
  { id: "details", label: "Event details" },
  { id: "registration", label: "Registration settings" },
  { id: "form", label: "Registration form" },
  { id: "access", label: "Access & approval" },
  { id: "review", label: "Review & publish" },
] as const;

export const TIMEZONES = [
  { value: "Africa/Lagos", label: "Africa/Lagos", short: "Nigeria Time" },
  { value: "Africa/Accra", label: "Africa/Accra", short: "Ghana Time" },
  { value: "Africa/Nairobi", label: "Africa/Nairobi", short: "East Africa Time" },
  { value: "Africa/Johannesburg", label: "Africa/Johannesburg", short: "South Africa Time" },
  { value: "Africa/Cairo", label: "Africa/Cairo", short: "Egypt Time" },
  { value: "Europe/London", label: "Europe/London", short: "UK Time" },
  { value: "America/New_York", label: "America/New_York", short: "US Eastern Time" },
  { value: "UTC", label: "UTC", short: "UTC" },
];

export const ACCESS_MODES: { value: AccessMode; label: string }[] = [
  { value: "open", label: "Open registration" },
  { value: "approval", label: "Approval required" },
  { value: "invitation", label: "Invitation only" },
];

export const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Short text" },
  { value: "email", label: "Email" },
  { value: "number", label: "Number" },
  { value: "yesno", label: "Yes / No" },
  { value: "dropdown", label: "Dropdown" },
  { value: "single", label: "Single choice" },
  { value: "multiple", label: "Multiple choice" },
  { value: "checkbox", label: "Checkbox" },
];

/** Types whose answer comes from a list of options the organizer writes. */
export const HAS_OPTIONS: FieldType[] = ["dropdown", "single", "multiple"];

/** Splits the comma-separated options, trimming blanks and duplicates. */
export const optionList = (raw: string) => [...new Set(raw.split(",").map((o) => o.trim()).filter(Boolean))];

export const DEFAULT_FIELDS = ["Full name", "Email address", "Phone number"] as const;

export type Errors = Record<string, string>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats a `datetime-local` value as "11 Dec 2026, 12:16 am Nigeria Time". */
export function formatWhen(value: string, timezone: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return "";
  const [, y, mo, d, h, mi] = m;
  const hour = Number(h);
  const tz = TIMEZONES.find((t) => t.value === timezone)?.short ?? timezone;
  return `${Number(d)} ${MONTHS[Number(mo) - 1]} ${y}, ${hour % 12 || 12}:${mi} ${hour >= 12 ? "pm" : "am"} ${tz}`;
}

const isUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

const isWhole = (v: string, min: number, max: number) => /^\d+$/.test(v.trim()) && Number(v) >= min && Number(v) <= max;

export function validateStep(step: number, d: EventDraft, credits: number = CREDITS.available): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (d.name.trim().length < 2) e.name = "Give your event a name (at least 2 characters).";
    if (d.coverUrl.trim() && !isUrl(d.coverUrl.trim())) e.coverUrl = "Enter a full link starting with https://";
    if (!d.checkinOpens) e.checkinOpens = "Set the check-in date and time.";
  }
  if (step === 1) {
    if (d.regOpens && d.regCloses && d.regCloses <= d.regOpens) e.regCloses = "Registration must close after it opens.";
    if (!isWhole(d.capacity, 1, credits)) {
      e.capacity = `Enter a whole number from 1 to ${credits} (your available credits).`;
    }
  }
  if (step === 3) {
    if (d.access === "invitation" && !INVITE_CODE.test(d.inviteCode)) e.inviteCode = "The invitation code must be exactly 8 letters or digits.";
    if (!d.checkinMessage.trim()) e.checkinMessage = "Write the message guests get after checking in.";
    if (!d.checkinSubject.trim()) e.checkinSubject = "Write a subject line for the email.";
    else if (d.checkinSubject.length > SUBJECT_MAX) e.checkinSubject = `Keep the subject under ${SUBJECT_MAX} characters.`;
    if (d.senderName.length > SENDER_NAME_MAX) e.senderName = `Keep the sender name under ${SENDER_NAME_MAX} characters.`;
    else if (/[<>"\r\n]/.test(d.senderName)) e.senderName = "Use letters, numbers and simple punctuation only.";
  }
  return e;
}

/** Validates everything needed to publish; returns the errors and the first step that has one. */
export function validateForPublish(d: EventDraft, credits: number = CREDITS.available): { errors: Errors; step: number } {
  const errors: Errors = {};
  let step = -1;
  for (const s of [0, 1, 3]) {
    const e = validateStep(s, d, credits);
    if (Object.keys(e).length) {
      Object.assign(errors, e);
      if (step < 0) step = s;
    }
  }
  if (!d.venue.trim() && !d.address.trim()) {
    errors.venue = "Add a venue or address so guests get a map link.";
    if (step < 0) step = 0;
  }
  return { errors, step };
}

const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** The fields saved to Firestore for an event (everything the wizard collects, plus status and counters). */
export type EventDoc = EventFields & {
  ownerId: string;
  status: "draft" | "published";
  registered: number;
  checkedIn: number;
};

/** The saved draft plus `checkinAt` (ms), which the reminder scheduler queries on. */
export type EventFields = Omit<EventDraft, "inviteCode"> & { checkinAt: number | null };

/** The editable part of an event (no owner, status or counters) — what an edit writes back. */
export function draftFields(d: EventDraft): EventFields {
  const { inviteCode: _omit, ...rest } = d; // the invite code never goes into the (publicly readable) event document
  void _omit;
  return {
    ...rest,
    checkinAt: zonedInstant(d.checkinOpens, d.timezone),
    name: d.name.trim(),
    description: d.description.trim(),
    coverUrl: d.coverUrl.trim(),
    venue: d.venue.trim(),
    address: d.address.trim(),
    senderName: d.senderName.trim(),
    checkinSubject: d.checkinSubject.trim(),
    capacity: String(Number(d.capacity) || 0),
  };
}

export function draftToDoc(d: EventDraft, status: "draft" | "published", ownerId: string): EventDoc {
  return {
    ...draftFields(d),
    ownerId,
    status,
    registered: 0,
    checkedIn: 0,
  };
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Turns a stored event into what the cards display. Tolerates missing fields. */
export function docToEvent(id: string, d: Record<string, unknown>): DashboardEvent {
  const status = d.status === "draft" ? "draft" : "published";
  const name = str(d.name) || "Untitled event";
  const tz = str(d.timezone) || "Africa/Lagos";
  return {
    id,
    title: name,
    kind: "real",
    label: "Physical",
    tag: "Created in Check-in",
    status,
    statusLabel: status === "draft" ? "Draft" : "Published",
    date: formatWhen(str(d.checkinOpens) || str(d.start), tz) || "Date to be announced",
    location: str(d.venue).trim() || str(d.address).trim() || "Venue to be announced",
    registered: Number(d.registered) || 0,
    checkedIn: Number(d.checkedIn) || 0,
    capacity: Number(d.capacity) || CREDITS.available,
    cover: str(d.coverUrl) || undefined,
    seed: hash(name),
  };
}

const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

/** A stored event with its id, as the workspace and public page use it. */
export type EventRecord = { id: string; ownerId: string; status: "draft" | "published"; registered: number; checkedIn: number; draft: EventDraft };

/** Rebuilds the editable draft from a stored document, tolerating missing or odd fields. */
export function docToDraft(d: Record<string, unknown>): EventDraft {
  const I = INITIAL_DRAFT;
  const fields = Array.isArray(d.customFields) ? d.customFields : [];
  return {
    name: str(d.name), description: str(d.description), coverUrl: str(d.coverUrl),
    timezone: str(d.timezone) || I.timezone,
    venue: str(d.venue), address: str(d.address),
    regOpens: str(d.regOpens), regCloses: str(d.regCloses),
    capacity: str(d.capacity) || String(Number(d.capacity) || 0),
    paused: bool(d.paused, false),
    customFields: fields
      .filter((f): f is Record<string, unknown> => !!f && typeof f === "object")
      .map((f) => ({
        id: str(f.id), label: str(f.label),
        type: oneOf(f.type, FIELD_TYPES.map((t) => t.value), "text"),
        required: bool(f.required, false), options: str(f.options),
      })),
    checkinMessage: str(d.checkinMessage) || I.checkinMessage,
    checkinSubject: str(d.checkinSubject) || I.checkinSubject,
    senderName: str(d.senderName),
    inviteCode: "",
    access: oneOf(d.access, ["open", "approval", "invitation"], I.access),
    checkinOpens: str(d.checkinOpens) || str(d.start) /* older events used "start" */,
  };
}

export function docToRecord(id: string, d: Record<string, unknown>): EventRecord {
  return {
    id,
    ownerId: str(d.ownerId),
    status: d.status === "draft" ? "draft" : "published",
    registered: Number(d.registered) || 0,
    checkedIn: Number(d.checkedIn) || 0,
    draft: docToDraft(d),
  };
}
