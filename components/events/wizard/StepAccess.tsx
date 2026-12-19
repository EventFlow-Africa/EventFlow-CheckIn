"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { ACCESS_MODES, newInviteCode, normalizeInvite, SENDER_NAME_MAX, SUBJECT_MAX } from "@/lib/event-form";
import { RefreshCw } from "lucide-react";
import { Field, TextArea, TextInput } from "../fields";
import type { StepProps } from "./StepDetails";

const HINTS = {
  open: "Anyone with your registration link can register.",
  approval: "You approve each registration before a QR code is issued.",
  invitation: "Guests must enter the 8-character code you set before they can register.",
} as const;

export function StepAccess({ draft, set, errors }: StepProps) {
  const { user } = useAuth();
  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="text-[13px] font-semibold">Registration access</legend>
        <div className="mt-3 space-y-3">
          {ACCESS_MODES.map((m) => (
            <label key={m.value} className="group flex cursor-pointer items-center gap-3 text-sm">
              <input type="radio" name="access" value={m.value} checked={draft.access === m.value} onChange={() => set("access", m.value)} className="size-4 cursor-pointer accent-navy" />
              <span className="transition-colors group-hover:text-navy">{m.label}</span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-[12.5px] text-muted">{HINTS[draft.access]}</p>
      </fieldset>

      {draft.access === "invitation" && (
        <Field label="Invitation code" error={errors.inviteCode} hint="Exactly 8 letters or digits. Share it only with the people you invite.">
          {(a) => (
            <div className="flex gap-2">
              <TextInput {...a} name="inviteCode" autoComplete="off" spellCheck={false} maxLength={8} className="font-mono uppercase tracking-[0.2em]" value={draft.inviteCode} onChange={(e) => set("inviteCode", normalizeInvite(e.target.value))} />
              <button type="button" onClick={() => set("inviteCode", newInviteCode())} className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold shadow-sm transition hover:bg-surface active:scale-[0.97]">
                <RefreshCw className="size-3.5" /> Generate
              </button>
            </div>
          )}
        </Field>
      )}

      <section className="space-y-5 rounded-xl border border-line bg-surface/60 p-4 sm:p-5">
        <div>
          <h3 className="text-[13px] font-semibold">Email after check-in</h3>
          <p className="mt-1 text-[12.5px] text-muted">Sent to each guest when you check them in. It carries no code or location.</p>
        </div>

        <Field label="Sender name" optional error={errors.senderName} hint="Who the email appears to be from. Leave empty to use your event name.">
          {(a) => <TextInput {...a} name="senderName" autoComplete="off" maxLength={SENDER_NAME_MAX} placeholder={draft.name.trim() || "Your event name"} value={draft.senderName} onChange={(e) => set("senderName", e.target.value)} />}
        </Field>

        <Field label="Subject" error={errors.checkinSubject} hint="Use {event} and {name} to fill in the event and the guest's first name.">
          {(a) => <TextInput {...a} name="checkinSubject" autoComplete="off" maxLength={SUBJECT_MAX} value={draft.checkinSubject} onChange={(e) => set("checkinSubject", e.target.value)} />}
        </Field>

        <Field label="Message" error={errors.checkinMessage} hint="Use {event} and {name}.">
          {(a) => <TextArea {...a} name="checkinMessage" value={draft.checkinMessage} onChange={(e) => set("checkinMessage", e.target.value)} />}
        </Field>

        <p className="text-[12.5px] text-muted">
          <span className="font-semibold text-ink">Replies go to</span> {user?.email ?? "your account email"}. Guests who reply to any of this event&apos;s emails reach you directly.
        </p>
      </section>
    </div>
  );
}
