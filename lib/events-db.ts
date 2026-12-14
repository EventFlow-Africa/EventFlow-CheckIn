import { FirebaseError } from "firebase/app";
import { addDoc, collection, doc, getDoc, increment, onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch, type Unsubscribe } from "firebase/firestore";
import type { DashboardEvent } from "./dashboard";
import { docToEvent, docToRecord, draftFields, draftToDoc, type EventDraft, type EventRecord } from "./event-form";
import { emailDocId, toStoredAnswers, type Registration, type RegistrationInput } from "./registration";
import { getDb } from "./firebase";

/**
 * Firestore layout: top-level `events/{eventId}`, each document carries `ownerId` (the Firebase uid).
 * A top-level collection (not users/{uid}/events) so public registration pages can look an event up by id later.
 */
const EVENTS = "events";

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
  const ref = await addDoc(collection(db, EVENTS), {
    ...draftToDoc(draft, status, ownerId),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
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
  await updateDoc(doc(needDb(), EVENTS, eventId), { ...draftFields(draft), updatedAt: serverTimestamp() });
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
 * Registers an attendee: one atomic batch that adds the registration and bumps the event's counter.
 * The Firestore rules require both together, and refuse when the event is unpublished, paused, full or invite-only.
 */
export async function registerAttendee(event: EventRecord, input: RegistrationInput, status: "pending" | "approved"): Promise<void> {
  const db = needDb();
  const col = collection(db, EVENTS, event.id, "registrations");
  // One registration per email: the id is derived from the email, so a repeat is refused by the rules (no update allowed).
  const ref = event.draft.allowDuplicates ? doc(col) : doc(col, await emailDocId(input.email));
  const batch = writeBatch(db);
  batch.update(doc(db, EVENTS, event.id), { registered: increment(1) });
  batch.set(ref, {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    answers: toStoredAnswers(event.draft.customFields, input.answers),
    status,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    if (err instanceof FirebaseError && err.code === "permission-denied") throw new RegistrationRejected();
    throw err;
  }
}

/**
 * Approve / reject / restore a registration. Rejecting frees the spot (counter -1); restoring a rejected one takes it back (+1).
 * Both writes go in one batch so the counter can't drift.
 */
export async function setRegistrationStatus(eventId: string, reg: Pick<Registration, "id" | "status">, next: "pending" | "approved" | "rejected"): Promise<void> {
  if (reg.status === next) return;
  const db = needDb();
  const delta = (next === "rejected" ? -1 : 0) + (reg.status === "rejected" ? 1 : 0);
  const batch = writeBatch(db);
  batch.update(doc(db, EVENTS, eventId, "registrations", reg.id), { status: next, reviewedAt: serverTimestamp() });
  if (delta) batch.update(doc(db, EVENTS, eventId), { registered: increment(delta) });
  await batch.commit();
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
        };
      });
      rows.sort((a, b) => b.createdAt - a.createdAt);
      onData(rows);
    },
    (err) => onError(dbErrorMessage(err)),
  );
}