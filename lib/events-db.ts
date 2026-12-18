import { FirebaseError } from "firebase/app";
import { collection, deleteField, doc, getDoc, increment, onSnapshot, query, runTransaction, serverTimestamp, updateDoc, where, writeBatch, type Unsubscribe } from "firebase/firestore";
import type { DashboardEvent } from "./dashboard";
import { docToEvent, docToRecord, draftFields, draftToDoc, type EventDraft, type EventRecord } from "./event-form";
import type { ImportRow } from "./csv-import";
import { newCheckinCode, newTicketToken } from "./ticket";
import { emailDocId, toStoredAnswers, type Registration, type RegistrationInput } from "./registration";
import { getDb } from "./firebase";
import { requestEmail } from "./email-client";

/**
 * Firestore layout: top-level `events/{eventId}`, each document carries `ownerId` (the Firebase uid).
 * A top-level collection (not users/{uid}/events) so public registration pages can look an event up by id later.
 */
const EVENTS = "events";
const TICKETS = "tickets";
const NOTIFICATIONS = "notifications";
/** Owner-only documents under an event. The invitation code lives here so the public event document never exposes it. */
const SECRETS = "secrets";
const INVITE_DOC = "invite";

export type AppNotification = { id: string; eventId: string; eventName: string; type: "registration" | "full"; text: string; needsApproval: boolean; read: boolean; createdAt: number };

export function dbErrorMessage(err: unknown): string {
  const code = err instanceof FirebaseError ? err.code : "";
  if (code === "permission-denied") return "Firestore blocked this request. Publish the rules in firestore.rules and make sure your email is verified.";
  if (code === "unavailable") return "You appear to be offline. We'll retry when you're back online.";
  if (code === "failed-precondition" || code === "not-found") return "Firestore isn't ready for this project yet. Create the database in the Firebase console (Build → Firestore Database).";
  return "Something went wrong talking to the database. Please try again.";
}

