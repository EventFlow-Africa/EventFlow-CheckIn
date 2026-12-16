"use client";

import { ACCESS_MODES } from "@/lib/event-form";
import { Check } from "../fields";
import type { StepProps } from "./StepDetails";

const HINTS = {
  open: "Anyone with your registration link can register.",
  approval: "You approve each registration before a QR code is issued.",
  invitation: "Only people you invite can register.",
} as const;

export function StepAccess({ draft, set }: StepProps) {
  return (
    <div className="space-y-6">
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

      <Check label="Private event" checked={draft.isPrivate} onChange={(v) => set("isPrivate", v)} hint={draft.isPrivate ? "Hidden from public listings. Only people with the link can find it." : undefined} />
    </div>
  );
}