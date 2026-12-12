"use client";

import { useDismiss } from "@/hooks/useDismiss";
import { LINKS } from "@/lib/content";
import { NOTIFICATIONS, ORGANIZER } from "@/lib/dashboard";
import { Avatar } from "./Avatar";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useDashboard } from "./DashboardProvider";

function Notifications() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={unread ? "Notifications, unread" : "Notifications"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-9 place-items-center rounded-full text-ink/80 transition hover:bg-surface hover:text-ink"
      >
        <Bell className={cn("size-[18px]", unread && "origin-top animate-[ring_4s_ease-in-out_infinite]")} strokeWidth={1.8} />
        {unread && <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-red ring-2 ring-white" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-40 mt-2 w-[min(320px,calc(100vw-2rem))] origin-top-right rounded-xl border border-line bg-white shadow-float"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-[13px] font-semibold">Notifications</p>
              <button type="button" onClick={() => setUnread(false)} className="flex items-center gap-1 text-[12px] font-medium text-navy hover:underline">
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
            </div>
            <ul>
              {NOTIFICATIONS.map((n) => (
                <li key={n.id} className="flex items-start gap-3 border-b border-line px-4 py-3 last:border-b-0">
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full transition-colors", unread ? "bg-navy" : "bg-line")} />
                  <div>
                    <p className="text-[13px] font-medium leading-snug">{n.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{n.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Topbar() {
  const pathname = usePathname();
  const { setSidebarOpen, profile } = useDashboard();
  const section = pathname.startsWith(LINKS.settings) ? "Settings" : pathname.startsWith(LINKS.events) ? "Events" : "Workspace";

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-line bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-9">
      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open navigation"
        className="grid size-9 place-items-center rounded-lg border border-line text-ink transition hover:bg-surface lg:hidden"
      >
        <Menu className="size-[18px]" />
      </button>
      <span className="hidden size-9 place-items-center rounded-lg border border-line lg:grid">
        <CheckCheck className="size-4 text-navy" strokeWidth={2.5} />
      </span>
      <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-[13px]">
        <span className="font-semibold">Check-in</span>
        <span aria-hidden className="text-line">/</span>
        <span className="text-muted">{section}</span>
      </nav>

      <div className="ml-auto flex items-center gap-1 sm:gap-3">
        <span className="hidden rounded-md bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted ring-1 ring-line sm:inline">{ORGANIZER.role}</span>
        <Notifications />
        <Link href={LINKS.signIn} className="hidden rounded-lg px-2 py-1.5 text-[13px] font-medium transition hover:bg-surface sm:block">
          Sign out
        </Link>
        <Avatar profile={profile} className="size-9 text-[11px]" />
      </div>
    </header>
  );
}