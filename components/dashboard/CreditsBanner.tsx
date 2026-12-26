"use client";

import { LINKS } from "@/lib/content";
import { useCredits } from "@/hooks/useCredits";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";

/** Warns the organizer before credits run out, and tells them plainly when they have. Hidden while plenty are left. */
export function CreditsBanner({ className }: { className?: string }) {
  const { available, loaded } = useCredits();
  if (!loaded || available > 5) return null;
  const out = available <= 0;
  return (
    <div role={out ? "alert" : "status"} className={cn("flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-[13px] ring-1", out ? "bg-red-50 text-red-800 ring-red-200" : "bg-amber-50 text-amber-800 ring-amber-200", className)}>
      <p className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
        {out ? "You're out of credits. New guests can't register and you can't approve pending guests until you buy more." : `Only ${available} credit${available === 1 ? "" : "s"} left. Each registered guest uses one.`}
      </p>
      <Link href={LINKS.billing} className={cn("rounded-lg px-3 py-1.5 text-[12.5px] font-semibold text-white transition active:scale-[0.97]", out ? "bg-red-600 hover:bg-red-700" : "bg-amber-600 hover:bg-amber-700")}>Buy credits</Link>
    </div>
  );
}