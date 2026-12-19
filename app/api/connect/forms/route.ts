import { adminServices, json } from "@/lib/admin-server";
import { parseSubmission } from "@/lib/connect-submission";
import { newCheckinCode, newTicketToken } from "@/lib/ticket";
import { sendGuestEmail } from "@/lib/email/mail";
import { createHash } from "node:crypto";
import { after } from "next/server";
import { FieldValue } from "firebase-admin/firestore";

/**
 * EventFlow Forms -> Check-in. Forms calls this from ITS SERVER (never from a browser) with the event's key,
 * once per submission. Check-in creates the guest, their ticket and code, and the confirmation email follows.
 *
 *   POST /api/connect/forms     Authorization: Bearer efk_...
 *   { "name", "email", "phone"?, "answers"?: [{ "question", "answer" }], "submissionId"? }
 */

const str = (v: unknown) => (typeof v === "string" ? v : "");
const emailDocId = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);

export async function POST(req: Request) {
  try {
    return await handle(req);
  } catch (err) {
    // Last resort: always answer with JSON, and say why in the logs.
    console.error("connect forms crashed:", err);
    return json({ error: "server_error", message: "Check-in couldn't process this. Try again." }, 500);
  }
}

async function handle(req: Request) {
  const s = adminServices();
  if (!s) return json({ error: "server_not_ready" }, 503);
  const key = /^Bearer (efk_[0-9a-f]{36})$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!key) return json({ error: "invalid_key" }, 401);

  const parsed = parseSubmission(await req.json().catch(() => null));
  if (!parsed.ok) return json({ error: "invalid_request", message: parsed.message }, 400);
  const g = parsed.value;

  try {
    const link = await s.db.doc(`connectKeys/${key}`).get();
    if (!link.exists) return json({ error: "invalid_key" }, 401);
    const eventRef = s.db.doc(`events/${str(link.data()?.eventId)}`);
    const origin = new URL(req.url).origin;

    const out = await s.db.runTransaction(async (tx) => {
      const ev = await tx.get(eventRef);
      if (!ev.exists) return { status: 401 as const, body: { error: "invalid_key" } };
      const d = ev.data()!;
      if (d.status !== "published" || d.suspended === true) return { status: 403 as const, body: { error: "event_not_live", message: "The event isn't published." } };
      if (d.paused === true) return { status: 403 as const, body: { error: "registration_paused", message: "Registration is paused." } };

      const regRef = eventRef.collection("registrations").doc(emailDocId(g.email));
      const existing = await tx.get(regRef);
      if (existing.exists) {
        // Same email again (or Forms retrying): no new guest, same ticket.
        const r = existing.data()!;
        return { status: 200 as const, body: { status: "duplicate", registrationStatus: str(r.status), code: str(r.code), ticketUrl: `${origin}/t/${str(r.ticket)}` } };
      }

      const registered = Number(d.registered) || 0;
      const capacity = Number(d.capacity) || Infinity;
      if (registered >= capacity) return { status: 409 as const, body: { error: "event_full", message: "The event is full." } };

      const token = newTicketToken();
      const code = newCheckinCode();
      const status = d.access === "approval" ? "pending" : "approved";
      const eventName = str(d.name);
      const now = FieldValue.serverTimestamp();

      tx.set(regRef, { name: g.name, email: g.email, phone: g.phone, answers: g.answers, status, source: "forms", ...(g.submissionId ? { submissionId: g.submissionId } : {}), ticket: token, code, createdAt: now });
      tx.set(s.db.doc(`tickets/${token}`), { eventId: eventRef.id, registrationId: regRef.id, eventName, attendeeName: g.name, code, status, createdAt: now });
      tx.update(eventRef, { registered: FieldValue.increment(1) });
      tx.set(s.db.doc(`notifications/${token}`), { ownerId: str(d.ownerId), eventId: eventRef.id, eventName, type: "registration", text: `${g.name} registered for ${eventName}`, needsApproval: status === "pending", read: false, createdAt: now });
      if (registered + 1 >= capacity) {
        tx.set(s.db.doc(`notifications/${eventRef.id}_full_${token}`), { ownerId: str(d.ownerId), eventId: eventRef.id, eventName, type: "full", text: `${eventName} is full`, needsApproval: false, read: false, createdAt: now });
      }
      return { status: 201 as const, body: { status: "created", registrationStatus: status, code, ticketUrl: `${origin}/t/${token}` } };
    });
    if (out.status === 201 && out.body.registrationStatus === "approved") after(() => sendGuestEmail("confirmation", eventRef.id, emailDocId(g.email), origin));
    return json(out.body, out.status);
  } catch (err) {
    console.error("connect forms", err);
    return json({ error: "server_error", message: "Try again." }, 500);
  }
}