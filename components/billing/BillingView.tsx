"use client";

import { Modal } from "@/components/dashboard/Modal";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Counter } from "@/components/ui/Counter";
import { CREDIT_PACKAGES, PACKAGE_FEATURES } from "@/lib/content";
import { useAuth } from "@/components/auth/AuthProvider";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { useCredits } from "@/hooks/useCredits";
import { confirmPayment, startCheckout, watchPayments, type PaymentRow } from "@/lib/billing";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, CreditCard, Loader2, Lock, Receipt } from "lucide-react";
import { useEffect, useState } from "react";

type Pack = (typeof CREDIT_PACKAGES)[number];
const naira = (n: number) => `₦${n.toLocaleString("en-US")}`;
const BASE_RATE = CREDIT_PACKAGES[0].per;
const when = (ms: number) => (ms ? new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Just now");
const STATUS: Record<string, { label: string; tone: string }> = {
  paid: { label: "Paid", tone: "bg-emerald-50 text-emerald-700" },
  pending: { label: "Awaiting payment", tone: "bg-amber-50 text-amber-700" },
};
const FAILED = { label: "Failed", tone: "bg-red-50 text-red-700" };

export function BillingView() {
  const { user } = useAuth();
  const { notify } = useDashboard();
  const { free, purchased, used, available } = useCredits();
  const [selected, setSelected] = useState<Pack | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  useEffect(() => {
    if (!user) return;
    return watchPayments(user.uid, setPayments);
  }, [user]);

  // Paystack sends the organizer back here with ?reference=... after paying. Confirm it right away.
  useEffect(() => {
    if (!user) return;
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference) return;
    window.history.replaceState(null, "", window.location.pathname);
    void confirmPayment(reference)
      .then((r) => {
        if (r.state === "paid" || r.state === "already") notify(`Payment received. ${r.credits?.toLocaleString("en-US") ?? ""} credits were added to your balance.`);
        else if (r.state === "pending") notify("Your payment is still being confirmed. Your credits will appear here shortly.");
        else notify("The payment didn't go through. You were not charged.");
      })
      .catch((err: unknown) => notify(err instanceof Error ? err.message : "We couldn't confirm the payment yet. It will be added automatically once it clears."));
  }, [user, notify]);

  const pay = async () => {
    if (!selected || paying) return;
    setPaying(true);
    setPayError("");
    try {
      window.location.assign(await startCheckout(selected.credits));
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "We couldn't start the payment. Please try again.");
      setPaying(false);
    }
  };
  const paid = payments.filter((p) => p.status === "paid");

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-14 pt-8 sm:px-6 lg:px-9">
      <PageHeader title="Billing" subtitle="Buy attendee credits for your workspace and see how they are used." />

      {/* Balance */}
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} aria-labelledby="balance-title" className="mt-10 rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="balance-title" className="text-[13px] font-semibold text-muted">Available credits</h2>
            <p className="display mt-2 text-[2.6rem] tabular-nums"><Counter value={available} /></p>
            <p className="mt-1 text-[12.5px] text-muted">One credit covers one confirmed attendee. Check-ins never use extra credits.</p>
          </div>
          <dl className="grid grid-cols-3 gap-x-6 text-[12px]">
            {[["Free credits", free], ["Purchased", purchased], ["Used", used]].map(([k, v]) => (
              <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-1 text-[1.1rem] font-semibold tabular-nums">{v}</dd></div>
            ))}
          </dl>
        </div>
      </motion.section>

      {/* Packages */}
      <section aria-labelledby="packs-title" className="mt-12">
        <h2 id="packs-title" className="text-[1.35rem] font-semibold tracking-tight">Buy credits</h2>
        <p className="mt-2 text-[13.5px] text-muted">One-time purchases in Nigerian naira. Credits are added to your workspace balance and can be used across all your events.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CREDIT_PACKAGES.map((pkg, i) => {
            const save = Math.round((1 - pkg.per / BASE_RATE) * 100);
            return (
              <motion.article
                key={pkg.credits}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: (i % 3) * 0.08 }}
                className={cn("relative flex flex-col rounded-xl bg-white p-5", pkg.popular ? "border-2 border-navy shadow-card" : "border border-line shadow-sm")}
              >
                {pkg.popular && <span className="absolute -top-3 left-4 rounded-full bg-navy px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Popular</span>}
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{pkg.credits.toLocaleString("en-US")} credits</p>
                  {save > 0 && <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">Save {save}%</span>}
                </div>
                <p className="display mt-4 text-[1.9rem] tabular-nums">{naira(pkg.price)}</p>
                <p className="mt-1.5 text-[12px] text-muted">{naira(pkg.per)} per attendee</p>
                <ul className="mt-4 space-y-2 text-[12.5px]">
                  {PACKAGE_FEATURES(pkg.credits).slice(0, 2).map((f) => (
                    <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-navy" strokeWidth={2.5} />{f}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setSelected(pkg)}
                  className={cn("mt-5 flex h-10 items-center justify-center rounded-lg text-[13.5px] font-semibold transition active:scale-[0.98]", pkg.popular ? "bg-navy text-white hover:bg-navy-deep" : "border border-line bg-white hover:border-navy hover:bg-navy hover:text-white")}
                >
                  Buy credits
                </button>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* History */}
      <section aria-labelledby="history-title" className="mt-12">
        <h2 id="history-title" className="text-[1.35rem] font-semibold tracking-tight">Credit history</h2>
        {paid.length ? (
          <ul className="mt-4 border-t border-line">
            {paid.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 border-b border-line py-4">
                <div><p className="text-[14px] font-semibold">Bought {p.credits.toLocaleString("en-US")} credits</p><p className="mt-1 text-[12px] text-muted">{when(p.createdAt)}</p></div>
                <span className="text-[14px] font-medium tabular-nums text-navy">+{p.credits.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 border-t border-line pt-4 text-[13px] text-muted">Credits you buy will be listed here.</p>
        )}
      </section>

      <section aria-labelledby="payments-title" className="mt-12">
        <h2 id="payments-title" className="text-[1.35rem] font-semibold tracking-tight">Payments</h2>
        {payments.length ? (
          <ul className="mt-4 border-t border-line">
            {payments.map((p) => {
              const st = STATUS[p.status] ?? FAILED;
              return (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-4">
                  <div><p className="text-[14px] font-semibold">{p.credits.toLocaleString("en-US")} credits · {naira(p.amount)}</p><p className="mt-1 text-[12px] text-muted">{when(p.createdAt)} · Ref {p.id.slice(-8)}</p></div>
                  <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-semibold", st.tone)}>{st.label}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-white px-6 py-10 text-center">
            <Receipt className="mx-auto size-6 text-muted" />
            <p className="mt-3 text-sm font-semibold">No payments yet</p>
            <p className="mt-1 text-[13px] text-muted">Your purchases and receipts will appear here.</p>
          </div>
        )}
      </section>

      <Modal open={!!selected} onClose={() => { if (!paying) { setSelected(null); setPayError(""); } }} title="Order summary" description="Review your purchase.">
        {selected && (
          <div>
            <dl className="divide-y divide-line rounded-lg border border-line text-[14px]">
              <div className="flex justify-between px-4 py-3"><dt className="text-muted">Credits</dt><dd className="font-semibold tabular-nums">{selected.credits.toLocaleString("en-US")}</dd></div>
              <div className="flex justify-between px-4 py-3"><dt className="text-muted">Rate</dt><dd className="font-semibold tabular-nums">{naira(selected.per)} per attendee</dd></div>
              <div className="flex justify-between px-4 py-3"><dt className="font-semibold">Total</dt><dd className="display text-[1.2rem] tabular-nums">{naira(selected.price)}</dd></div>
              <div className="flex justify-between px-4 py-3"><dt className="text-muted">New balance</dt><dd className="font-semibold tabular-nums">{(available + selected.credits).toLocaleString("en-US")}</dd></div>
            </dl>
            {payError && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">{payError}</p>}
            <button type="button" data-autofocus onClick={() => void pay()} disabled={paying} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy text-[14px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.99] disabled:cursor-wait disabled:opacity-70">
              {paying ? <><Loader2 className="size-4 animate-spin" /> Opening secure checkout…</> : <><CreditCard className="size-4" /> Pay {naira(selected.price)}</>}
            </button>
            <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[12px] text-muted"><Lock className="mt-0.5 size-3.5 shrink-0" /> You&apos;ll pay on Paystack&apos;s secure page. Credits are added as soon as the payment is confirmed.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}