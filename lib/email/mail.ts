import { adminServices } from "@/lib/admin-server";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";
import { render, type Kind, type Template } from "./render";
import { emailConfigured, sendEmail } from "./send";

/**
 * Sends one of the three guest emails and records that it was sent, so it is never sent twice.
 * Confirmation and reminder wording is fixed; only the after-check-in message belongs to the organizer.
 */

const DEFAULTS: Record<Kind, Template> = {
  confirmation: { subject: "You're registered for {event}", body: "Your registration for {event} has been confirmed.\n\n{code}\n\nShow this code at the entrance to check-in." },
  reminder: { subject: "Reminder: {event} check-in opens in 1 hour", body: "{event} opens for check-in in 1 hour.\n\n{code}\n\nShow this code at the entrance to check-in." },
  checkin: { subject: "Thanks for checking in to {event}", body: "Thank you for checking in to {event}, {name}! We hope you enjoy the event." },
};

/** The field recorded on the registration once each email has gone out. */
export const SENT_FIELD: Record<Kind, string> = { confirmation: "confirmationSentAt", reminder: "reminderSentAt", checkin: "checkinEmailSentAt" };

const str = (v: unknown) => (typeof v === "string" ? v : "");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-02-14T18:00" -> "14 Feb 2027, 6:00 pm" (the organizer's own local time). */
export function whenText(local: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
  if (!m) return "";
  const h = Number(m[4]);
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}, ${h % 12 || 12}:${m[5]} ${h >= 12 ? "pm" : "am"}`;
}

const template = (event: DocumentData, kind: Kind): Template =>
  kind === "checkin" ? { subject: str(event.checkinSubject).trim() || DEFAULTS.checkin.subject, body: str(event.checkinMessage) || DEFAULTS.checkin.body } : DEFAULTS[kind];

export type MailResult = "sent" | "skipped" | "not-configured" | "failed";

/** Sends `kind` to one registration. `event` may be passed in when the caller already has it. */
export async function sendGuestEmail(kind: Kind, eventId: string, registrationId: string, origin: string, event?: DocumentData): Promise<MailResult> {
  const s = adminServices();
  if (!s) return "not-configured";
  if (!emailConfigured()) return "not-configured";
  try {
    const regRef = s.db.doc(`events/${eventId}/registrations/${registrationId}`);
    const [regSnap, evSnap] = await Promise.all([regRef.get(), event ? Promise.resolve(null) : s.db.doc(`events/${eventId}`).get()]);
    const ev = event ?? evSnap?.data();
    const reg = regSnap.data();
    if (!reg || !ev || !str(reg.email)) return "skipped";
    if (reg[SENT_FIELD[kind]]) return "skipped"; // already sent
    if (kind !== "checkin" && reg.status !== "approved") return "skipped";
    if (kind === "checkin" && !reg.checkedInAt) return "skipped";

    const mail = render({
      kind,
      template: template(ev, kind),
      event: { name: str(ev.name) || "your event", venue: str(ev.venue), address: str(ev.address), when: whenText(str(ev.checkinOpens)) },
      guestName: str(reg.name).split(" ")[0],
      code: str(reg.code),
      ticketUrl: `${origin}/t/${str(reg.ticket)}`,
    });
    // Replies go to the organizer's own account email. It is looked up here, never stored on the public event.
    const replyTo = await s.auth.getUser(str(ev.ownerId)).then((u) => u.email ?? undefined, () => undefined);
    await sendEmail({ to: str(reg.email), ...mail, fromName: str(ev.senderName).trim() || str(ev.name), replyTo });
    await regRef.update({ [SENT_FIELD[kind]]: FieldValue.serverTimestamp() });
    return "sent";
  } catch (err) {
    console.error("guest email", kind, eventId, registrationId, err);
    return "failed";
  }
}
