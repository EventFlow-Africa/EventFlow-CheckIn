/**
 * Provider-neutral sender (server only). Works with any service that accepts Resend-style JSON
 * (POST {base}/emails, Bearer key). Default: Notix's Resend-compatible endpoint. For Resend, set
 * EMAIL_API_BASE=https://api.resend.com
 */
export function emailConfigured() {
  return !!(process.env.EMAIL_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(msg: { to: string; subject: string; html: string; text: string }) {
  const base = (process.env.EMAIL_API_BASE || "https://app.usenotix.dev/api/compat/resend").replace(/\/$/, "");
  const res = await fetch(`${base}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.EMAIL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text }),
  });
  if (!res.ok) throw new Error(`Email provider ${res.status}: ${(await res.text()).slice(0, 300)}`);
}