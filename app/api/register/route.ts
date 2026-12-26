import { adminServices, json } from "@/lib/admin-server";
import { docToDraft } from "@/lib/event-form";
import { REFUSAL_MESSAGE, registerGuest } from "@/lib/registrations-server";
import { toStoredAnswers, validateRegistration, type Answers, type RegistrationInput } from "@/lib/registration";
import { sendGuestEmail } from "@/lib/email/mail";
import { after } from "next/server";

/**
 * Public registration. The guest's browser calls this; the server checks the event, the invitation code and the
 * organizer's credits, and saves the guest in one atomic step. Nothing reaches the database any other way.
 */

const FAIL_STATUS: Record<string, number> = { not_found: 404, not_live: 403, paused: 403, closed: 403, bad_invite: 403, duplicate: 409, full: 409, no_credits: 409 };

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Only strings, "true/false" and lists of strings are valid answers. Anything else is dropped. */
function cleanAnswers(v: unknown): Answers {
  const out: Answers = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return out;
  for (const [k, x] of Object.entries(v as Record<string, unknown>).slice(0, 40)) {
    if (typeof x === "string") out[k] = x.slice(0, 600);
    else if (typeof x === "boolean") out[k] = x;
    else if (Array.isArray(x)) out[k] = x.filter((i): i is string => typeof i === "string").slice(0, 30).map((i) => i.slice(0, 200));
  }
  return out;
}

export async function POST(req: Request) {
  try {
    const s = adminServices();
    if (!s) return json({ error: "server_not_ready", message: "Registration isn't available right now. Please try again shortly." }, 503);
    const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const eventId = typeof b?.eventId === "string" && /^[A-Za-z0-9]{10,40}$/.test(b.eventId) ? b.eventId : "";
    if (!b || !eventId) return json({ error: "invalid", message: "That registration link isn't valid." }, 400);

    const ev = await s.db.doc(`events/${eventId}`).get();
    if (!ev.exists) return json({ error: "not_found", message: REFUSAL_MESSAGE.not_found }, 404);
    const draft = docToDraft(ev.data()!);

    const input: RegistrationInput = {
      name: text(b.name, 120),
      email: text(b.email, 254).toLowerCase(),
      phone: text(b.phone, 40),
      answers: cleanAnswers(b.answers),
      inviteCode: text(b.inviteCode, 20),
    };
    const problems = validateRegistration(draft.customFields, input, draft.access === "invitation");
    if (Object.keys(problems).length) return json({ error: "invalid", message: Object.values(problems)[0], fields: problems }, 400);

    const r = await registerGuest(s, {
      eventId,
      guest: { name: input.name, email: input.email, phone: input.phone, answers: toStoredAnswers(draft.customFields, input.answers) },
      source: "web",
      inviteCode: input.inviteCode,
      trusted: false,
    });
    if (r.kind === "created") {
      if (r.status === "approved") after(() => sendGuestEmail("confirmation", eventId, r.registrationId, new URL(req.url).origin));
      return json({ token: r.token, code: r.code, status: r.status }, 201);
    }
    // A repeat email never gets the existing ticket back: that code belongs to whoever registered first.
    const reason = r.kind === "duplicate" ? "duplicate" : r.kind;
    return json({ error: reason, message: REFUSAL_MESSAGE[reason] ?? "We couldn't complete your registration." }, FAIL_STATUS[reason] ?? 400);
  } catch (err) {
    console.error("register", err);
    return json({ error: "server_error", message: "Something went wrong. Please try again." }, 500);
  }
}