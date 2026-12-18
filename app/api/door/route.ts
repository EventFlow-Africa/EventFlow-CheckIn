import { adminServices, json } from "@/lib/admin-server";
import { digitsOf, isCheckinCode, parseScan } from "@/lib/ticket";
import { sendGuestEmail } from "@/lib/email/mail";
import { randomInt } from "node:crypto";
import { after } from "next/server";
import { FieldValue, type Timestamp } from "firebase-admin/firestore";

/**
 * Door links: a short secret link an organizer shares with their door team so staff can check people in
 * without signing in. The link can only check people in for its own event, and the organizer can turn it off.
 *
 *   doorLinks/{code}              { eventId, ownerId }   (server only: the rules deny all client access)
 *   events/{id}/secrets/door      { code }               (the organizer reads it to show the link)
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const CODE = /^[A-Z2-9]{8}$/;
const str = (v: unknown) => (typeof v === "string" ? v : "");

async function ownerOf(req: Request, eventId: string): Promise<boolean> {
  const s = adminServices();
  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!s || !token) return false;
  try {
    const t = await s.auth.verifyIdToken(token);
    if (!t.email_verified) return false;
    const ev = await s.db.doc(`events/${eventId}`).get();
    return ev.exists && ev.data()?.ownerId === t.uid;
  } catch {
    return false;
  }
}

/** The event behind a door link, if the link is on and the event can take check-ins. */
async function openEvent(code: string) {
  const s = adminServices()!;
  if (!CODE.test(code)) return null;
  const link = await s.db.doc(`doorLinks/${code}`).get();
  if (!link.exists) return null;
  const eventId = str(link.data()?.eventId);
  const ev = await s.db.doc(`events/${eventId}`).get();
  if (!ev.exists) return null;
  const d = ev.data()!;
  return { eventId, name: str(d.name), open: d.status === "published" && d.suspended !== true };
}

export async function GET(req: Request) {
  if (!adminServices()) return json({ error: "Check-in links aren't set up on the server yet." }, 503);
  const ev = await openEvent(new URL(req.url).searchParams.get("code") ?? "").catch(() => null);
  return ev ? json({ name: ev.name, open: ev.open }) : json({ error: "This check-in link isn't active." }, 404);
}

export async function POST(req: Request) {
  const s = adminServices();
  if (!s) return json({ error: "Check-in links aren't set up on the server yet." }, 503);
  const b = (await req.json().catch(() => ({}))) as { action?: string; eventId?: string; code?: string; value?: string };

  try {
    // Organizer: turn a door link on (or replace it) / off.
    if (b.action === "create" || b.action === "revoke") {
      const eventId = str(b.eventId);
      if (!eventId || !(await ownerOf(req, eventId))) return json({ error: "Not allowed." }, 403);
      const secret = s.db.doc(`events/${eventId}/secrets/door`);
      const old = str((await secret.get()).data()?.code);
      const batch = s.db.batch();
      if (old) batch.delete(s.db.doc(`doorLinks/${old}`));
      if (b.action === "revoke") {
        batch.delete(secret);
        await batch.commit();
        return json({ code: "" });
      }
      const code = newCode();
      batch.set(s.db.doc(`doorLinks/${code}`), { eventId, createdAt: FieldValue.serverTimestamp() });
      batch.set(secret, { code });
      await batch.commit();
      return json({ code });
    }

    // Staff: check someone in. `value` is the scanned QR, a ticket link, or the guest's 8-digit code.
    if (b.action === "scan") {
      const ev = await openEvent(str(b.code));
      if (!ev) return json({ result: "link-off" });
      if (!ev.open) return json({ result: "closed" });
      const value = str(b.value).slice(0, 300);

      let regRef: FirebaseFirestore.DocumentReference | null = null;
      const digits = digitsOf(value);
      const token = parseScan(value);
      if (token) {
        const t = await s.db.doc(`tickets/${token}`).get();
        if (t.exists && t.data()?.eventId === ev.eventId) regRef = s.db.doc(`events/${ev.eventId}/registrations/${str(t.data()?.registrationId)}`);
      } else if (isCheckinCode(digits)) {
        const q = await s.db.collection(`events/${ev.eventId}/registrations`).where("code", "==", digits).limit(1).get();
        regRef = q.docs[0]?.ref ?? null;
      }
      if (!regRef) return json({ result: "unknown" });

      const out = await s.db.runTransaction(async (tx) => {
        const snap = await tx.get(regRef!);
        if (!snap.exists) return { result: "unknown" as const };
        const r = snap.data()!;
        const name = str(r.name);
        if (r.status === "rejected") return { result: "rejected" as const, name };
        if (r.status === "pending") return { result: "pending" as const, name };
        if (r.checkedInAt) return { result: "already" as const, name, at: (r.checkedInAt as Timestamp).toMillis() };
        tx.update(regRef!, { checkedInAt: FieldValue.serverTimestamp() });
        tx.update(s.db.doc(`events/${ev.eventId}`), { checkedIn: FieldValue.increment(1) });
        return { result: "ok" as const, name };
      });
      if (out.result === "ok") after(() => sendGuestEmail("checkin", ev.eventId, regRef!.id, new URL(req.url).origin)); // thank-you email
      return json(out);
    }
    return json({ error: "Unknown action." }, 400);
  } catch (err) {
    console.error("door", b.action, err);
    return json({ error: "Something went wrong on our side. Try again." }, 500);
  }
}