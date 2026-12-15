"use client";

import { EventCover } from "@/components/dashboard/EventCover";
import { RegistrationForm } from "@/components/events/RegistrationForm";
import { cldUrl } from "@/lib/cloudinary";
import { Logo } from "@/components/ui/Logo";
import { EVENT_TYPES, formatWhen, type EventRecord } from "@/lib/event-form";
import { getPublicEvent, registerAttendee } from "@/lib/events-db";
import { registrationState, type RegistrationState } from "@/lib/registration";
import { motion } from "framer-motion";
import { CalendarDays, CircleSlash, Clock, Loader2, MapPin, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const CLOSED_COPY: Record<Exclude<RegistrationState, "open">, { title: string; body: string }> = {
  unpublished: { title: "Not open yet", body: "The organizer hasn't published this event." },
  "invite-only": { title: "Invitation only", body: "Registration for this event is by invitation. Check your email for your invite." },
  paused: { title: "Registration paused", body: "The organizer has paused registration. Check back soon." },
  "not-yet": { title: "Registration hasn't opened", body: "Registration opens soon. Check back later." },
  closed: { title: "Registration closed", body: "This event is no longer taking registrations." },
  full: { title: "This event is full", body: "All spots have been taken." },
};

type Load = { status: "loading" } | { status: "missing" } | { status: "error" } | { status: "ready"; event: EventRecord };

export function PublicEventView({ id }: { id: string }) {
  const [load, setLoad] = useState<Load>({ status: "loading" });

  const fetchEvent = useCallback(() => {
    setLoad({ status: "loading" });
    getPublicEvent(id).then(
      (event) => setLoad(event ? { status: "ready", event } : { status: "missing" }),
      () => setLoad({ status: "error" }),
    );
  }, [id]);

  useEffect(() => {
    const t = setTimeout(fetchEvent, 0);
    return () => clearTimeout(t);
  }, [fetchEvent]);

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center px-4 sm:px-6"><Logo size="sm" /></div>
      </header>

      <main className="mx-auto max-w-[1080px] px-4 pb-16 pt-6 sm:px-6">
        {load.status === "loading" && (
          <div role="status" aria-label="Loading event" className="grid place-items-center py-32 text-muted"><Loader2 className="size-6 animate-spin" /></div>
        )}
        {load.status === "missing" && (
          <Message title="We can't find this event" body="The link may be wrong, or the organizer hasn't published the event yet." />
        )}
        {load.status === "error" && (
          <Message title="Couldn't load the event" body="Check your connection and try again." action={{ label: "Try again", onClick: fetchEvent }} />
        )}
        {load.status === "ready" && <EventPage event={load.event} />}
      </main>

      <footer className="border-t border-line py-6 text-center text-[12px] text-muted">Registration powered by EventFlow Check-in</footer>
    </div>
  );
}

function Message({ title, body, action }: { title: string; body: string; action?: { label: string; onClick: () => void } }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-sm py-24 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-navy/8 text-navy"><CircleSlash className="size-5" /></span>
      <h1 className="display mt-6 text-[1.5rem]">{title}</h1>
      <p className="mt-3 text-[13.5px] text-muted">{body}</p>
      {action && <button type="button" onClick={action.onClick} className="mt-5 h-10 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white">{action.label}</button>}
    </motion.div>
  );
}

function EventPage({ event }: { event: EventRecord }) {
  const d = event.draft;
  const state = registrationState({ ...d, status: event.status, registered: event.registered });
  const spots = Math.max(0, (Number(d.capacity) || 0) - event.registered);
  const place = [d.venue, d.address].filter(Boolean).join(", ") || "Venue to be announced";
  const typeLabel = EVENT_TYPES.find((t) => t.value === d.type)?.label;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>
      {d.coverUrl ? (
        // The organizer's photo at its own proportions: full width, height follows the image, nothing is cropped.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cldUrl(d.coverUrl, "c_limit,w_1600,f_auto,q_auto")} alt="" className="block h-auto w-full rounded-2xl" />
      ) : (
        <div className="relative aspect-[16/6] overflow-hidden rounded-2xl bg-night">
          <EventCover seed={[...d.name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)} alt="" />
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <section>
          {typeLabel && <span className="rounded-md bg-navy/8 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-navy">{typeLabel}</span>}
          <h1 className="display mt-4 text-[1.9rem] sm:text-[2.4rem]">{d.name || "Untitled event"}</h1>
          <ul className="mt-5 space-y-3 text-[14px]">
            <li className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-4 shrink-0 text-navy" /><span>{formatWhen(d.start, d.timezone) || "Date to be announced"}{d.end && <span className="text-muted"> to {formatWhen(d.end, d.timezone)}</span>}</span></li>
            <li className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-navy" /><span>{place}</span></li>
            {state === "open" && <li className="flex items-start gap-3"><Users className="mt-0.5 size-4 shrink-0 text-navy" /><span>{spots} {spots === 1 ? "spot" : "spots"} left</span></li>}
          </ul>
          {d.description && (
            <div className="mt-8 border-t border-line pt-6">
              <h2 className="text-[15px] font-semibold">About this event</h2>
              <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-ink/80">{d.description}</p>
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h2 className="text-[1.1rem] font-bold">Register</h2>
            {state === "open" ? (
              <div className="mt-5">
                <RegistrationForm
                  fields={d.customFields}
                  successMessage={d.successMessage}
                  needsApproval={d.access === "approval"}
                  onSubmit={async (input) => {
                    // No refetch afterwards: the success message must stay on screen even if that was the last spot.
                    return registerAttendee(event, input, d.access === "approval" ? "pending" : "approved");
                  }}
                />
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-surface p-5 text-center">
                <Clock className="mx-auto size-6 text-muted" />
                <p className="mt-3 text-sm font-semibold">{CLOSED_COPY[state].title}</p>
                <p className="mt-1.5 text-[13px] text-muted">{CLOSED_COPY[state].body}</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </motion.div>
  );
}