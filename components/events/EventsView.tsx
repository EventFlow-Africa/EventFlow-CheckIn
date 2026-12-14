"use client";

import { EventCard } from "@/components/dashboard/EventCard";
import { EventSkeleton } from "@/components/dashboard/EventSkeleton";
import { LoadError } from "@/components/dashboard/LoadError";
import { HeaderActions } from "@/components/dashboard/HeaderActions";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { LINKS } from "@/lib/content";
import { useWorkspaceEvents } from "@/lib/events-store";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Search, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function EventsView() {
  const { events, loading, error } = useWorkspaceEvents();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? events.filter((e) => [e.title, e.location, e.label, e.statusLabel].some((v) => v.toLowerCase().includes(q))) : events;

  return (
    <div className="mx-auto max-w-[1100px] px-4 pb-12 pt-8 sm:px-6 lg:px-9">
      <PageHeader title="Events" subtitle="Your events. Your attendees. One workspace." actions={<HeaderActions />} />

      <div className="relative mt-8 max-w-[440px]">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events"
          aria-label="Search events"
          className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-10 text-sm outline-none transition placeholder:text-muted focus:border-navy focus:ring-4 focus:ring-navy/10 [&::-webkit-search-cancel-button]:hidden"
        />
        <AnimatePresence>
          {query && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
            >
              <X className="size-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <p className="sr-only" aria-live="polite">{shown.length} events</p>

      {error && <LoadError message={error} />}

      {loading && (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading events">
          {[0, 1, 2].map((i) => <EventSkeleton key={i} />)}
        </div>
      )}

      <motion.div layout className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((e, i) => (
            <motion.div key={e.id} layout exit={{ opacity: 0, scale: 0.94 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
              <EventCard event={e} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {!loading && !error && shown.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-10 rounded-xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-navy/8 text-navy"><CalendarPlus className="size-5" /></span>
          <p className="mt-4 text-sm font-semibold">{q ? `No events match "${query.trim()}"` : "No events yet"}</p>
          <p className="mt-1 text-[13px] text-muted">{q ? "Try a different name or location." : "Create your first event to start collecting registrations."}</p>
          {!q && <Link href={LINKS.newEvent} className="mt-5 inline-flex h-10 items-center rounded-lg bg-navy px-4 text-[13px] font-semibold text-white">Create an Event</Link>}
        </motion.div>
      )}
    </div>
  );
}