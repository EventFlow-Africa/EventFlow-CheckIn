import { adminServices, isEventOwner, json } from "@/lib/admin-server";
import { sendGuestEmail } from "@/lib/email/mail";

/**
 * Sends a guest email right after something happens in the browser.
 *   confirmation: the guest proves it with their ticket token (a secret only they have), or the organizer (after approving).
 *   checkin:      the organizer, right after checking someone in.
 * Each email is sent once: the registration records when it went out.
 */
export async function POST(req: Request) {
  if (!adminServices()) return json({ result: "not-configured" });
  const b = (await req.json().catch(() => ({}))) as { kind?: string; eventId?: string; registrationId?: string; ticket?: string };
  const eventId = typeof b.eventId === "string" ? b.eventId : "";
  const regId = typeof b.registrationId === "string" ? b.registrationId : "";
  if ((b.kind !== "confirmation" && b.kind !== "checkin") || !eventId || !regId) return json({ error: "Bad request." }, 400);

  let allowed = await isEventOwner(req, eventId);
  if (!allowed && b.kind === "confirmation" && typeof b.ticket === "string" && b.ticket.length === 32) {
    const reg = await adminServices()!.db.doc(`events/${eventId}/registrations/${regId}`).get();
    allowed = reg.exists && reg.data()?.ticket === b.ticket;
  }
  if (!allowed) return json({ error: "Not allowed." }, 403);

  return json({ result: await sendGuestEmail(b.kind, eventId, regId, new URL(req.url).origin) });
}