import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminServices } from "./admin-server";
import { planImport, planRegistration, planStatusChange, type RegistrationPlan } from "./charge";
import { docToDraft, normalizeInvite } from "./event-form";
import { registrationState, type StoredAnswer } from "./registration";
import { newCheckinCode, newTicketToken } from "./ticket";

/**
 * Server only. The ONLY place guests are created, approved or imported, so every credit is charged here,
 * in the same atomic step that saves the guest. Decisions come from charge.ts (tested); this carries them out.
 */

type Services = NonNullable<ReturnType<typeof adminServices>>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

export const emailDocId = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);

export type Guest = { name: string; email: string; phone: string; answers: StoredAnswer[]; submissionId?: string };

export type RegisterResult =
  | { kind: "created"; status: "pending" | "approved"; token: string; code: string; registrationId: string }
  | { kind: "duplicate"; status: string; token: string; code: string }
  | { kind: Exclude<Extract<RegistrationPlan, { ok: false }>["reason"], "duplicate"> | "not_found" };

/** Guest-facing wording for each refusal. Guests never hear about credits. */
export const REFUSAL_MESSAGE: Record<string, string> = {
  not_found: "This event isn't taking registrations.",
  not_live: "This event isn't taking registrations.",
  paused: "Registration is paused right now.",
  closed: "Registration isn't open right now.",
  duplicate: "This email is already registered for this event.",
  bad_invite: "That invitation code isn't right.",
  full: "Sorry, this event is full.",
  no_credits: "Registration is currently closed. Please contact the organizer.",
};

export async function registerGuest(
  s: Services,
  a: { eventId: string; guest: Guest; source: "web" | "forms"; inviteCode?: string; /** Forms is trusted by its key, so it skips the invitation code and the registration dates. */ trusted: boolean },
): Promise<RegisterResult> {
  const evRef = s.db.doc(`events/${a.eventId}`);
  const regRef = evRef.collection("registrations").doc(emailDocId(a.guest.email));
  let ownerId = "";
  let eventName = "";

  const result = await s.db.runTransaction(async (tx): Promise<RegisterResult> => {
    const evSnap = await tx.get(evRef);
    if (!evSnap.exists) return { kind: "not_found" };
    const d = evSnap.data()!;
    ownerId = str(d.ownerId);
    eventName = str(d.name);
    const needsInvite = d.access === "invitation" && !a.trusted;
    const [existing, creditSnap, inviteSnap] = await Promise.all([
      tx.get(regRef),
      tx.get(s.db.doc(`credits/${ownerId}`)),
      needsInvite ? tx.get(evRef.collection("secrets").doc("invite")) : Promise.resolve(null),
    ]);

    const draft = docToDraft(d);
    const state = registrationState({ ...draft, status: str(d.status), registered: Number(d.registered) || 0 });
    const plan = planRegistration({
      event: d,
      exists: existing.exists,
      credits: creditSnap.data(),
      inviteOk: !needsInvite || (normalizeInvite(a.inviteCode ?? "").length === 8 && normalizeInvite(a.inviteCode ?? "") === normalizeInvite(str(inviteSnap?.data()?.code))),
      windowOpen: a.trusted || (state !== "not-yet" && state !== "closed"),
    });
    if (!plan.ok) {
      if (plan.reason === "duplicate") {
        const r = existing.data()!;
        return { kind: "duplicate", status: str(r.status), token: str(r.ticket), code: str(r.code) };
      }
      return { kind: plan.reason };
    }

    const token = newTicketToken();
    const code = newCheckinCode();
    const now = FieldValue.serverTimestamp();
    const g = a.guest;
    tx.set(regRef, { name: g.name, email: g.email, phone: g.phone, answers: g.answers, status: plan.status, charged: plan.charge, source: a.source, ...(g.submissionId ? { submissionId: g.submissionId } : {}), ticket: token, code, createdAt: now });
    tx.set(s.db.doc(`tickets/${token}`), { eventId: a.eventId, registrationId: regRef.id, eventName, attendeeName: g.name, code, status: plan.status, createdAt: now });
    tx.update(evRef, { registered: FieldValue.increment(1) });
    if (plan.charge) tx.set(s.db.doc(`credits/${ownerId}`), { used: FieldValue.increment(1), updatedAt: now }, { merge: true });
    tx.set(s.db.doc(`notifications/${token}`), { ownerId, eventId: a.eventId, eventName, type: "registration", text: `${g.name} registered for ${eventName}`, needsApproval: plan.status === "pending", read: false, createdAt: now });
    if (plan.full) {
      tx.set(s.db.doc(`notifications/${a.eventId}_full_${token}`), { ownerId, eventId: a.eventId, eventName, type: "full", text: `${eventName} is full`, needsApproval: false, read: false, createdAt: now });
    }
    return { kind: "created", status: plan.status, token, code, registrationId: regRef.id };
  });

  if (result.kind === "no_credits") {
    // One standing notice per organizer (same id each time), so a busy event does not bury them in alerts.
    await s.db.doc(`notifications/${ownerId}_nocredits`).set({ ownerId, eventId: a.eventId, eventName, type: "credits", text: `A guest couldn't register for ${eventName} because you're out of credits. Buy more credits in Billing to keep accepting guests.`, needsApproval: false, read: false, createdAt: FieldValue.serverTimestamp() }).catch(() => undefined);
  }
  return result;
}

