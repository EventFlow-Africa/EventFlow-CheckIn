"use client";

import { LINKS } from "@/lib/content";
import { useWorkspaceEvents } from "@/lib/events-store";
import { buildDemoEvents, overviewStats } from "@/lib/dashboard";
import { motion } from "framer-motion";
import { ArrowRight, Link2, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { CreditsPanel } from "./CreditsPanel";
import { useDashboard } from "./DashboardProvider";
import { DemoWorkspace } from "./DemoWorkspace";
import { EventCard } from "./EventCard";
import { EventSkeleton } from "./EventSkeleton";
import { LoadError } from "./LoadError";
import { StatsGrid } from "./StatsGrid";

export function OverviewView() {
  const { openConnect, scenario, setScenario } = useDashboard();
  const { events, loading, error } = useWorkspaceEvents();
  const stats = useMemo(() => overviewStats(events), [events]);
  const demoEvents = useMemo(() => buildDemoEvents(scenario), [scenario]);

  return (
    <div className="mx-auto max-w-[1100px] px-4 pb-10 pt-8 sm:px-6 lg:px-9">
      <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Your Check-in workspace</p>
          <h1 className="display mt-2 text-[1.65rem] sm:text-[1.85rem]">Every arrival, accounted for.</h1>
          <p className="mt-3 text-[13px] text-muted">Your registrations and attendance, in one place.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={openConnect}
            className="group flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card active:scale-[0.98]"
          >
            <Link2 className="size-4 transition-transform group-hover:rotate-12" /> Connect an Event
          </button>
          <Link
            href={LINKS.newEvent}
            className="group flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.98]"
          >
            <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" /> Create an Event
          </Link>
        </div>
      </motion.header>

      <div className="mt-8 space-y-6">
        <StatsGrid {...stats} />
        <CreditsPanel />
      </div>

      <section aria-labelledby="events-title" className="mt-10">
        <div className="flex items-center justify-between">
          <h2 id="events-title" className="text-[17px] font-bold tracking-tight">Your events</h2>
          <Link href={LINKS.events} className="group flex items-center gap-1.5 text-[12px] font-semibold hover:text-navy">
            All events <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {error && <LoadError message={error} />}
        {loading && (
          <div className="mt-5 grid gap-5 md:grid-cols-2" role="status" aria-label="Loading events">
            <EventSkeleton />
          </div>
        )}
        {!loading && !error && events.length === 0 && (
          <div className="mt-5 rounded-xl border border-dashed border-line bg-white px-6 py-10 text-center">
            <p className="text-sm font-semibold">No events yet</p>
            <p className="mt-1 text-[13px] text-muted">Create your first event to start collecting registrations.</p>
            <Link href={LINKS.newEvent} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white transition hover:bg-navy-deep">
              <Plus className="size-4" /> Create an Event
            </Link>
          </div>
        )}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {events.slice(0, 4).map((e, i) => (
            <EventCard key={e.id} event={e} index={i} />
          ))}
        </div>
      </section>

      <DemoWorkspace scenario={scenario} onScenario={setScenario} onReset={() => setScenario("active")} events={demoEvents} />

      <footer className="mt-12 flex flex-wrap justify-between gap-2 text-[11px] text-muted">
        <span>Every registration accounted for. Every attendee recognized.</span>
        <span>Powered by EventFlow</span>
      </footer>
    </div>
  );
}