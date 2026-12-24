import { json, verifiedUser } from "@/lib/admin-server";
import { paystackConfigured, settlePayment } from "@/lib/paystack";

/** The page the organizer returns to after paying asks this to confirm and credit the payment right away. */
export async function POST(req: Request) {
  try {
    const user = await verifiedUser(req);
    if (!user) return json({ error: "Please sign in with a verified account." }, 401);
    if (!paystackConfigured()) return json({ error: "Online payment isn't set up yet." }, 503);
    const b = (await req.json().catch(() => ({}))) as { reference?: unknown };
    if (typeof b.reference !== "string" || !/^ef_[a-z0-9_]{6,60}$/.test(b.reference)) return json({ error: "Unknown payment." }, 400);
    return json(await settlePayment(b.reference, user.uid));
  } catch (err) {
    console.error("paystack verify", err);
    return json({ error: "We couldn't confirm the payment yet. It will be added automatically once it clears." }, 500);
  }
}