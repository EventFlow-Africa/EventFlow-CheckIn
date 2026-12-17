import { adminEmails, adminServices, json, requireAdmin } from "@/lib/admin-server";
import { FieldValue, type Timestamp } from "firebase-admin/firestore";

const ms = (v: unknown) => (v && typeof (v as Timestamp).toMillis === "function" ? (v as Timestamp).toMillis() : null);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

async function loadUsers() {
  const { auth } = adminServices()!;
  const out = [];
  let token: string | undefined;
  for (let page = 0; page < 5; page++) {
    const res = await auth.listUsers(1000, token);
    for (const u of res.users)
      out.push({ uid: u.uid, email: u.email ?? "", name: u.displayName ?? "", verified: u.emailVerified, disabled: u.disabled, createdAt: Date.parse(u.metadata.creationTime) || null, lastSignIn: Date.parse(u.metadata.lastSignInTime) || null });
    token = res.pageToken;
    if (!token) break;
  }
  return out;
}

async function loadEvents() {
  const { db } = adminServices()!;
  const snap = await db.collection("events").orderBy("createdAt", "desc").limit(500).get();
  return snap.docs.map((d) => {
    const x = d.data();
    return { id: d.id, name: str(x.name), ownerId: str(x.ownerId), status: str(x.status), suspended: x.suspended === true, access: str(x.access), registered: num(x.registered), checkedIn: num(x.checkedIn), capacity: str(x.capacity), createdAt: ms(x.createdAt) };
  });
}

async function loadPayments() {
  const { db } = adminServices()!;
  const snap = await db.collection("payments").orderBy("createdAt", "desc").limit(100).get();
  return snap.docs.map((d) => {
    const x = d.data();
    return { id: d.id, ownerId: str(x.ownerId), credits: num(x.credits), amount: num(x.amount), status: str(x.status), createdAt: ms(x.createdAt) };
  });
}

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const view = new URL(req.url).searchParams.get("view") ?? "me";
  try {
    if (view === "me") return json({ email: admin.email });
    if (view === "users") {
      const [users, events] = await Promise.all([loadUsers(), loadEvents()]);
      const counts = new Map<string, number>();
      for (const e of events) counts.set(e.ownerId, (counts.get(e.ownerId) ?? 0) + 1);
      return json({ users: users.map((u) => ({ ...u, events: counts.get(u.uid) ?? 0, isAdmin: adminEmails().includes(u.email.toLowerCase()) })) });
    }
    if (view === "events") {
      const [events, users] = await Promise.all([loadEvents(), loadUsers()]);
      const owners = new Map(users.map((u) => [u.uid, u.email]));
      return json({ events: events.map((e) => ({ ...e, ownerEmail: owners.get(e.ownerId) ?? "" })) });
    }
    if (view === "payments") return json({ payments: await loadPayments() });
    if (view === "overview") {
      const [users, events, payments] = await Promise.all([loadUsers(), loadEvents(), loadPayments()]);
      const paid = payments.filter((p) => p.status === "paid");
      return json({
        users: users.length,
        events: events.length,
        published: events.filter((e) => e.status === "published" && !e.suspended).length,
        suspended: events.filter((e) => e.suspended).length,
        registrations: events.reduce((n, e) => n + e.registered, 0),
        checkedIn: events.reduce((n, e) => n + e.checkedIn, 0),
        revenue: paid.reduce((n, p) => n + p.amount, 0),
        purchases: paid.length,
      });
    }
    return json({ error: "Unknown view." }, 400);
  } catch (err) {
    console.error("admin GET", view, err);
    return json({ error: "Couldn't load that. Check the server's Firebase Admin settings." }, 500);
  }
}

/** Suspend or restore an organizer (blocks sign-in) or an event (takes it off the public page). */
export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const b = (await req.json().catch(() => ({}))) as { action?: string; id?: string; value?: unknown };
  if (typeof b.id !== "string" || !b.id || typeof b.value !== "boolean") return json({ error: "Bad request." }, 400);
  const { auth, db } = adminServices()!;
  try {
    if (b.action === "suspendUser") {
      const target = await auth.getUser(b.id);
      if (target.uid === admin.uid || adminEmails().includes((target.email ?? "").toLowerCase())) return json({ error: "You can't suspend an admin." }, 400);
      await auth.updateUser(b.id, { disabled: b.value });
      if (b.value) await auth.revokeRefreshTokens(b.id);
      return json({ ok: true });
    }
    if (b.action === "suspendEvent") {
      await db.doc(`events/${b.id}`).update({ suspended: b.value, updatedAt: FieldValue.serverTimestamp() });
      return json({ ok: true });
    }
    return json({ error: "Unknown action." }, 400);
  } catch (err) {
    console.error("admin POST", b.action, err);
    return json({ error: "That didn't work. The item may no longer exist." }, 500);
  }
}