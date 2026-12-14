"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";
import { buildDemoEvents } from "@/lib/dashboard";
import { useWorkspaceEvents } from "@/lib/events-store";

export function EventWorkspacePlaceholder({ id }: { id: string }) {
  const { events, loading } = useWorkspaceEvents();
  const event = events.find((e) => e.id === id) ?? buildDemoEvents("active").find((e) => e.id === id);
  const title = event?.title ?? (loading ? "Loading event…" : "Event workspace");

  return <ComingSoon title={title} note={event ? `${event.statusLabel} · ${event.date}. Registrations, access and check-in for this event will live here.` : "Registrations, access and check-in will live here."} />;
}