"use client";

import { Counter } from "@/components/ui/Counter";
import { LINKS } from "@/lib/content";
import { pct, type DashboardEvent } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, QrCode, ShieldAlert, UserX } from "lucide-react";
import Link from "next/link";
import { EventCover } from "./EventCover";

const progressLabel = (e: DashboardEvent) =>
  e.kind === "real" ? `${e.registered} confirmed · ${e.checkedIn} checked in` : `${e.checkedIn} of ${e.registered} attendees checked in`;

export function EventCard({ event, index = 0 }: { event: DashboardEvent; index?: number }) {
  const rate = pct(event.checkedIn, event.registered);
  const slots = event.capacity - event.registered;
  const full = slots <= 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ delay: index * 0.1, type: "spring", stiffness: 200, damping: 24 }}
      whileHover={{ y: -5 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card transition-shadow hover:shadow-[0_24px_50px_-24px_rgb(11_11_110/0.3)]"
    >
      <div className="relative aspect-[8/3.4] overflow-hidden bg-night">
        <EventCover seed={event.seed} src={event.cover} alt={event.title} />
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold shadow-sm backdrop-blur">
          {event.status === "check-in-open" && (
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-emerald-500" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
          )}
          <span className={event.status === "check-in-open" ? "text-emerald-700" : event.status === "draft" ? "text-amber-700" : "text-ink"}>{event.statusLabel}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-0 p-5">
        <div className="flex items-center justify-between gap-3 text-[10.5px] text-muted">
          <span className={cn(event.kind === "demo" && "font-medium uppercase tracking-wide")}>{event.label}</span>
          <span className={cn(event.kind === "demo" ? "rounded-md bg-surface px-2 py-1 font-semibold ring-1 ring-line" : "text-[11.5px]")}>{event.tag}</span>
        </div>
        <h3 className="mt-3 text-[21px] font-bold leading-tight tracking-tight">{event.title}</h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-muted">
          <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" /> {event.date}</span>
          <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {event.location}</span>
        </div>

        <div className="mt-4 flex items-center justify-between text-[11.5px]">
          <span>{progressLabel(event)}</span>
          <span className="font-bold tabular-nums text-navy">
            <Counter value={rate} suffix="%" duration={0.9} />
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={rate} aria-valuemin={0} aria-valuemax={100} aria-label={`${event.title} attendance`}>
          <motion.div className="h-full rounded-full bg-navy" initial={{ width: 0 }} animate={{ width: `${rate}%` }} transition={{ duration: 0.9, ease: "easeOut" }} />
        </div>

        {(event.pending || event.revoked || (event.kind === "demo" && full)) && (
          <motion.div layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 flex flex-wrap gap-2 overflow-hidden">
            {full && event.kind === "demo" && <span className="rounded-md bg-navy/8 px-2 py-1 text-[11px] font-semibold text-navy">All credits allocated</span>}
            {!!event.pending && (
              <span className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700"><ShieldAlert className="size-3" /> {event.pending} pending</span>
            )}
            {!!event.revoked && (
              <span className="flex items-center gap-1 rounded-md bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700"><UserX className="size-3" /> {event.revoked} revoked</span>
            )}
          </motion.div>
        )}

        <div className="mt-5" />
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          {event.qrScheduled ? (
            <span className="flex items-center gap-1.5 text-[11.5px] text-navy"><QrCode className="size-3.5" /> QR code scheduled</span>
          ) : (
            <span className="text-[11.5px] text-muted">{full ? "No slots remaining" : `${slots} slots remaining`}</span>
          )}
          <Link
            href={`${LINKS.events}/${event.id}`}
            className="group/btn flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[12px] font-semibold shadow-sm transition hover:border-navy/30 hover:bg-navy hover:text-white active:scale-[0.97]"
          >
            Open event <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}