import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminServices } from "./admin-server";
import { CREDIT_PACKAGES } from "./content";

/**
 * Server only. Paystack payments for attendee credits.
 * The server decides every price (from CREDIT_PACKAGES) and only grants credits after Paystack itself confirms the money arrived.
 */

const API = "https://api.paystack.co";

export const secretKey = () => (process.env.PAYSTACK_SECRET_KEY ?? "").trim().replace(/^["']|["']$/g, "").trim();
export const paystackConfigured = () => /^(sk|rk)_(test|live)_/.test(secretKey());

export type Pack = (typeof CREDIT_PACKAGES)[number];
export const findPack = (credits: unknown): Pack | undefined => CREDIT_PACKAGES.find((p) => p.credits === credits);

/** A unique, unguessable payment reference. */
export const newReference = () => `ef_${Date.now().toString(36)}_${randomBytes(8).toString("hex")}`;

/** Paystack signs every webhook body with HMAC-SHA512 using the secret key. */
export function signatureOk(rawBody: string, signature: string | null): boolean {
  if (!signature || !secretKey()) return false;
  const expected = createHmac("sha512", secretKey()).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature.trim().toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

async function call(path: string, init?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: Record<string, unknown> } | null;
  if (!res.ok || !body?.status) throw new Error(`Paystack ${res.status}: ${body?.message ?? "no response"}`);
  return body.data ?? {};
}

export const initializeTransaction = (p: { email: string; naira: number; reference: string; callbackUrl: string; metadata: Record<string, unknown> }) =>
  call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ email: p.email, amount: p.naira * 100, currency: "NGN", reference: p.reference, callback_url: p.callbackUrl, metadata: p.metadata }),
  }) as Promise<{ authorization_url?: string }>;

export const verifyTransaction = (reference: string) => call(`/transaction/verify/${encodeURIComponent(reference)}`) as Promise<{ status?: string; amount?: number; currency?: string; reference?: string }>;

/** Pure check: does what Paystack says match what we recorded when the payment started? */
export function paymentMatches(stored: { amount: number; ownerId: string }, tx: { status?: string; amount?: number; currency?: string }): boolean {
  return tx.status === "success" && tx.currency === "NGN" && tx.amount === stored.amount * 100;
}

export type Settled = { state: "paid" | "already" | "pending" | "failed" | "unknown"; credits?: number };

/**
 * Confirms a payment with Paystack and, exactly once, adds its credits to the owner's balance.
 * Safe to call any number of times and from both the webhook and the return page.
 * `onlyFor` limits it to one owner (used by the return page).
 */
export async function settlePayment(reference: string, onlyFor?: string): Promise<Settled> {
  const s = adminServices();
  if (!s) throw new Error("server_not_ready");
  const ref = s.db.doc(`payments/${reference}`);
  const first = await ref.get();
  const p = first.data();
  if (!p || (onlyFor && p.ownerId !== onlyFor)) return { state: "unknown" };
  if (p.status === "paid") return { state: "already", credits: Number(p.credits) || 0 };

  const tx = await verifyTransaction(reference);
  if (tx.status !== "success") return { state: tx.status === "failed" || tx.status === "abandoned" ? "failed" : "pending" };
  if (!paymentMatches({ amount: Number(p.amount), ownerId: String(p.ownerId) }, tx)) {
    await ref.update({ status: "mismatch", checkedAt: FieldValue.serverTimestamp() });
    return { state: "failed" };
  }

  return s.db.runTransaction(async (t) => {
    const cur = (await t.get(ref)).data();
    if (!cur) return { state: "unknown" } as Settled;
    if (cur.status === "paid") return { state: "already", credits: Number(cur.credits) || 0 } as Settled;
    const credits = Number(cur.credits) || 0;
    t.update(ref, { status: "paid", paidAt: FieldValue.serverTimestamp() });
    t.set(s.db.doc(`credits/${cur.ownerId}`), { purchased: FieldValue.increment(credits), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return { state: "paid", credits } as Settled;
  });
}