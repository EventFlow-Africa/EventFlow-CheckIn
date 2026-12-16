/** Pure email rendering: no Firebase, no network, so it can be tested on its own. */

export type Kind = "confirmation" | "reminder" | "checkin";
export type Template = { subject: string; body: string };

export type RenderInput = {
  kind: Kind;
  template: Template;
  event: { name: string; venue: string; address: string; when: string };
  guestName: string;
  code: string;
  ticketUrl: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function fill(text: string, v: { event: string; name: string; code: string; date: string }) {
  return text.replace(/\{(event|name|code|date)\}/g, (_, k: keyof typeof v) => v[k]);
}

/** "48291037" -> "4829 1037" */
export const spaced = (code: string) => code.replace(/(\d{4})(?=\d)/g, "$1 ");

export function mapsUrl(venue: string, address: string) {
  const q = [venue, address].map((s) => s.trim()).filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "";
}

export function render(i: RenderInput): { subject: string; html: string; text: string } {
  const withMap = i.kind !== "checkin";
  const withCode = i.kind !== "checkin";
  const vars = { event: i.event.name, name: i.guestName || "there", code: spaced(i.code), date: i.event.when };

  // The code is always present in confirmation and reminder emails, even if the organizer removed the placeholder.
  let body = i.template.body;
  if (withCode && !body.includes("{code}")) body = `${body.trimEnd()}\n\n{code}`;
  if (!withCode) body = body.split("{code}").join("");

  const subject = fill(i.template.subject, vars).replace(/\s+/g, " ").trim() || i.event.name;
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const map = withMap ? mapsUrl(i.event.venue, i.event.address) : "";
  const place = [i.event.venue.trim(), i.event.address.trim()].filter(Boolean).join(", ");

  const blocks = paragraphs.map((p) =>
    p === "{code}" && withCode
      ? `<tr><td align="center" style="padding:8px 0 20px"><table role="presentation" cellpadding="0" cellspacing="0" style="background:#f3f4f8;border-radius:12px"><tr><td align="center" style="padding:18px 32px;font-family:'Courier New',monospace;font-size:30px;font-weight:700;letter-spacing:6px;color:#0b0b6e">${esc(vars.code)}</td></tr></table></td></tr>`
      : `<tr><td style="padding:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1a1a2e">${esc(fill(p, vars)).replace(/\n/g, "<br>")}</td></tr>`,
  );

  const mapBlock = map
    ? `<tr><td style="padding:4px 0 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e3e5ee;border-radius:12px"><tr><td style="padding:14px 18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#1a1a2e"><span style="color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:1px">Location</span><br>${esc(place)}<br><a href="${esc(map)}" style="color:#0b0b6e;font-weight:700;text-decoration:underline">Open in Google Maps</a></td></tr></table></td></tr>`
    : "";

  const button = withCode
    ? `<tr><td align="center" style="padding:4px 0 8px"><a href="${esc(i.ticketUrl)}" style="display:inline-block;background:#0b0b6e;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:10px">View your ticket</a></td></tr>`
    : "";

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f3f4f8"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f8"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px"><tr><td style="padding:28px 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#6b7280">${esc(i.event.name)}</td></tr><tr><td style="padding:12px 32px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${blocks.join("")}${mapBlock}${button}</table></td></tr></table><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td align="center" style="padding:16px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9ca3af">Sent with EventFlow Check-in</td></tr></table></td></tr></table></body></html>`;

  const text = [
    ...paragraphs.map((p) => (p === "{code}" && withCode ? vars.code : fill(p, vars))),
    ...(map ? [`${place}\nGoogle Maps: ${map}`] : []),
    ...(withCode ? [`Your ticket: ${i.ticketUrl}`] : []),
  ].join("\n\n");

  return { subject, html, text };
}