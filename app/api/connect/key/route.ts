import { adminServices, isEventOwner, json } from "@/lib/admin-server";
import { randomBytes } from "node:crypto";

/**
 * The organizer turns the Forms connection on (or replaces the key) or off for one event.
 *   connectKeys/{key}            { eventId, source }   (server only: the rules deny all client access)
 *   events/{id}/secrets/forms    { key }               (the organizer reads it to show it)
 */
export async function POST(req: Request) {
  const s = adminServices();
  if (!s) return json({ error: "Connections aren't set up on the server yet." }, 503);
  const b = (await req.json().catch(() => ({}))) as { action?: string; eventId?: string };
  const eventId = typeof b.eventId === "string" ? b.eventId : "";
  if ((b.action !== "create" && b.action !== "revoke") || !(await isEventOwner(req, eventId))) return json({ error: "Not allowed." }, 403);

  try {
    const secret = s.db.doc(`events/${eventId}/secrets/forms`);
    const old = (await secret.get()).data()?.key;
    const batch = s.db.batch();
    if (typeof old === "string" && old) batch.delete(s.db.doc(`connectKeys/${old}`));
    if (b.action === "revoke") {
      batch.delete(secret);
      await batch.commit();
      return json({ key: "" });
    }
    const key = `efk_${randomBytes(18).toString("hex")}`;
    batch.set(s.db.doc(`connectKeys/${key}`), { eventId, source: "forms" });
    batch.set(secret, { key });
    await batch.commit();
    return json({ key });
  } catch (err) {
    console.error("connect key", err);
    return json({ error: "Something went wrong. Try again." }, 500);
  }
}