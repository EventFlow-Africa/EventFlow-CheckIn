/**
 * Dashboard data + types. Everything here is fixture data shaped like the API
 * responses you'll eventually fetch — swap the constants for real queries.
 */

export type EventStatus = "draft" | "published" | "check-in-open";

export type DashboardEvent = {
  id: string;
  title: string;
  /** "real" events are the organizer's own; "demo" events live in the demo workspace. */
  kind: "real" | "demo";
  /** Small label top-left of the card body (format or category). */
  label: string;
  /** Small tag top-right of the card body. */
  tag: string;
  status: EventStatus;
  statusLabel: string;
  date: string;
  location: string;
  registered: number;
  checkedIn: number;
  capacity: number;
  qrScheduled?: boolean;
  pending?: number;
  revoked?: number;
  /** Optional real cover photo, e.g. "/images/event-cover.jpg". A generated scene is used otherwise. */
  cover?: string;
  seed: number;
};

export const ORGANIZER = { workspace: "EventFlow workspace", role: "Organizer workspace" };

export type Profile = { name: string; photoUrl: string };
/** TODO: load from the signed-in account. */
export const DEFAULT_PROFILE: Profile = { name: "Abdulmalik Abdulrosheed", photoUrl: "" };

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export const CREDIT_HISTORY = [
  { id: "h1", title: "Allocated to event", detail: "Wedding · 11 Dec 2026, 12:20", amount: -30 },
  { id: "h2", title: "Free attendee credits", detail: "11 Dec 2026, 12:14", amount: 50 },
] as const;

export const ECOSYSTEM = [
  { id: "tickets", name: "EventFlow Tickets", description: "Optional · paid ticket sales and ticket sync", icon: "link" },
  { id: "forms", name: "EventFlow Forms", description: "Optional · advanced registration forms", icon: "link" },
  { id: "whatsapp", name: "WhatsApp Business", description: "Optional · attendee messaging · not configured", icon: "link" },
  { id: "crm", name: "EventFlow CRM", description: "Optional · attendee contacts and automations", icon: "check" },
] as const;

/** TODO: derive from the signed-in user's role. Only demo administrators can reset the demo data. */
export const IS_DEMO_ADMIN = false;

export const CREDITS = {
  available: 20,
  reserved: 30,
  used: 1,
  purchased: 0,
  promotional: 50,
  whatsapp: 0,
} as const;

export const REAL_EVENTS: DashboardEvent[] = [
  {
    id: "wedding",
    title: "Wedding",
    kind: "real",
    label: "Virtual",
    tag: "Created in Check-in",
    status: "published",
    statusLabel: "Published",
    date: "11 Dec 2026, 12:16 am Nigeria Time",
    location: "Google Meet",
    registered: 1,
    checkedIn: 1,
    capacity: 30,
    seed: 7,
  },
];

export type ScenarioId = "fresh" | "active" | "full" | "access";

export const DEMO_SCENARIOS: { id: ScenarioId; title: string; description: string }[] = [
  { id: "fresh", title: "Fresh Event", description: "No attendees checked in yet." },
  { id: "active", title: "Active Event", description: "Some attendees already checked in." },
  { id: "full", title: "Full Event", description: "Every attendee credit is allocated." },
  { id: "access", title: "Access Management", description: "More pending and revoked registrations." },
];

type DemoNumbers = Pick<DashboardEvent, "registered" | "checkedIn" | "capacity" | "pending" | "revoked">;

const DEMO_NUMBERS: Record<ScenarioId, [DemoNumbers, DemoNumbers]> = {
  fresh: [
    { registered: 237, checkedIn: 0, capacity: 300 },
    { registered: 8, checkedIn: 0, capacity: 50 },
  ],
  active: [
    { registered: 237, checkedIn: 1, capacity: 300 },
    { registered: 8, checkedIn: 4, capacity: 50 },
  ],
  full: [
    { registered: 300, checkedIn: 164, capacity: 300 },
    { registered: 50, checkedIn: 31, capacity: 50 },
  ],
  access: [
    { registered: 237, checkedIn: 1, capacity: 300, pending: 14, revoked: 6 },
    { registered: 8, checkedIn: 4, capacity: 50, pending: 3, revoked: 2 },
  ],
};

export function buildDemoEvents(scenario: ScenarioId): DashboardEvent[] {
  const [a, b] = DEMO_NUMBERS[scenario];
  const base = { kind: "demo", label: "TECHNOLOGY & COMMUNITY", tag: "Sample event", status: "check-in-open", statusLabel: "Check-in open", qrScheduled: true } as const;
  return [
    { ...base, ...a, id: "demo-plc", title: "Product Launch Conference", date: "10 Dec 2026, 10:00 pm Nigeria Time", location: "Eko Convention Centre, Victoria Island", seed: 21 },
    { ...base, ...b, id: "demo-ltf", title: "Lagos Tech Fest 2026", date: "14 Nov 2026, 9:00 am Nigeria Time", location: "Landmark Centre, Victoria Island", seed: 33 },
  ];
}

export const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export function overviewStats(events: DashboardEvent[]) {
  const registered = events.reduce((n, e) => n + e.registered, 0);
  const checkedIn = events.reduce((n, e) => n + e.checkedIn, 0);
  return { events: events.length, registered, checkedIn, rate: pct(checkedIn, registered), remaining: registered - checkedIn };
}

export const REGISTRATION_SOURCES = [
  { id: "tickets", name: "EventFlow Tickets" },
  { id: "forms", name: "EventFlow Forms" },
  { id: "crm", name: "EventFlow CRM" },
] as const;

export const NOTIFICATIONS = [
  { id: "n1", title: "Wedding: 1 guest checked in", time: "Just now" },
  { id: "n2", title: "You have 20 attendee credits available", time: "Today" },
  { id: "n3", title: "Demo workspace is in sample mode", time: "Today" },
];