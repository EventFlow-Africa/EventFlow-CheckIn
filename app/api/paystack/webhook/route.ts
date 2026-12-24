import { signatureOk, settlePayment } from "@/lib/paystack";

/** Paystack calls this when a payment succeeds. Only requests carrying Paystack's own signature are accepted. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!signatureOk(raw, req.headers.get("x-paystack-signature"))) return new Response("invalid signature", { status: 401 });
  try {
    const event = JSON.parse(raw) as { event?: string; data?: { reference?: string } };
    const reference = event.data?.reference;
    if (event.event === "charge.success" && typeof reference === "string" && reference.startsWith("ef_")) {
      await settlePayment(reference); // confirms with Paystack again before crediting; safe to repeat
    }
    return new Response("ok", { status: 200 });
  } catch (err) {
    console.error("paystack webhook", err);
    return new Response("error", { status: 500 }); // Paystack retries on a non-200
  }
}