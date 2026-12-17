"use client";

import { StatCard } from "@/components/dashboard/StatCard";
import { formatWhen, type EventRecord } from "@/lib/event-form";
import { pct } from "@/lib/dashboard";
import type { Registration, RegistrationState } from "@/lib/registration";
import { CalendarCheck, Clock, ScanLine, Users } from "lucide-react";
import { FormsConnectCard } from "./FormsConnectCard";
import { DoorLinkCard } from "./DoorLinkCard";
import { ShareCard } from "./ShareCard";

const ACCESS = { open: "Open: anyone with the link can register", approval: "Approval required: you approve each registration", invitation: "Invitation only: guests need your 8-character code" } as const;

export function OverviewTab({ event, registrations, pending, state, onSeeAll }: { event: EventRecord; registrations: Registration[]; pending: number; state: RegistrationState; onSeeAll: () => void }) {
  const d = event.draft;
  const capacity = Number(d.capacity) || 0;
  const left = Math.max(0, capacity - event.registered);
  const rows: [string, string][] = [
    ["Check-in", formatWhen(d.checkinOpens, d.timezone) || "Not set"],
    ["Where", [d.venue, d.address].filter(Boolean).join(" · ") || "Not set"],
    ["Registration", `${d.regOpens ? formatWhen(d.regOpens, d.timezone) : "Opens when published"}${d.regCloses ? ` to ${formatWhen(d.regCloses, d.timezone)}` : ""}`],
    ["Access", ACCESS[d.access]],
    ["Form", `3 default fields + ${d.customFields.length} custom`],
    ["Duplicates", "One registration per email"],
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard index={0} label="Registered" value={event.registered} hint={`of ${capacity} spots`} icon={Users} tone="blue" />
        <StatCard index={1} label="Spots left" value={left} hint={state === "full" ? "Event is full" : "Remaining capacity"} icon={CalendarCheck} tone="green" />
        <StatCard index={2} label="Awaiting approval" value={pending} hint={d.access === "approval" ? "Review in Access" : "Not required"} icon={Clock} tone="amber" />
        <StatCard index={3} label="Checked in" value={event.checkedIn} hint={`${pct(event.checkedIn, event.registered)}% of registered`} icon={ScanLine} tone="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-line bg-white p-5 shadow-card">
          <h2 className="text-[15px] font-semibold">Event details</h2>
          {d.description && <p className="mt-3 whitespace-pre-line text-[13.5px] leading-relaxed text-ink/80">{d.description}</p>}
          <dl className="mt-4 divide-y divide-line text-[13px]">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[130px_1fr]"><dt className="text-muted">{k}</dt><dd className="[overflow-wrap:anywhere]">{v}</dd></div>
            ))}
          </dl>
        </section>

        <div className="space-y-6">
          <ShareCard eventId={event.id} live={event.status === "published"} />
          <DoorLinkCard eventId={event.id} live={event.status === "published"} />
          <FormsConnectCard eventId={event.id} live={event.status === "published"} />
          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Latest registrations</h2>
              {registrations.length > 0 && <button type="button" onClick={onSeeAll} className="text-[12.5px] font-semibold text-navy hover:underline">See all</button>}
            </div>
            {registrations.length === 0 ? (
              <p className="mt-4 text-[13px] text-muted">No one has registered yet. Share your link to get started.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {registrations.slice(0, 5).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                    <span className="min-w-0"><span className="block truncate font-medium">{r.name}</span><span className="block truncate text-[12px] text-muted">{r.email}</span></span>
                    {r.status === "pending" && <span className="shrink-0 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Pending</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}