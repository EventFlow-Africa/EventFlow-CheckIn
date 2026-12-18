import { getFirebaseAuth } from "./firebase";

/**
 * Asks the server to send a guest email. Fire and forget: it never throws and never blocks the screen.
 * `keepalive` lets it finish even if the guest closes the page right after registering.
 */
export function requestEmail(kind: "confirmation" | "checkin", eventId: string, registrationId: string, ticket?: string) {
  void (async () => {
    try {
      const token = await getFirebaseAuth()?.currentUser?.getIdToken();
      await fetch("/api/email", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ kind, eventId, registrationId, ticket }),
      });
    } catch {
      /* the email can be resent later; never disturb the screen */
    }
  })();
}