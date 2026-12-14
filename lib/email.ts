/**
 * Email checks used before we ask Firebase to send a verification link.
 * Syntax is checked locally; only the verification link proves the inbox is real.
 */

const LOCAL_PART = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const DOMAIN_LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

/** Syntax only: used on sign-in and password reset, where the account already exists. */
export function isEmailFormat(value: string): boolean {
  const email = normalizeEmail(value);
  if (!email || email.length > 254) return false;
  const parts = email.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !LOCAL_PART.test(local)) return false;
  const labels = domain.split(".");
  if (labels.length < 2 || !labels.every((l) => DOMAIN_LABEL.test(l))) return false;
  const tld = labels[labels.length - 1];
  return tld.length >= 2 && (/^[a-z]{2,24}$/.test(tld) || /^xn--[a-z0-9-]+$/.test(tld));
}

const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org", "yopmail.com",
  "trashmail.com", "throwawaymail.com", "getnada.com", "sharklasers.com", "maildrop.cc", "dispostable.com", "fakeinbox.com",
]);

export type EmailCheck = { ok: true; email: string } | { ok: false; error: string };

/** Full check for sign-up: syntax plus throwaway inboxes that could never receive your verification mail. */
export function validateEmail(value: string): EmailCheck {
  const email = normalizeEmail(value);
  if (!email) return { ok: false, error: "Enter your email address." };
  if (/\s/.test(email)) return { ok: false, error: "Remove the spaces from your email address." };
  if (!email.includes("@")) return { ok: false, error: "Your email needs an @, like name@example.com." };
  if (!isEmailFormat(email)) return { ok: false, error: "That doesn't look like a valid email address." };
  if (DISPOSABLE.has(email.split("@")[1])) return { ok: false, error: "Use a permanent email address. Temporary inboxes can't be used for an organizer account." };
  return { ok: true, email };
}

const POPULAR_DOMAINS = [
  "gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "live.com", "proton.me", "protonmail.com",
  "yahoo.co.uk", "hotmail.co.uk", "ymail.com", "msn.com", "me.com", "aol.com", "mail.com", "gmx.com", "zoho.com", "yandex.com",
];

/** Edit distance where swapping two neighbouring letters counts as one typo (gmial → gmail). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Suggests a corrected address for likely typos in popular domains (gmial.com → gmail.com), or null. */
export function suggestEmail(value: string): string | null {
  const email = normalizeEmail(value);
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const domain = email.slice(at + 1);
  if (!domain.includes(".") || POPULAR_DOMAINS.includes(domain)) return null;
  let best: { domain: string; d: number } | null = null;
  for (const known of POPULAR_DOMAINS) {
    const d = distance(domain, known);
    if (d <= (known.length < 10 ? 1 : 2) && (!best || d < best.d)) best = { domain: known, d };
  }
  return best ? `${email.slice(0, at)}@${best.domain}` : null;
}