export async function createEvent(ownerId: string, draft: EventDraft, status: "draft" | "published"): Promise<string> {
  const db = getDb();
  if (!db) throw new Error("Firebase isn't configured. Add your keys to .env.local (see .env.example).");
  const ref = doc(collection(db, EVENTS));
  const batch = writeBatch(db);
  batch.set(ref, { ...draftToDoc(draft, status, ownerId), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  if (draft.access === "invitation") batch.set(doc(db, EVENTS, ref.id, SECRETS, INVITE_DOC), { code: draft.inviteCode });
  await batch.commit();
  return ref.id;
}

/** Live list of the signed-in organizer's events, newest first. */
export function subscribeToEvents(ownerId: string, onData: (events: DashboardEvent[]) => void, onError: (message: string) => void): Unsubscribe {
  const db = getDb();
  if (!db) {
    onError("Firebase isn't configured. Add your keys to .env.local (see .env.example).");
    return () => undefined;
  }
  // Filter only (no orderBy) so no composite index is needed; we sort in the browser.
  const q = query(collection(db, EVENTS), where("ownerId", "==", ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => {
        const data = d.data({ serverTimestamps: "estimate" });
        const created = data.createdAt as { toMillis?: () => number } | undefined;
        return { at: created?.toMillis?.() ?? Date.now(), event: docToEvent(d.id, data) };
      });
      rows.sort((a, b) => b.at - a.at);
      onData(rows.map((r) => r.event));
    },
    (err) => onError(dbErrorMessage(err)),
  );
}

const needDb = () => {
  const db = getDb();
  if (!db) throw new Error("Firebase isn't configured. Add your keys to .env.local (see .env.example).");
  return db;
};

/** Saves the wizard's fields onto an existing event. Status, owner and counters are left alone. */
export async function updateEvent(eventId: string, draft: EventDraft): Promise<void> {
  const db = needDb();
  const batch = writeBatch(db);
  batch.update(doc(db, EVENTS, eventId), { ...draftFields(draft), updatedAt: serverTimestamp() });
  const secret = doc(db, EVENTS, eventId, SECRETS, INVITE_DOC);
  if (draft.access === "invitation") batch.set(secret, { code: draft.inviteCode });
  else batch.delete(secret);
  await batch.commit();
}

/** The invitation code, for the organizer editing an invitation-only event ("" if none). */
export async function getInviteCode(eventId: string): Promise<string> {
  try {
    const snap = await getDoc(doc(needDb(), EVENTS, eventId, SECRETS, INVITE_DOC));
    return snap.exists() && typeof snap.data().code === "string" ? snap.data().code : "";
  } catch {
    return "";
  }
}

/** Publish / unpublish / pause / resume. */
export async function setEventState(eventId: string, patch: { status?: "draft" | "published"; paused?: boolean }): Promise<void> {
  await updateDoc(doc(needDb(), EVENTS, eventId), { ...patch, updatedAt: serverTimestamp() });
}

/** Live view of a single event for its owner. `null` means it doesn't exist (or isn't theirs). */
export function subscribeToEvent(eventId: string, onData: (event: EventRecord | null) => void, onError: (message: string) => void): Unsubscribe {
  const db = getDb();
  if (!db) {
    onError("Firebase isn't configured. Add your keys to .env.local (see .env.example).");
    return () => undefined;
  }
  return onSnapshot(
    doc(db, EVENTS, eventId),
    (snap) => onData(snap.exists() ? docToRecord(snap.id, snap.data()) : null),
    // Rules answer "not yours" with permission-denied; treat that as not found for the owner view.
    (err) => (err instanceof FirebaseError && err.code === "permission-denied" ? onData(null) : onError(dbErrorMessage(err))),
  );
}

/** One-off read for the public registration page. Resolves null if the event is missing or not public. */
export async function getPublicEvent(eventId: string): Promise<EventRecord | null> {
  try {
    const snap = await getDoc(doc(needDb(), EVENTS, eventId));
    return snap.exists() ? docToRecord(snap.id, snap.data()) : null;
  } catch (err) {
    if (err instanceof FirebaseError && (err.code === "permission-denied" || err.code === "not-found")) return null;
    throw err;
  }
}

export class RegistrationRejected extends Error {
  constructor() {
    super("We couldn't complete your registration. This email may already be registered, or registration just closed or filled up.");
  }
}

/**
 * Registers an attendee in one atomic batch: the registration, its public ticket, and the event's counter (+1).
 * The Firestore rules require all three together, and refuse when the event is unpublished, paused or full, or the invitation code is wrong.
 * Returns the ticket token the attendee uses to open their QR ticket.
 */
export async function registerAttendee(event: EventRecord, input: RegistrationInput, status: "pending" | "approved"): Promise<{ token: string; code: string }> {
  const db = needDb();
  const col = collection(db, EVENTS, event.id, "registrations");
  // One registration per email: the id is derived from the email, so a repeat is refused by the rules (no update allowed).
  const ref = doc(col, await emailDocId(input.email));
  const token = newTicketToken();
  const code = newCheckinCode();
  const batch = writeBatch(db);
  batch.update(doc(db, EVENTS, event.id), { registered: increment(1) });
  batch.set(ref, {
    ...(event.draft.access === "invitation" ? { inviteCode: (input.inviteCode ?? "").trim().toUpperCase() } : {}),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    answers: toStoredAnswers(event.draft.customFields, input.answers),
    status,
    ticket: token,
    code,
    createdAt: serverTimestamp(),
  });
  // The public ticket holds only what the ticket page needs: no email, phone or answers.
  batch.set(doc(db, TICKETS, token), {
    eventId: event.id,
    registrationId: ref.id,
    eventName: event.draft.name,
    attendeeName: input.name.trim(),
    code,
    status,
    createdAt: serverTimestamp(),
  });
  // Tell the organizer. These are written in the same batch, so the rules only allow them next to a real registration.
  const eventName = event.draft.name;
  batch.set(doc(db, NOTIFICATIONS, token), {
    ownerId: event.ownerId,
    eventId: event.id,
    eventName,
    type: "registration",
    text: `${input.name.trim()} registered for ${eventName}`,
    needsApproval: status === "pending",
    read: false,
    createdAt: serverTimestamp(),
  });
  // Re-read the counter so "full" isn't announced from a stale page. A unique id each time, since a rejection can free a spot and it can fill again.
  const fresh = await getDoc(doc(db, EVENTS, event.id)).then((s) => Number(s.data()?.registered) || 0, () => event.registered);
  if (fresh + 1 >= (Number(event.draft.capacity) || Infinity)) {
    batch.set(doc(db, NOTIFICATIONS, `${event.id}_full_${token}`), {
      ownerId: event.ownerId,
      eventId: event.id,
      eventName,
      type: "full",
      text: `${eventName} is full`,
      needsApproval: false,
      read: false,
      createdAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (err) {
    if (err instanceof FirebaseError && err.code === "permission-denied") throw new RegistrationRejected();
    throw err;
  }
  if (status === "approved") requestEmail("confirmation", event.id, ref.id, token); // guests waiting for approval are emailed once approved
  return { token, code };
}

export type Ticket = { token: string; eventId: string; eventName: string; attendeeName: string; code: string; status: "pending" | "approved" | "rejected" };

/** Live ticket for the attendee's ticket page. Resolves null (and stays there) when the link is wrong. */
export function subscribeToTicket(token: string, onData: (ticket: Ticket | null) => void, onError: () => void): Unsubscribe {
  const db = getDb();
  if (!db) {
    onError();
    return () => undefined;
  }
  return onSnapshot(
    doc(db, TICKETS, token),
    (snap) => {
      const d = snap.data();
      onData(
        snap.exists() && d
          ? { token, eventId: String(d.eventId), eventName: String(d.eventName ?? ""), attendeeName: String(d.attendeeName ?? ""), code: String(d.code ?? ""), status: d.status === "pending" || d.status === "rejected" ? d.status : "approved" }
          : null,
      );
    },
    (err) => (err instanceof FirebaseError && err.code === "permission-denied" ? onData(null) : onError()),
  );
}

export class AlreadyCheckedIn extends Error {
  constructor() {
    super("This person was already checked in.");
  }
}

/** Checks someone in (or undoes it). A transaction, so two scanners can't both check in the same ticket. */
export async function setCheckedIn(eventId: string, registrationId: string, checkedIn: boolean): Promise<void> {
  const db = needDb();
  const regRef = doc(db, EVENTS, eventId, "registrations", registrationId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(regRef);
    if (!snap.exists()) throw new Error("Registration not found.");
    const data = snap.data();
    if (checkedIn) {
      if (data.status !== "approved") throw new Error("Only approved registrations can be checked in.");
      if (data.checkedInAt) throw new AlreadyCheckedIn();
      tx.update(regRef, { checkedInAt: serverTimestamp() });
      tx.update(doc(db, EVENTS, eventId), { checkedIn: increment(1) });
    } else if (data.checkedInAt) {
      tx.update(regRef, { checkedInAt: deleteField() });
      tx.update(doc(db, EVENTS, eventId), { checkedIn: increment(-1) });
    }
  });
  if (checkedIn) requestEmail("checkin", eventId, registrationId); // thank-you email (sent once per guest)
}

/**
 * Approve / reject / restore a registration. Rejecting frees the spot (counter -1); restoring a rejected one takes it back (+1).
 * Both writes go in one batch so the counter can't drift.
 */
export async function setRegistrationStatus(eventId: string, reg: Pick<Registration, "id" | "status" | "ticket" | "checkedInAt">, next: "pending" | "approved" | "rejected"): Promise<void> {
  if (reg.status === next) return;
  const db = needDb();
  const delta = (next === "rejected" ? -1 : 0) + (reg.status === "rejected" ? 1 : 0);
  const batch = writeBatch(db);
  const unCheck = next === "rejected" && !!reg.checkedInAt; // a rejected person no longer counts as attended
  batch.update(doc(db, EVENTS, eventId, "registrations", reg.id), { status: next, reviewedAt: serverTimestamp(), ...(unCheck ? { checkedInAt: deleteField() } : {}) });
  if (delta) batch.update(doc(db, EVENTS, eventId), { registered: increment(delta) });
  if (reg.ticket) batch.update(doc(db, TICKETS, reg.ticket), { status: next }); // keep the attendee's ticket in step
  if (unCheck) batch.update(doc(db, EVENTS, eventId), { checkedIn: increment(-1) });
  await batch.commit();
  if (next === "approved") requestEmail("confirmation", eventId, reg.id); // approved guests get their confirmation now
}

/** Live registrations for an event, newest first. Only the owner can read these. */
export function subscribeToRegistrations(eventId: string, onData: (rows: Registration[]) => void, onError: (message: string) => void): Unsubscribe {
  const db = getDb();
  if (!db) return () => undefined;
  return onSnapshot(
    collection(db, EVENTS, eventId, "registrations"),
    (snap) => {
      const rows = snap.docs.map((d): Registration => {
        const x = d.data({ serverTimestamps: "estimate" });
        const at = x.createdAt as { toMillis?: () => number } | undefined;
        return {
          id: d.id,
          name: String(x.name ?? ""),
          email: String(x.email ?? ""),
          phone: String(x.phone ?? ""),
          status: x.status === "pending" || x.status === "rejected" ? x.status : "approved",
          answers: Array.isArray(x.answers) ? (x.answers as Registration["answers"]) : [],
          createdAt: at?.toMillis?.() ?? Date.now(),
          ticket: typeof x.ticket === "string" ? x.ticket : undefined,
          code: typeof x.code === "string" ? x.code : undefined,
          checkedInAt: (x.checkedInAt as { toMillis?: () => number } | undefined)?.toMillis?.(),
        };
      });
      rows.sort((a, b) => b.createdAt - a.createdAt);
      onData(rows);
    },
    (err) => onError(dbErrorMessage(err)),
  );
}

/** Live notifications for the signed-in organizer (newest first). */
export function subscribeToNotifications(ownerId: string, onData: (items: AppNotification[]) => void, onError: (message: string) => void): Unsubscribe {
  const db = getDb();
  if (!db) return () => undefined;
  return onSnapshot(
    query(collection(db, NOTIFICATIONS), where("ownerId", "==", ownerId)),
    (snap) => {
      const items = snap.docs.map((d): AppNotification => {
        const x = d.data({ serverTimestamps: "estimate" });
        return {
          id: d.id,
          eventId: String(x.eventId ?? ""),
          eventName: String(x.eventName ?? ""),
          type: x.type === "full" ? "full" : "registration",
          text: String(x.text ?? ""),
          needsApproval: x.needsApproval === true,
          read: x.read === true,
          createdAt: (x.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now(),
        };
      });
      items.sort((a, b) => b.createdAt - a.createdAt);
      onData(items);
    },
    (err) => onError(dbErrorMessage(err)),
  );
}

export async function markNotificationsRead(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const db = needDb();
  for (let i = 0; i < ids.length; i += 400) {
    const batch = writeBatch(db);
    ids.slice(i, i + 400).forEach((id) => batch.update(doc(db, NOTIFICATIONS, id), { read: true }));
    await batch.commit();
  }
}

export async function deleteNotifications(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const db = needDb();
  for (let i = 0; i < ids.length; i += 400) {
    const batch = writeBatch(db);
    ids.slice(i, i + 400).forEach((id) => batch.delete(doc(db, NOTIFICATIONS, id)));
    await batch.commit();
  }
}

/**
 * Imports a guest list as approved registrations with tickets and codes, in batches of 200 people
 * (two documents each, plus the counter). Only the event's owner can do this (see the rules).
 * Returns how many were imported before any failure.
 */
export async function importAttendees(event: EventRecord, rows: ImportRow[], onProgress?: (done: number) => void): Promise<number> {
  const db = needDb();
  const col = collection(db, EVENTS, event.id, "registrations");
  let done = 0;
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200);
    const batch = writeBatch(db);
    for (const r of chunk) {
      const token = newTicketToken();
      const code = newCheckinCode();
      const ref = doc(col, await emailDocId(r.email));
      batch.set(ref, { name: r.name, email: r.email, phone: r.phone, answers: r.answers, status: "approved", source: "import", ticket: token, code, createdAt: serverTimestamp() });
      batch.set(doc(db, TICKETS, token), { eventId: event.id, registrationId: ref.id, eventName: event.draft.name, attendeeName: r.name, code, status: "approved", createdAt: serverTimestamp() });
    }
    batch.update(doc(db, EVENTS, event.id), { registered: increment(chunk.length) });
    try {
      await batch.commit();
    } catch (err) {
      if (err instanceof FirebaseError && err.code === "permission-denied") {
        throw new Error(done ? `Imported ${done} people, then stopped: some may already be registered. Refresh and try again.` : "Nothing was imported. Some of these people may already be registered, or the rules need updating.");
      }
      throw err;
    }
    done += chunk.length;
    onProgress?.(done);
  }
  return done;
}