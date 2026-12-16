"use client";

import { TIMEZONES, type EventDraft, type Errors } from "@/lib/event-form";
import { CoverUpload } from "../CoverUpload";
import { Field, Select, TextArea, TextInput } from "../fields";

export type StepProps = { draft: EventDraft; set: <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => void; errors: Errors };

export function StepDetails({ draft, set, errors }: StepProps) {
  return (
    <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2">
      <Field label="Event name" error={errors.name} className="sm:col-span-2">
        {(a) => <TextInput {...a} name="name" value={draft.name} onChange={(e) => set("name", e.target.value)} autoComplete="off" />}
      </Field>
      <Field label="Description" optional className="sm:col-span-2">
        {(a) => <TextArea {...a} name="description" value={draft.description} onChange={(e) => set("description", e.target.value)} />}
      </Field>
      <div className="sm:col-span-2"><CoverUpload value={draft.coverUrl} onChange={(url) => set("coverUrl", url)} error={errors.coverUrl} /></div>
      <Field label="Check-in date and time" error={errors.checkinOpens} hint="When guests start arriving. The 1-hour reminder email is timed from this.">
        {(a) => <TextInput {...a} name="checkinOpens" type="datetime-local" value={draft.checkinOpens} onChange={(e) => set("checkinOpens", e.target.value)} />}
      </Field>
      <Field label="Timezone">
        {(a) => (
          <Select {...a} value={draft.timezone} onChange={(e) => set("timezone", e.target.value)}>
            {TIMEZONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Venue" error={errors.venue}>
        {(a) => <TextInput {...a} name="venue" placeholder="e.g. Eko Convention Centre" value={draft.venue} onChange={(e) => set("venue", e.target.value)} />}
      </Field>
      <Field label="Address" hint="Guests get a Google Maps link built from the venue and address.">
        {(a) => <TextInput {...a} name="address" value={draft.address} onChange={(e) => set("address", e.target.value)} />}
      </Field>
    </div>
  );
}