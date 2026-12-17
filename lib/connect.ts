import { doc, getDoc } from "firebase/firestore";
import { getDb, getFirebaseAuth } from "./firebase";

export async function getFormsKey(eventId: string): Promise<string> {
  const db = getDb();
  if (!db) return "";
  try {
    const s = await getDoc(doc(db, "events", eventId, "secrets", "forms"));
    return s.exists() && typeof s.data().key === "string" ? s.data().key : "";
  } catch {
    return "";
  }
}

/** Turns the Forms connection on (or replaces the key) or off. Resolves with the new key ("" when off). */
export async function setFormsKey(eventId: string, action: "create" | "revoke"): Promise<string> {
  const token = await getFirebaseAuth()?.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in again.");
  const res = await fetch("/api/connect/key", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action, eventId }),
  }).catch(() => null);
  if (!res) throw new Error("You appear to be offline.");
  const data = (await res.json().catch(() => ({}))) as { key?: string; error?: string };
  if (!res.ok) throw new Error(data.error || "Couldn't update the connection. Try again.");
  return data.key ?? "";
}