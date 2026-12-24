import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Server-only. The staff panel runs here with Firebase Admin credentials, so it can see every organizer and event.
 * Access is limited to the verified emails listed in ADMIN_EMAILS.
 */

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

function app(): App | null {
  if (getApps().length) return getApps()[0];
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return null;
  // Local testing against the Auth emulator needs no credentials.
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) return initializeApp({ projectId });
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  // Tolerate the usual paste mistakes: wrapping quotes, and "\n" typed as two characters instead of a line break.
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim().replace(/^["']|["']$/g, "").replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) return null;
  try {
    return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  } catch (err) {
    // A badly pasted key throws here. Say so in the logs instead of crashing the request with an empty 500.
    console.error("Firebase Admin setup failed. Check FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY:", err instanceof Error ? err.message : err);
    return null;
  }
}

export function adminServices() {
  try {
    const a = app();
    return a ? { auth: getAuth(a), db: getFirestore(a) } : null;
  } catch (err) {
    console.error("Firebase Admin services failed to start:", err instanceof Error ? err.message : err);
    return null;
  }
}

/** Resolves to the signed-in admin, or the error Response to return. */
export async function requireAdmin(req: Request): Promise<{ uid: string; email: string } | Response> {
  if (!adminEmails().length) return json({ error: "The staff panel isn't set up yet." }, 503);
  const services = adminServices();
  if (!services) return json({ error: "The staff panel isn't set up yet." }, 503);

  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token) return json({ error: "Not found." }, 404);
  try {
    const t = await services.auth.verifyIdToken(token);
    const email = (t.email ?? "").toLowerCase();
    if (!t.email_verified || !adminEmails().includes(email)) return json({ error: "Not found." }, 404);
    return { uid: t.uid, email };
  } catch {
    return json({ error: "Not found." }, 404);
  }
}

/** True when the request carries a verified organizer's token and that organizer owns the event. */
export async function isEventOwner(req: Request, eventId: string): Promise<boolean> {
  const services = adminServices();
  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!services || !token || !eventId) return false;
  try {
    const t = await services.auth.verifyIdToken(token);
    if (!t.email_verified) return false;
    const ev = await services.db.doc(`events/${eventId}`).get();
    return ev.exists && ev.data()?.ownerId === t.uid;
  } catch {
    return false;
  }
}

/** The signed-in, email-verified organizer behind a request's Bearer token, or null. */
export async function verifiedUser(req: Request): Promise<{ uid: string; email: string } | null> {
  const services = adminServices();
  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!services || !token) return null;
  try {
    const t = await services.auth.verifyIdToken(token);
    if (!t.email_verified || !t.email) return null;
    return { uid: t.uid, email: t.email };
  } catch {
    return null;
  }
}