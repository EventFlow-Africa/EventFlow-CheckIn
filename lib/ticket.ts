import type { Registration } from "./registration";

/** Prefix inside every QR code, so a scanner can tell our tickets from any other QR. */
export const QR_PREFIX = "EFC1:";

/** Unguessable ticket id (128 random bits). It is the only thing that grants access to a ticket page. */
export function newTicketToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const isTicketToken = (v: string) => /^[0-9a-f]{32}$/.test(v);
export const qrValue = (token: string) => `${QR_PREFIX}${token}`;

/** Pulls the token out of scanned text. Accepts the QR value or a pasted ticket link/code. */
export function parseScan(text: string): string | null {
  const t = text.trim();
  const fromQr = t.startsWith(QR_PREFIX) ? t.slice(QR_PREFIX.length) : null;
  const fromUrl = /\/t\/([0-9a-f]{32})(?:[/?#]|$)/i.exec(t)?.[1] ?? null;
  const token = (fromQr ?? fromUrl ?? t).toLowerCase();
  return isTicketToken(token) ? token : null;
}

export type ScanOutcome =
  | { kind: "ok"; reg: Registration }
  | { kind: "already"; reg: Registration }
  | { kind: "pending"; reg: Registration }
  | { kind: "rejected"; reg: Registration }
  | { kind: "unknown" };

/** What should happen when this scanned text is presented for this event? */
export function scanOutcome(rows: Registration[], text: string): ScanOutcome {
  const token = parseScan(text);
  const reg = token ? rows.find((r) => r.ticket === token) : undefined;
  if (!reg) return { kind: "unknown" };
  if (reg.status === "rejected") return { kind: "rejected", reg };
  if (reg.status === "pending") return { kind: "pending", reg };
  if (reg.checkedInAt) return { kind: "already", reg };
  return { kind: "ok", reg };
}

/** Random 8-digit check-in code (never starts with 0, not sequential). Uniform via rejection sampling. */
export function newCheckinCode(): string {
  const limit = 0xffffffff - (0x100000000 % 90000000);
  for (;;) {
    const [n] = crypto.getRandomValues(new Uint32Array(1));
    if (n < limit) return String(10000000 + (n % 90000000));
  }
}

export const isCheckinCode = (v: string) => /^[1-9]\d{7}$/.test(v);
/** "48291037" -> "4829 1037" */
export const formatCode = (code: string) => (code.length === 8 ? `${code.slice(0, 4)} ${code.slice(4)}` : code);
/** Digits only, so "4829 1037" and "4829-1037" both match. */
export const digitsOf = (v: string) => v.replace(/\D/g, "");