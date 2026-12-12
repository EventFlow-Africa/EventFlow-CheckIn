import { CREDITS, type DashboardEvent } from "./dashboard";

export type EventType = "physical" | "virtual" | "hybrid";
export type AccessMode = "open" | "approval" | "invitation";
export type FieldType = "text" | "email" | "number" | "dropdown" | "checkbox";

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
  allowDuplicates: boolean;
  customFields: CustomField[];
  successMessage: string;
  access: AccessMode;
  isPrivate: boolean;
  checkinOpens: string;
  qrHours: string;
};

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
  allowDuplicates: false,
  customFields: [],
  successMessage: "Your registration has been received.",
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
  { value: "virtual", label: "Virtual" },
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
  { value: "dropdown", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
];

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

export function toDashboardEvent(d: EventDraft, status: "draft" | "published"): DashboardEvent {
  const name = d.name.trim();
  return {
    id: `ev-${Date.now().toString(36)}`,
    title: name,
    kind: "real",
    label: EVENT_TYPES.find((t) => t.value === d.type)?.label ?? "Physical",
    tag: "Created in Check-in",
    status: status === "draft" ? "draft" : "published",
    statusLabel: status === "draft" ? "Draft" : "Published",
    date: formatWhen(d.start, d.timezone) || "Date to be announced",
    location: d.venue.trim() || d.address.trim() || "Venue to be announced",
    registered: 0,
    checkedIn: 0,
    capacity: Number(d.capacity) || CREDITS.available,
    cover: d.coverUrl.trim() || undefined,
    seed: hash(name),
  };
}