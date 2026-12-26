import { collection, doc, onSnapshot, query, where, type Timestamp, type Unsubscribe } from "firebase/firestore";
import { getDb, getFirebaseAuth } from "./firebase";

/** Every organizer starts with these free credits. Purchases are added on top. */
export { FREE_CREDITS } from "./credits";

export type PaymentRow = { id: string; credits: number; amount: number; status: string; createdAt: number };

/** Live credit document for one organizer: what they bought and how many guests have used. Only the server writes it. */
export function watchCredits(uid: string, cb: (d: { purchased: number; used: number }) => void): Unsubscribe {
  const db = getDb();
  if (!db) return () => undefined;
  return onSnapshot(
    doc(db, "credits", uid),
    (s) => cb({ purchased: Number(s.data()?.purchased) || 0, used: Number(s.data()?.used) || 0 }),
    () => cb({ purchased: 0, used: 0 }),
  );
}

/** Live list of an organizer's payments, newest first. Sorted here so no database index is needed. */
export function watchPayments(uid: string, cb: (rows: PaymentRow[]) => void): Unsubscribe {
  const db = getDb();
  if (!db) return () => undefined;
  return onSnapshot(
    query(collection(db, "payments"), where("ownerId", "==", uid)),
    (snap) =>
      cb(
        snap.docs
          .map((d) => {
            const x = d.data();
            return { id: d.id, credits: Number(x.credits) || 0, amount: Number(x.amount) || 0, status: String(x.status ?? ""), createdAt: (x.createdAt as Timestamp | undefined)?.toMillis?.() ?? 0 };
          })
          .sort((a, b) => b.createdAt - a.createdAt),
      ),
    () => cb([]),
  );
}

async function post(path: string, body: unknown) {
  const token = await getFirebaseAuth()?.currentUser?.getIdToken();
  if (!token) throw new Error("Your session expired. Please sign in again.");
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Something went wrong. Please try again.");
  return data;
}

/** Starts a payment and returns Paystack's checkout address. */
export async function startCheckout(credits: number): Promise<string> {
  const data = await post("/api/paystack/checkout", { credits });
  if (typeof data.url !== "string") throw new Error("We couldn't start the payment. Please try again.");
  return data.url;
}

export type PaymentOutcome = { state: "paid" | "already" | "pending" | "failed" | "unknown"; credits?: number };
export const confirmPayment = (reference: string) => post("/api/paystack/verify", { reference }) as Promise<PaymentOutcome>;