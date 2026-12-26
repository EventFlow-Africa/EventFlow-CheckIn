import { adminServices, json } from "@/lib/admin-server";
import { parseSubmission } from "@/lib/connect-submission";
import { registerGuest } from "@/lib/registrations-server";
import { sendGuestEmail } from "@/lib/email/mail";
import { after } from "next/server";

/**
 * EventFlow Forms -> Check-in. Forms calls this from ITS SERVER (never from a browser) with the event's key,
 * once per submission. Check-in creates the guest, their ticket and code, and the confirmation email follows.
 *
 *   POST /api/connect/forms     Authorization: Bearer efk_...
 *   { "name", "email", "phone"?, "answers"?: [{ "question", "answer" }], "submissionId"? }
 */

const str = (v: unknown) => (typeof v === "string" ? v : "");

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
    const eventId = str(link.data()?.eventId);
    const origin = new URL(req.url).origin;

    // The same atomic step the public form uses, so Forms guests use credits too.
    const r = await registerGuest(s, { eventId, guest: g, source: "forms", trusted: true });
    switch (r.kind) {
      case "created":
        if (r.status === "approved") after(() => sendGuestEmail("confirmation", eventId, r.registrationId, origin));
        return json({ status: "created", registrationStatus: r.status, code: r.code, ticketUrl: `${origin}/t/${r.token}` }, 201);
      case "duplicate":
        // Same email again (or Forms retrying): no new guest, same ticket.
        return json({ status: "duplicate", registrationStatus: r.status, code: r.code, ticketUrl: `${origin}/t/${r.token}` });
      case "not_found":
        return json({ error: "invalid_key" }, 401);
      case "paused":
        return json({ error: "registration_paused", message: "Registration is paused." }, 403);
      case "full":
        return json({ error: "event_full", message: "The event is full." }, 409);
      case "no_credits":
        return json({ error: "no_credits", message: "The organizer is out of credits, so this guest couldn't be added." }, 402);
      default:
        return json({ error: "event_not_live", message: "The event isn't published." }, 403);
    }
  } catch (err) {
    console.error("connect forms", err);
    return json({ error: "server_error", message: "Try again." }, 500);
  }
}