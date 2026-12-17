/** Checks one guest sent by a connected product (Forms). Pure, so it can be tested without Firebase. */
export type Submission = {
  name: string;
  email: string;
  phone: string;
  answers: { id: string; label: string; value: string }[];
  submissionId: string;
};

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function parseSubmission(body: unknown): { ok: true; value: Submission } | { ok: false; message: string } {
  const b = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const name = clean(b.name, 120);
  const email = clean(b.email, 254).toLowerCase();
  if (name.length < 2) return { ok: false, message: "name is required (at least 2 characters)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "email is required and must be a valid address." };

  const raw = b.answers === undefined ? [] : b.answers;
  if (!Array.isArray(raw) || raw.length > 30) return { ok: false, message: "answers must be a list of at most 30 items." };
  const answers = raw.flatMap((a, i) => {
    const o = a && typeof a === "object" ? (a as Record<string, unknown>) : {};
    const label = clean(o.question, 200);
    const value = Array.isArray(o.answer) ? o.answer.map((x) => clean(x, 200)).filter(Boolean).join(", ").slice(0, 1000) : clean(typeof o.answer === "number" || typeof o.answer === "boolean" ? String(o.answer) : o.answer, 1000);
    return label && value ? [{ id: `f${i + 1}`, label, value }] : [];
  });

  return { ok: true, value: { name, email, phone: clean(b.phone, 40), answers, submissionId: clean(b.submissionId, 100) } };
}