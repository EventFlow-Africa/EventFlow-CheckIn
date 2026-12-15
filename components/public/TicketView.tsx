"use client";

import { QrImage } from "@/components/ui/QrImage";
import { Logo } from "@/components/ui/Logo";
import { subscribeToTicket, type Ticket } from "@/lib/events-db";
import { formatCode, isTicketToken, qrValue } from "@/lib/ticket";
import { motion } from "framer-motion";
import { CircleSlash, Clock, Loader2, Printer, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

type State = { token: string; ticket: Ticket | null; error?: boolean };

/** The attendee's ticket. Live: a pending ticket turns into a QR code the moment the organizer approves it. */
export function TicketView({ token }: { token: string }) {
  const valid = isTicketToken(token);
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!valid) return;
    return subscribeToTicket(
      token,
      (ticket) => setState({ token, ticket }),
      () => setState({ token, ticket: null, error: true }),
    );
  }, [token, valid]);

  const loaded = state?.token === token ? state : null;
  const ticket = loaded?.ticket ?? null;

  return (
    <div className="min-h-dvh bg-surface print:bg-white">
      <header className="border-b border-line bg-white print:hidden"><div className="mx-auto flex h-16 max-w-md items-center px-4"><Logo size="sm" /></div></header>
      <main className="mx-auto max-w-md px-4 py-8">
        {!valid || (loaded && !ticket) ? (
          <Notice icon={<CircleSlash className="size-5" />} title={loaded?.error ? "Couldn't load your ticket" : "Ticket not found"} body={loaded?.error ? "Check your connection and reload this page." : "This link looks wrong. Open the link from your registration confirmation."} />
        ) : !ticket ? (
          <div role="status" aria-label="Loading ticket" className="grid place-items-center py-32 text-muted"><Loader2 className="size-6 animate-spin" /></div>
        ) : ticket.status === "rejected" ? (
          <Notice icon={<XCircle className="size-5" />} title="Registration not approved" body={`The organizer didn't approve this registration for ${ticket.eventName || "the event"}.`} />
        ) : ticket.status === "pending" ? (
          <Notice icon={<Clock className="size-5" />} title="Waiting for approval" body={`The organizer is reviewing your registration for ${ticket.eventName || "the event"}. Keep this page open or come back to it. Your QR code appears here once you're approved.`} />
        ) : (
          <motion.div initial={{ opacity: 0, y: 20, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 20 }} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className="bg-navy px-6 py-5 text-white">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60">Your ticket</p>
              <h1 className="display mt-2 text-[1.4rem] [overflow-wrap:anywhere]">{ticket.eventName || "Event"}</h1>
            </div>
            <div className="flex flex-col items-center px-6 py-8">
              <QrImage value={qrValue(ticket.token)} size={240} label={`QR ticket for ${ticket.attendeeName}`} />
              <p className="mt-5 text-lg font-bold [overflow-wrap:anywhere]">{ticket.attendeeName}</p>
              <p className="mt-1 text-[12px] text-muted">Show this code at the entrance.</p>
              {ticket.code && (
                <>
                  <p className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-muted">Check-in code</p>
                  <p className="mt-1 font-mono text-[1.6rem] font-bold tracking-[0.18em] text-navy tabular-nums">{formatCode(ticket.code)}</p>
                </>
              )}
            </div>
            <div className="border-t border-dashed border-line px-6 py-4 print:hidden">
              <button type="button" onClick={() => window.print()} className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line text-[13px] font-semibold transition hover:bg-surface"><Printer className="size-4" /> Print or save as PDF</button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

function Notice({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="py-20 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-navy/8 text-navy">{icon}</span>
      <h1 className="display mt-6 text-[1.4rem]">{title}</h1>
      <p className="mx-auto mt-3 max-w-xs text-[13.5px] text-muted">{body}</p>
    </motion.div>
  );
}