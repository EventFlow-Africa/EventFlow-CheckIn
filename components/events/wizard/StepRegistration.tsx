"use client";

import { CREDITS } from "@/lib/dashboard";
import { Check, Field, TextInput } from "../fields";
import type { StepProps } from "./StepDetails";

export function StepRegistration({ draft, set, errors }: StepProps) {
  const cap = Number(draft.capacity);
  const valid = Number.isInteger(cap) && cap > 0;
  const pct = valid ? Math.min(100, (cap / CREDITS.available) * 100) : 0;

  return (
    <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2">
      <Field label="Registration opens" optional>
        {(a) => <TextInput {...a} name="regOpens" type="datetime-local" value={draft.regOpens} onChange={(e) => set("regOpens", e.target.value)} />}
      </Field>
      <Field label="Registration closes" optional error={errors.regCloses}>
        {(a) => <TextInput {...a} name="regCloses" type="datetime-local" min={draft.regOpens || undefined} value={draft.regCloses} onChange={(e) => set("regCloses", e.target.value)} />}
      </Field>

      <Field label="Maximum attendee capacity" error={errors.capacity}>
        {(a) => <TextInput {...a} name="capacity" type="number" inputMode="numeric" min={1} value={draft.capacity} onChange={(e) => set("capacity", e.target.value)} />}
      </Field>
      <div className="sm:pt-9">
        <p className="text-[13.5px] text-muted">{CREDITS.available} attendee credits available in your workspace</p>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className={`h-full rounded-full transition-all duration-500 ${valid && cap <= CREDITS.available ? "bg-navy" : "bg-red-400"}`} style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2">
        <Check label="Pause registration" checked={draft.paused} onChange={(v) => set("paused", v)} hint={draft.paused ? "New registrations are blocked until you turn this off." : undefined} />
        <Check label="Allow more than one registration for the same attendee" checked={draft.allowDuplicates} onChange={(v) => set("allowDuplicates", v)} />
      </div>
    </div>
  );
}