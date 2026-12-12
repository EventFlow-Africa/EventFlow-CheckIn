"use client";

import { LINKS } from "@/lib/content";
import { Link2, Plus } from "lucide-react";
import Link from "next/link";
import { useDashboard } from "./DashboardProvider";

/** "Connect an Event" + "Create an Event" pair used in several page headers. */
export function HeaderActions() {
  const { openConnect } = useDashboard();
  return (
    <>
      <button
        type="button"
        onClick={openConnect}
        className="group flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card active:scale-[0.98]"
      >
        <Link2 className="size-4 transition-transform group-hover:rotate-12" /> Connect an Event
      </button>
      <Link
        href={LINKS.newEvent}
        className="group flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.98]"
      >
        <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" /> Create an Event
      </Link>
    </>
  );
}