/**
 * Provider-neutral sender (server only). Works with any service that accepts Resend-style JSON
 * (POST {base}/emails, Bearer key). Default: Notix's Resend-compatible endpoint. For Resend, set
 * EMAIL_API_BASE=https://api.resend.com
 */
// Tolerate the usual paste mistakes: wrapping quotes and stray spaces around a value.
const clean = (v?: string) => (v ?? "").trim().replace(/^["']|["']$/g, "").trim();

export function emailConfigured() {
  return !!(clean(process.env.EMAIL_API_KEY) && clean(process.env.EMAIL_FROM));
}

/** "Name <a@b.com>" or "a@b.com" -> "a@b.com" */
const addressOf = (from: string) => /<([^>]+)>/.exec(from)?.[1]?.trim() || from;

/** Builds the From header: the organizer's chosen name (or the event name) on the verified sending address. */
export function fromHeader(displayName: string | undefined) {
  const configured = clean(process.env.EMAIL_FROM);
  const name = (displayName ?? "").replace(/[<>"\\\r\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  return name ? `"${name}" <${addressOf(configured)}>` : configured;
}

export async function sendEmail(msg: { to: string; subject: string; html: string; text: string; fromName?: string; replyTo?: string }) {
  const base = (clean(process.env.EMAIL_API_BASE) || "https://app.usenotix.dev/api/compat/resend").replace(/\/$/, "");
  const res = await fetch(`${base}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${clean(process.env.EMAIL_API_KEY)}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: fromHeader(msg.fromName), to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text, ...(msg.replyTo ? { reply_to: msg.replyTo } : {}) }),
  });
  if (!res.ok) throw new Error(`Email provider ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
