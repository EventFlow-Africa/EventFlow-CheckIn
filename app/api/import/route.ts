import { adminServices, isEventOwner, json } from "@/lib/admin-server";
import { importGuests, type ImportRow } from "@/lib/registrations-server";

/** The organizer imports up to 200 guests at a time. Each new guest uses one credit; people already registered are skipped. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function parseRows(v: unknown): ImportRow[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > 200) return null;
  const out: ImportRow[] = [];
  for (const r of v) {
    const o = r && typeof r === "object" ? (r as Record<string, unknown>) : {};
    const name = text(o.name, 120);
    const email = text(o.email, 254).toLowerCase();
    if (name.length < 2 || !EMAIL.test(email)) return null;
    const answers = (Array.isArray(o.answers) ? o.answers : []).slice(0, 30).flatMap((a) => {
      const x = a && typeof a === "object" ? (a as Record<string, unknown>) : {};
      const id = text(x.id, 40);
      const value = text(x.value, 1000);
      return id && value ? [{ id, label: text(x.label, 200), value }] : [];
    });
    out.push({ name, email, phone: text(o.phone, 40), answers });
  }
  return out;
}

export async function POST(req: Request) {
  try {
    const s = adminServices();
    if (!s) return json({ error: "server_not_ready" }, 503);
    const b = (await req.json().catch(() => ({}))) as { eventId?: unknown; rows?: unknown };
    const eventId = typeof b.eventId === "string" ? b.eventId : "";
    const rows = parseRows(b.rows);
    if (!eventId || !rows) return json({ error: "invalid", message: "That file couldn't be read. Check the names and emails and try again." }, 400);
    if (!(await isEventOwner(req, eventId))) return json({ error: "forbidden" }, 403);

    const r = await importGuests(s, { eventId, rows });
    if (r.kind === "no_credits") return json({ error: "no_credits", message: `You have ${r.available} credit${r.available === 1 ? "" : "s"} left but this file adds ${r.needed} new ${r.needed === 1 ? "person" : "people"}. Buy more on the Billing page, or import fewer.`, available: r.available, needed: r.needed }, 402);
    if (r.kind !== "ok") return r.kind === "full" ? json({ error: "full", message: "This file has more people than the event has spots left. Raise the capacity first." }, 409) : json({ error: "not_found" }, 404);
    return json({ imported: r.imported, skipped: r.skipped });
  } catch (err) {
    console.error("import", err);
    return json({ error: "server_error", message: "Something went wrong. Please try again." }, 500);
  }
}