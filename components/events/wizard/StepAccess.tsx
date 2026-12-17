"use client";

import { ACCESS_MODES, newInviteCode, normalizeInvite } from "@/lib/event-form";
import { RefreshCw } from "lucide-react";
import { Field, TextArea, TextInput } from "../fields";
import type { StepProps } from "./StepDetails";

const HINTS = {
  open: "Anyone with your registration link can register.",
  approval: "You approve each registration before a QR code is issued.",
  invitation: "Guests must enter the 8-character code you set before they can register.",
} as const;

export function StepAccess({ draft, set, errors }: StepProps) {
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

      <Field label="Message after check-in" error={errors.checkinMessage} hint="Emailed to each guest when you check them in. Use {event} and {name}. It carries no code or location.">
        {(a) => <TextArea {...a} name="checkinMessage" value={draft.checkinMessage} onChange={(e) => set("checkinMessage", e.target.value)} />}
      </Field>
    </div>
  );
}