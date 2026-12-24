import { adminServices, json, verifiedUser } from "@/lib/admin-server";
import { findPack, initializeTransaction, newReference, paystackConfigured } from "@/lib/paystack";
import { FieldValue } from "firebase-admin/firestore";

/** Starts a Paystack payment for one credit pack and returns the checkout address. */
export async function POST(req: Request) {
  try {
    const user = await verifiedUser(req);
    if (!user) return json({ error: "Please sign in with a verified account." }, 401);
    if (!paystackConfigured()) return json({ error: "Online payment isn't set up yet." }, 503);
    const s = adminServices();
    if (!s) return json({ error: "Online payment isn't set up yet." }, 503);

    const b = (await req.json().catch(() => ({}))) as { credits?: unknown };
    const pack = findPack(b.credits);
    if (!pack) return json({ error: "That credit pack doesn't exist." }, 400);

    const reference = newReference();
    const origin = new URL(req.url).origin;
    await s.db.doc(`payments/${reference}`).set({
      ownerId: user.uid, email: user.email, credits: pack.credits, amount: pack.price, currency: "NGN",
      status: "pending", provider: "paystack", createdAt: FieldValue.serverTimestamp(),
    });
    const tx = await initializeTransaction({
      email: user.email, naira: pack.price, reference, callbackUrl: `${origin}/dashboard/billing`,
      metadata: { uid: user.uid, credits: pack.credits },
    });
    if (!tx.authorization_url) throw new Error("no checkout address");
    return json({ url: tx.authorization_url, reference });
  } catch (err) {
    console.error("paystack checkout", err);
    return json({ error: "We couldn't start the payment. Please try again." }, 500);
  }
}