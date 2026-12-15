import { CREDITS, type DashboardEvent } from "./dashboard";

export type EventType = "physical" | "hybrid";
export type AccessMode = "open" | "approval" | "invitation";
export type FieldType = "text" | "email" | "number" | "yesno" | "dropdown" | "single" | "multiple" | "checkbox";

export type CustomField = { id: string; label: string; type: FieldType; required: boolean; options: string };

export type EventDraft = {
  name: string;
  description: string;
  coverUrl: string;
  start: string;
  end: string;
  timezone: string;
  type: EventType;
  venue: string;
  address: string;
  regOpens: string;
  regCloses: string;
  capacity: string;
  paused: boolean;
  customFields: CustomField[];
  successMessage: string;
  access: AccessMode;
  isPrivate: boolean;
  checkinOpens: string;
  qrHours: string;
};

/** Placeholder the organizer can move around in the success message. It is replaced with each attendee's own code. */
export const CODE_TOKEN = "{code}";
export const DEFAULT_SUCCESS = `Your registration has been received.\n\n${CODE_TOKEN}\n\nShow this code at the entrance.`;

/**
 * Splits the success message around the code. The code is always shown: if the organizer
 * removed the placeholder, it goes after the message. Extra placeholders are dropped.
 */
export function splitSuccessMessage(message: string): { before: string; after: string } {
  const i = message.indexOf(CODE_TOKEN);
  const clean = (t: string) => t.split(CODE_TOKEN).join("").trim();
  if (i < 0) return { before: clean(message) || "Your registration has been received.", after: "" };
  return { before: clean(message.slice(0, i)), after: clean(message.slice(i + CODE_TOKEN.length)) };
}

export const INITIAL_DRAFT: EventDraft = {
  name: "",
  description: "",
  coverUrl: "",
  start: "",
  end: "",
  timezone: "Africa/Lagos",
  type: "physical",
  venue: "",
  address: "",
  regOpens: "",
  regCloses: "",
  capacity: String(CREDITS.available),
  paused: false,
  customFields: [],
  successMessage: DEFAULT_SUCCESS,
  access: "open",
  isPrivate: false,
  checkinOpens: "",
  qrHours: "72",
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

export const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "physical", label: "Physical" },
  { value: "hybrid", label: "Hybrid" },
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

export function validateStep(step: number, d: EventDraft): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (d.name.trim().length < 2) e.name = "Give your event a name (at least 2 characters).";
    if (d.coverUrl.trim() && !isUrl(d.coverUrl.trim())) e.coverUrl = "Enter a full link starting with https://";
    if (d.end && !d.start) e.start = "Set a start before setting an end.";
    if (d.start && d.end && d.end <= d.start) e.end = "The event must end after it starts.";
  }
  if (step === 1) {
    if (d.regOpens && d.regCloses && d.regCloses <= d.regOpens) e.regCloses = "Registration must close after it opens.";
    if (d.regCloses && d.end && d.regCloses > d.end) e.regCloses = "Registration should close before the event ends.";
    if (!isWhole(d.capacity, 1, CREDITS.available)) {
      e.capacity = `Enter a whole number from 1 to ${CREDITS.available} (your available credits).`;
    }
  }
  if (step === 3) {
    if (!isWhole(d.qrHours, 1, 720)) e.qrHours = "Enter whole hours from 1 to 720.";
  }
  return e;
}

/** Validates everything needed to publish; returns the errors and the first step that has one. */
export function validateForPublish(d: EventDraft): { errors: Errors; step: number } {
  const errors: Errors = {};
  let step = -1;
  for (const s of [0, 1, 3]) {
    const e = validateStep(s, d);
    if (Object.keys(e).length) {
      Object.assign(errors, e);
      if (step < 0) step = s;
    }
  }
  if (!d.start) {
    errors.start = "Set a start date and time to publish.";
    if (step < 0 || step > 0) step = 0;
  }
  return { errors, step };
}

const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** The fields saved to Firestore for an event (everything the wizard collects, plus status and counters). */
export type EventDoc = EventDraft & {
  ownerId: string;
  status: "draft" | "published";
  registered: number;
  checkedIn: number;
};

/** The editable part of an event (no owner, status or counters) — what an edit writes back. */
export function draftFields(d: EventDraft): EventDraft {
  return {
    ...d,
    name: d.name.trim(),
    description: d.description.trim(),
    coverUrl: d.coverUrl.trim(),
    venue: d.venue.trim(),
    address: d.address.trim(),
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
    label: EVENT_TYPES.find((t) => t.value === d.type)?.label ?? "Physical",
    tag: "Created in Check-in",
    status,
    statusLabel: status === "draft" ? "Draft" : "Published",
    date: formatWhen(str(d.start), tz) || "Date to be announced",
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
    start: str(d.start), end: str(d.end), timezone: str(d.timezone) || I.timezone,
    type: oneOf(d.type, ["physical", "hybrid"], I.type) /* older "virtual" events open as physical */,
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
    successMessage: str(d.successMessage) || I.successMessage,
    access: oneOf(d.access, ["open", "approval", "invitation"], I.access),
    isPrivate: bool(d.isPrivate, false),
    checkinOpens: str(d.checkinOpens), qrHours: str(d.qrHours) || I.qrHours,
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