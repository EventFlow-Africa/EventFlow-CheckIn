import { adminServices, isEventOwner, json } from "@/lib/admin-server";
import { sendGuestEmail } from "@/lib/email/mail";
import { changeStatus } from "@/lib/registrations-server";
import { after } from "next/server";

/** The organizer approves, rejects or restores a registration. Approving a guest for the first time uses one credit. */
export async function POST(req: Request) {
  try {
    const s = adminServices();
    if (!s) return json({ error: "server_not_ready" }, 503);
    const b = (await req.json().catch(() => ({}))) as { eventId?: unknown; registrationId?: unknown; next?: unknown };
    const eventId = typeof b.eventId === "string" ? b.eventId : "";
    const registrationId = typeof b.registrationId === "string" && /^[0-9a-f]{32}$/.test(b.registrationId) ? b.registrationId : "";
    if (!eventId || !registrationId || (b.next !== "pending" && b.next !== "approved" && b.next !== "rejected")) return json({ error: "invalid" }, 400);
    if (!(await isEventOwner(req, eventId))) return json({ error: "forbidden" }, 403);

    const r = await changeStatus(s, { eventId, registrationId, next: b.next });
    if (r.kind === "no_credits") return json({ error: "no_credits", message: "You're out of credits. Buy more on the Billing page to approve guests." }, 402);
    if (r.kind !== "ok") return r.kind === "full" ? json({ error: "full", message: "The event is full. Raise the capacity to restore this registration." }, 409) : json({ error: "not_found" }, 404);
    if (r.confirm) after(() => sendGuestEmail("confirmation", eventId, registrationId, new URL(req.url).origin));
    return json({ ok: true });
  } catch (err) {
    console.error("registrations", err);
    return json({ error: "server_error", message: "Something went wrong. Please try again." }, 500);
  }
}