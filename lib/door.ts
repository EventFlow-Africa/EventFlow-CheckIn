import { doc, getDoc } from "firebase/firestore";
import { getDb, getFirebaseAuth } from "./firebase";

/** Door links (see /api/door). The code is short: 8 letters and digits. */
export const doorUrl = (origin: string, code: string) => `${origin}/scan/${code}`;

export async function getDoorCode(eventId: string): Promise<string> {
  const db = getDb();
  if (!db) return "";
  try {
    const s = await getDoc(doc(db, "events", eventId, "secrets", "door"));
    return s.exists() && typeof s.data().code === "string" ? s.data().code : "";
  } catch {
    return "";
  }
}

/** Turns the link on (or replaces it) or off. Resolves with the new code ("" when off). */
export async function setDoorLink(eventId: string, action: "create" | "revoke"): Promise<string> {
  const token = await getFirebaseAuth()?.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in again.");
  const res = await fetch("/api/door", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action, eventId }),
  }).catch(() => null);
  if (!res) throw new Error("You appear to be offline.");
  const data = (await res.json().catch(() => ({}))) as { code?: string; error?: string };
  if (!res.ok) throw new Error(data.error || "Couldn't update the link. Try again.");
  return data.code ?? "";
}