export type StatusResult = { kind: "ok"; confirm: boolean } | { kind: "no_credits" | "full" | "not_found" };

/** Approve / reject / restore one registration. Approving a guest for the first time costs one credit. */
export async function changeStatus(s: Services, a: { eventId: string; registrationId: string; next: "pending" | "approved" | "rejected" }): Promise<StatusResult> {
  const evRef = s.db.doc(`events/${a.eventId}`);
  const regRef = evRef.collection("registrations").doc(a.registrationId);
  return s.db.runTransaction(async (tx): Promise<StatusResult> => {
    const [evSnap, regSnap] = await Promise.all([tx.get(evRef), tx.get(regRef)]);
    if (!evSnap.exists || !regSnap.exists) return { kind: "not_found" };
    const ev = evSnap.data()!;
    const reg = regSnap.data()!;
    const creditsRef = s.db.doc(`credits/${str(ev.ownerId)}`);
    const creditSnap = await tx.get(creditsRef);
    const plan = planStatusChange({ reg, next: a.next, credits: creditSnap.data() });
    if (!plan.ok) return { kind: plan.reason };
    if (plan.noop) return { kind: "ok", confirm: false };
    if (plan.delta > 0 && (Number(ev.registered) || 0) + plan.delta > (Number(ev.capacity) || 0)) return { kind: "full" };

    const now = FieldValue.serverTimestamp();
    tx.update(regRef, { status: a.next, reviewedAt: now, ...(plan.charge ? { charged: true } : {}), ...(plan.unCheck ? { checkedInAt: FieldValue.delete() } : {}) });
    if (str(reg.ticket)) tx.update(s.db.doc(`tickets/${str(reg.ticket)}`), { status: a.next });
    if (plan.delta || plan.unCheck) tx.update(evRef, { ...(plan.delta ? { registered: FieldValue.increment(plan.delta) } : {}), ...(plan.unCheck ? { checkedIn: FieldValue.increment(-1) } : {}) });
    if (plan.charge) tx.set(creditsRef, { used: FieldValue.increment(1), updatedAt: now }, { merge: true });
    return { kind: "ok", confirm: a.next === "approved" };
  });
}

export type ImportRow = { name: string; email: string; phone: string; answers: StoredAnswer[] };
export type ImportResult = { kind: "ok"; imported: number; skipped: number } | { kind: "no_credits"; available: number; needed: number } | { kind: "full" | "not_found" };

/** Imports up to 200 guests as approved registrations in one step. Each new guest costs a credit; all or nothing. */
export async function importGuests(s: Services, a: { eventId: string; rows: ImportRow[] }): Promise<ImportResult> {
  const evRef = s.db.doc(`events/${a.eventId}`);
  const rows = a.rows.map((r) => ({ ...r, id: emailDocId(r.email) }));
  return s.db.runTransaction(async (tx): Promise<ImportResult> => {
    const evSnap = await tx.get(evRef);
    if (!evSnap.exists) return { kind: "not_found" };
    const ev = evSnap.data()!;
    const ownerId = str(ev.ownerId);
    const regs = evRef.collection("registrations");
    const refs = rows.map((r) => regs.doc(r.id));
    const [existingSnaps, creditSnap] = await Promise.all([refs.length ? tx.getAll(...refs) : Promise.resolve([]), tx.get(s.db.doc(`credits/${ownerId}`))]);
    const plan = planImport({ rows, existing: new Set(existingSnaps.filter((x) => x.exists).map((x) => x.id)), credits: creditSnap.data() });
    if (!plan.ok) return { kind: "no_credits", available: plan.available, needed: plan.needed };
    if (!plan.fresh.length) return { kind: "ok", imported: 0, skipped: plan.skipped };
    if ((Number(ev.registered) || 0) + plan.fresh.length > (Number(ev.capacity) || 0)) return { kind: "full" };

    const now = FieldValue.serverTimestamp();
    for (const r of plan.fresh) {
      const token = newTicketToken();
      const code = newCheckinCode();
      tx.set(regs.doc(r.id), { name: r.name, email: r.email, phone: r.phone, answers: r.answers, status: "approved", charged: true, source: "import", ticket: token, code, createdAt: now });
      tx.set(s.db.doc(`tickets/${token}`), { eventId: a.eventId, registrationId: r.id, eventName: str(ev.name), attendeeName: r.name, code, status: "approved", createdAt: now });
    }
    tx.update(evRef, { registered: FieldValue.increment(plan.fresh.length) });
    tx.set(s.db.doc(`credits/${ownerId}`), { used: FieldValue.increment(plan.fresh.length), updatedAt: now }, { merge: true });
    return { kind: "ok", imported: plan.fresh.length, skipped: plan.skipped };
  });
}