"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendReminders = exports.onRegistrationUpdated = exports.onRegistrationCreated = void 0;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const firestore_2 = require("firebase-functions/v2/firestore");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const params_1 = require("firebase-functions/params");
const email_1 = require("./email");
const render_1 = require("./render");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
const EMAIL_API_KEY = (0, params_1.defineSecret)("EMAIL_API_KEY");
const EMAIL_FROM = (0, params_1.defineString)("EMAIL_FROM"); // e.g. "EventFlow <tickets@yourdomain.com>"
const EMAIL_API_BASE = (0, params_1.defineString)("EMAIL_API_BASE", { default: "https://app.usenotix.dev/api/compat/resend" });
const APP_URL = (0, params_1.defineString)("APP_URL"); // e.g. https://checkin.yourdomain.com
const REGION = "europe-west1";
const opts = { region: REGION, secrets: [EMAIL_API_KEY] };
const str = (v) => (typeof v === "string" ? v : "");
const DEFAULTS = {
    confirmation: { subject: "You're registered for {event}", body: "Your registration for {event} has been confirmed.\n\n{code}\n\nShow this code at the entrance to check-in." },
    reminder: { subject: "Reminder: {event} check-in opens in 1 hour", body: "{event} opens for check-in in 1 hour.\n\n{code}\n\nShow this code at the entrance to check-in." },
    checkin: { subject: "Thanks for checking in to {event}", body: "Thank you for checking in to {event}, {name}! We hope you enjoy the event." },
};
const template = (event, kind) => {
    const t = (event.emails ?? {})[kind] ?? {};
    return { subject: str(t.subject) || DEFAULTS[kind].subject, body: str(t.body) || DEFAULTS[kind].body };
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-02-14T18:00" -> "14 Feb 2027, 6:00 pm" (the organizer's own local time). */
function when(local) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
    if (!m)
        return "";
    const h = Number(m[4]);
    return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}, ${h % 12 || 12}:${m[5]} ${h >= 12 ? "pm" : "am"}`;
}
async function send(kind, event, reg) {
    const mail = (0, render_1.render)({
        kind,
        template: template(event, kind),
        event: { name: str(event.name) || "your event", venue: str(event.venue), address: str(event.address), when: when(str(event.checkinOpens)) },
        guestName: str(reg.name).split(" ")[0],
        code: str(reg.code),
        ticketUrl: `${APP_URL.value().replace(/\/$/, "")}/t/${str(reg.ticket)}`,
    });
    await (0, email_1.sendEmail)({ base: EMAIL_API_BASE.value(), key: EMAIL_API_KEY.value(), from: EMAIL_FROM.value() }, { to: str(reg.email), ...mail });
}
async function eventOf(id) {
    const s = await db.doc(`events/${id}`).get();
    return s.exists ? s.data() : null;
}
/** Confirmation: when a guest registers (open events), or when you approve them (approval events). */
async function confirm(eventId, regRef, reg) {
    if (reg.status !== "approved" || reg.confirmationSentAt || !str(reg.email))
        return;
    const event = await eventOf(eventId);
    if (!event || event.status !== "published")
        return;
    await send("confirmation", event, reg);
    await regRef.update({ confirmationSentAt: firestore_1.FieldValue.serverTimestamp() });
}
exports.onRegistrationCreated = (0, firestore_2.onDocumentCreated)({ ...opts, document: "events/{eventId}/registrations/{regId}" }, async (e) => {
    const snap = e.data;
    if (snap)
        await confirm(e.params.eventId, snap.ref, snap.data());
});
exports.onRegistrationUpdated = (0, firestore_2.onDocumentUpdated)({ ...opts, document: "events/{eventId}/registrations/{regId}" }, async (e) => {
    const before = e.data?.before.data();
    const after = e.data?.after.data();
    if (!before || !after)
        return;
    const ref = e.data.after.ref;
    // pending -> approved
    if (before.status !== "approved" && after.status === "approved")
        await confirm(e.params.eventId, ref, after);
    // checked in
    if (!before.checkedInAt && after.checkedInAt && !after.checkinEmailSentAt && str(after.email)) {
        const event = await eventOf(e.params.eventId);
        if (event) {
            await send("checkin", event, after);
            await ref.update({ checkinEmailSentAt: firestore_1.FieldValue.serverTimestamp() });
        }
    }
});
/**
 * Reminder: every 5 minutes, find events whose check-in starts in the next 30 to 60 minutes and
 * email each approved guest once. Events created less than 30 minutes before check-in get no reminder.
 */
exports.sendReminders = (0, scheduler_1.onSchedule)({ ...opts, region: REGION, schedule: "every 5 minutes" }, async () => {
    const now = Date.now();
    // Range on a single field: no composite index needed. Everything else is filtered here.
    const due = await db.collection("events").where("checkinAt", ">", now + 30 * 60_000).where("checkinAt", "<=", now + 60 * 60_000).get();
    for (const ev of due.docs) {
        const event = ev.data();
        if (event.status !== "published" || event.reminderSentAt)
            continue;
        const regs = await ev.ref.collection("registrations").where("status", "==", "approved").get();
        const todo = regs.docs.filter((r) => !r.data().reminderSentAt && str(r.data().email));
        for (let i = 0; i < todo.length; i += 10) {
            await Promise.all(todo.slice(i, i + 10).map(async (r) => {
                try {
                    await send("reminder", event, r.data());
                    await r.ref.update({ reminderSentAt: firestore_1.FieldValue.serverTimestamp() });
                }
                catch (err) {
                    console.error("reminder failed", ev.id, r.id, err); // retried on the next run
                }
            }));
        }
        await ev.ref.update({ reminderSentAt: firestore_1.FieldValue.serverTimestamp() });
    }
});
