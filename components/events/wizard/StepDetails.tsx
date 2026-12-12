"use client";

import { EVENT_TYPES, TIMEZONES, type EventDraft, type Errors } from "@/lib/event-form";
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
      <Field label="Cover image URL" optional error={errors.coverUrl} hint="Paste a link to an image. A cover appears on your event card." className="sm:col-span-2">
        {(a) => <TextInput {...a} name="coverUrl" type="url" inputMode="url" placeholder="https://" value={draft.coverUrl} onChange={(e) => set("coverUrl", e.target.value)} />}
      </Field>
      <Field label="Event start" error={errors.start}>
        {(a) => <TextInput {...a} name="start" type="datetime-local" value={draft.start} onChange={(e) => set("start", e.target.value)} />}
      </Field>
      <Field label="Event end" error={errors.end}>
        {(a) => <TextInput {...a} name="end" type="datetime-local" min={draft.start || undefined} value={draft.end} onChange={(e) => set("end", e.target.value)} />}
      </Field>
      <Field label="Timezone">
        {(a) => (
          <Select {...a} value={draft.timezone} onChange={(e) => set("timezone", e.target.value)}>
            {TIMEZONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Event type">
        {(a) => (
          <Select {...a} value={draft.type} onChange={(e) => set("type", e.target.value as EventDraft["type"])}>
            {EVENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        )}
      </Field>
      <Field label={draft.type === "virtual" ? "Online location" : "Venue / online location"}>
        {(a) => <TextInput {...a} name="venue" placeholder={draft.type === "virtual" ? "e.g. Google Meet" : "e.g. Eko Convention Centre"} value={draft.venue} onChange={(e) => set("venue", e.target.value)} />}
      </Field>
      <Field label="Address" optional>
        {(a) => <TextInput {...a} name="address" disabled={draft.type === "virtual"} value={draft.address} onChange={(e) => set("address", e.target.value)} />}
      </Field>
    </div>
  );
}