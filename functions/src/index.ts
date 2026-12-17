import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore, type DocumentData } from "firebase-admin/firestore";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { defineSecret, defineString } from "firebase-functions/params";
import { sendEmail } from "./email";
import { render, type Kind, type Template } from "./render";

initializeApp();
const db = getFirestore();

const EMAIL_API_KEY = defineSecret("EMAIL_API_KEY");
const EMAIL_FROM = defineString("EMAIL_FROM"); // e.g. "EventFlow <tickets@yourdomain.com>"
const EMAIL_API_BASE = defineString("EMAIL_API_BASE", { default: "https://app.usenotix.dev/api/compat/resend" });
const APP_URL = defineString("APP_URL"); // e.g. https://checkin.yourdomain.com

const REGION = "europe-west1";
const opts = { region: REGION, secrets: [EMAIL_API_KEY] };

const str = (v: unknown) => (typeof v === "string" ? v : "");

const DEFAULTS: Record<Kind, Template> = {
  confirmation: { subject: "You're registered for {event}", body: "Your registration for {event} has been confirmed.\n\n{code}\n\nShow this code at the entrance to check-in." },
  reminder: { subject: "Reminder: {event} check-in opens in 1 hour", body: "{event} opens for check-in in 1 hour.\n\n{code}\n\nShow this code at the entrance to check-in." },
  checkin: { subject: "Thanks for checking in to {event}", body: "Thank you for checking in to {event}, {name}! We hope you enjoy the event." },
};

/** Confirmation and reminder are fixed. Only the after-check-in message is the organizer's. */
const template = (event: DocumentData, kind: Kind): Template =>
  kind === "checkin" ? { subject: DEFAULTS.checkin.subject, body: str(event.checkinMessage) || DEFAULTS.checkin.body } : DEFAULTS[kind];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-02-14T18:00" -> "14 Feb 2027, 6:00 pm" (the organizer's own local time). */
function when(local: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
  if (!m) return "";
  const h = Number(m[4]);
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}, ${h % 12 || 12}:${m[5]} ${h >= 12 ? "pm" : "am"}`;
}

async function send(kind: Kind, event: DocumentData, reg: DocumentData) {
  const mail = render({
    kind,
    template: template(event, kind),
    event: { name: str(event.name) || "your event", venue: str(event.venue), address: str(event.address), when: when(str(event.checkinOpens)) },
    guestName: str(reg.name).split(" ")[0],
    code: str(reg.code),
    ticketUrl: `${APP_URL.value().replace(/\/$/, "")}/t/${str(reg.ticket)}`,
  });
  await sendEmail({ base: EMAIL_API_BASE.value(), key: EMAIL_API_KEY.value(), from: EMAIL_FROM.value() }, { to: str(reg.email), ...mail });
}

async function eventOf(id: string) {
  const s = await db.doc(`events/${id}`).get();
  return s.exists ? (s.data() as DocumentData) : null;
}

/** Confirmation: when a guest registers (open events), or when you approve them (approval events). */
async function confirm(eventId: string, regRef: FirebaseFirestore.DocumentReference, reg: DocumentData) {
  if (reg.status !== "approved" || reg.confirmationSentAt || !str(reg.email)) return;
  const event = await eventOf(eventId);
  if (!event || event.status !== "published") return;
  await send("confirmation", event, reg);
  await regRef.update({ confirmationSentAt: FieldValue.serverTimestamp() });
}

export const onRegistrationCreated = onDocumentCreated({ ...opts, document: "events/{eventId}/registrations/{regId}" }, async (e) => {
  const snap = e.data;
  if (snap) await confirm(e.params.eventId, snap.ref, snap.data());
});

export const onRegistrationUpdated = onDocumentUpdated({ ...opts, document: "events/{eventId}/registrations/{regId}" }, async (e) => {
  const before = e.data?.before.data();
  const after = e.data?.after.data();
  if (!before || !after) return;
  const ref = e.data!.after.ref;

  // pending -> approved
  if (before.status !== "approved" && after.status === "approved") await confirm(e.params.eventId, ref, after);

  // checked in
  if (!before.checkedInAt && after.checkedInAt && !after.checkinEmailSentAt && str(after.email)) {
    const event = await eventOf(e.params.eventId);
    if (event) {
      await send("checkin", event, after);
      await ref.update({ checkinEmailSentAt: FieldValue.serverTimestamp() });
    }
  }
});

/**
 * Reminder: every 5 minutes, find events whose check-in starts in the next 30 to 60 minutes and
 * email each approved guest once. Events created less than 30 minutes before check-in get no reminder.
 */
export const sendReminders = onSchedule({ ...opts, region: REGION, schedule: "every 5 minutes" }, async () => {
  const now = Date.now();
  // Range on a single field: no composite index needed. Everything else is filtered here.
  const due = await db.collection("events").where("checkinAt", ">", now + 30 * 60_000).where("checkinAt", "<=", now + 60 * 60_000).get();

  for (const ev of due.docs) {
    const event = ev.data();
    if (event.status !== "published" || event.reminderSentAt) continue;
    const regs = await ev.ref.collection("registrations").where("status", "==", "approved").get();
    const todo = regs.docs.filter((r) => !r.data().reminderSentAt && str(r.data().email));

    for (let i = 0; i < todo.length; i += 10) {
      await Promise.all(
        todo.slice(i, i + 10).map(async (r) => {
          try {
            await send("reminder", event, r.data());
            await r.ref.update({ reminderSentAt: FieldValue.serverTimestamp() });
          } catch (err) {
            console.error("reminder failed", ev.id, r.id, err); // retried on the next run
          }
        }),
      );
    }
    await ev.ref.update({ reminderSentAt: FieldValue.serverTimestamp() });
  }
});