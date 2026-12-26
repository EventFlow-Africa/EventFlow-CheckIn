import { creditState, type CreditDoc } from "./credits";

/**
 * The rules for who may register or be approved, and when a credit is spent. Pure (no database),
 * so every decision here is covered by tests. The server routes only carry out what these return.
 */

export type EventGate = { status?: unknown; suspended?: unknown; paused?: unknown; registered?: unknown; capacity?: unknown; access?: unknown };

export type RegistrationPlan =
  | { ok: true; status: "pending" | "approved"; charge: boolean; full: boolean }
  | { ok: false; reason: "not_live" | "paused" | "closed" | "duplicate" | "bad_invite" | "full" | "no_credits" };

export function planRegistration(a: { event: EventGate; exists: boolean; credits: CreditDoc; inviteOk: boolean; windowOpen: boolean }): RegistrationPlan {
  const e = a.event;
  if (e.status !== "published" || e.suspended === true) return { ok: false, reason: "not_live" };
  if (e.paused === true) return { ok: false, reason: "paused" };
  if (!a.windowOpen) return { ok: false, reason: "closed" };
  if (a.exists) return { ok: false, reason: "duplicate" };
  if (!a.inviteOk) return { ok: false, reason: "bad_invite" };
  const registered = Number(e.registered) || 0;
  const capacity = Number(e.capacity) || 0;
  if (registered >= capacity) return { ok: false, reason: "full" };
  const status = e.access === "approval" ? "pending" : "approved";
  // Approval events cost nothing until the organizer approves the guest.
  const charge = status === "approved";
  if (charge && creditState(a.credits).available < 1) return { ok: false, reason: "no_credits" };
  return { ok: true, status, charge, full: registered + 1 >= capacity };
}

export type StatusPlan =
  | { ok: true; noop: true }
  | { ok: true; noop: false; charge: boolean; delta: number; unCheck: boolean }
  | { ok: false; reason: "no_credits" };

/** Approve / reject / restore. A guest is charged once, ever: the first time they become approved. */
export function planStatusChange(a: { reg: { status?: unknown; charged?: unknown; checkedInAt?: unknown }; next: "pending" | "approved" | "rejected"; credits: CreditDoc }): StatusPlan {
  if (a.reg.status === a.next) return { ok: true, noop: true };
  const charge = a.next === "approved" && a.reg.charged !== true;
  if (charge && creditState(a.credits).available < 1) return { ok: false, reason: "no_credits" };
  const delta = (a.next === "rejected" ? -1 : 0) + (a.reg.status === "rejected" ? 1 : 0);
  return { ok: true, noop: false, charge, delta, unCheck: a.next === "rejected" && !!a.reg.checkedInAt };
}

export type ImportPlan<T extends { id: string }> = { ok: true; fresh: T[]; skipped: number } | { ok: false; reason: "no_credits"; available: number; needed: number };

/** A CSV import: people already registered are skipped; every new person costs one credit, all or nothing. */
export function planImport<T extends { id: string }>(a: { rows: T[]; existing: Set<string>; credits: CreditDoc }): ImportPlan<T> {
  const seen = new Set<string>();
  const fresh = a.rows.filter((r) => {
    if (a.existing.has(r.id) || seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  });
  const available = creditState(a.credits).available;
  if (fresh.length > available) return { ok: false, reason: "no_credits", available, needed: fresh.length };
  return { ok: true, fresh, skipped: a.rows.length - fresh.length };
}