"use client";

import { ACCESS_MODES, EVENT_TYPES, formatWhen } from "@/lib/event-form";
import { motion } from "framer-motion";
import { Pencil } from "lucide-react";
import type { StepProps } from "./StepDetails";

export function StepReview({ draft, onEdit }: Pick<StepProps, "draft"> & { onEdit: (step: number) => void }) {
  const type = EVENT_TYPES.find((t) => t.value === draft.type)?.label ?? "";
  const access = ACCESS_MODES.find((m) => m.value === draft.access)?.label.toLowerCase() ?? "";
  const rows: { label: string; value: string; step: number; muted?: boolean }[] = [
    { label: "Event", value: draft.name.trim() || "Untitled event", step: 0, muted: !draft.name.trim() },
    { label: "Date", value: formatWhen(draft.start, draft.timezone) || "Not set", step: 0, muted: !draft.start },
    { label: "Venue", value: draft.venue.trim() || "Not specified", step: 0, muted: !draft.venue.trim() },
    { label: "Type", value: type, step: 0 },
    { label: "Visibility", value: draft.isPrivate ? "private" : "public", step: 3 },
    { label: "Registration", value: `${access}${draft.paused ? " (paused)" : ""}`, step: 3 },
    { label: "Capacity", value: `${draft.capacity} attendees`, step: 1 },
    { label: "Form", value: `3 default fields + ${draft.customFields.length} custom field${draft.customFields.length === 1 ? "" : "s"}`, step: 2 },
    ...(draft.checkinOpens ? [{ label: "Check-in opens", value: formatWhen(draft.checkinOpens, draft.timezone), step: 3 }] : []),
    { label: "QR activation", value: `${draft.qrHours} hours before the event`, step: 3 },
  ];

  return (
    <dl>
      {rows.map((r, i) => (
        <motion.div key={r.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="group flex items-center justify-between gap-6 border-b border-line py-[18px] last:border-b-0">
          <dt className="text-[14px] text-muted">{r.label}</dt>
          <dd className="flex items-center gap-3 text-right text-[14px] font-semibold">
            <span className={r.muted ? "text-muted" : undefined}>{r.value}</span>
            <button type="button" onClick={() => onEdit(r.step)} aria-label={`Edit ${r.label}`} className="grid size-7 place-items-center rounded-md text-muted opacity-0 transition hover:bg-white hover:text-navy focus-visible:opacity-100 group-hover:opacity-100">
              <Pencil className="size-3.5" />
            </button>
          </dd>
        </motion.div>
      ))}
    </dl>
  );
}