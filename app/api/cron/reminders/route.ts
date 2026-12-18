import { adminServices, json } from "@/lib/admin-server";
import { sendGuestEmail } from "@/lib/email/mail";
import { FieldValue } from "firebase-admin/firestore";

export const maxDuration = 60;

/**
 * Called every 5 minutes by a scheduler (see .github/workflows/reminders.yml).
 * Emails every approved guest once, when their event's check-in is 30 to 60 minutes away.
 * Events created less than 30 minutes before check-in get no reminder.
 */
async function run(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return json({ error: "Not found." }, 404);
  const s = adminServices();
  if (!s) return json({ error: "not-configured" }, 503);

  const now = Date.now();
  // A range on one field needs no composite index; everything else is filtered here.
  const due = await s.db.collection("events").where("checkinAt", ">", now + 30 * 60_000).where("checkinAt", "<=", now + 60 * 60_000).get();
  const origin = new URL(req.url).origin;
  let sent = 0, failed = 0;

  for (const ev of due.docs) {
    const event = ev.data();
    if (event.status !== "published" || event.suspended === true || event.reminderSentAt) continue;
    const regs = await ev.ref.collection("registrations").where("status", "==", "approved").get();
    const todo = regs.docs.filter((r) => !r.data().reminderSentAt && r.data().email);
    for (let i = 0; i < todo.length; i += 10) {
      const results = await Promise.all(todo.slice(i, i + 10).map((r) => sendGuestEmail("reminder", ev.id, r.id, origin, event)));
      sent += results.filter((x) => x === "sent").length;
      failed += results.filter((x) => x === "failed").length;
    }
    // Only close the event once every guest has been emailed; failed ones are retried on the next run.
    if (!failed) await ev.ref.update({ reminderSentAt: FieldValue.serverTimestamp() });
  }
  return json({ events: due.size, sent, failed });
}

export const GET = run;
export const POST = run;