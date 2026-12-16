/**
 * Provider-neutral sender. Defaults to Notix via its Resend-compatible endpoint; set EMAIL_API_BASE=https://api.resend.com to use Resend.
 * (POST {base}/emails with Bearer auth): Resend, Notix, and similar.
 */
export async function sendEmail(cfg: { base: string; key: string; from: string }, msg: { to: string; subject: string; html: string; text: string }) {
  const res = await fetch(`${cfg.base.replace(/\/$/, "")}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: cfg.from, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text }),
  });
  if (!res.ok) throw new Error(`Email provider ${res.status}: ${(await res.text()).slice(0, 300)}`);
}