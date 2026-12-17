"use client";

import { useDismiss } from "@/hooks/useDismiss";
import { LINKS } from "@/lib/content";
import { ORGANIZER } from "@/lib/dashboard";
import { dbErrorMessage, deleteNotifications, markNotificationsRead, type AppNotification } from "@/lib/events-db";
import { useNotifications } from "@/lib/events-store";
import { Avatar } from "./Avatar";
import { cn, timeAgo } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useDashboard } from "./DashboardProvider";

function Notifications() {
  const router = useRouter();
  const { notify } = useDashboard();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  const { items, unread, loading, error } = useNotifications((fresh) => notify(fresh.length === 1 ? fresh[0].text : `${fresh.length} new notifications`));

  const readAll = () => markNotificationsRead(items.filter((n) => !n.read).map((n) => n.id)).catch((e) => notify(dbErrorMessage(e)));
  const clear = () => deleteNotifications(items.filter((n) => n.read).map((n) => n.id)).catch((e) => notify(dbErrorMessage(e)));
  const openOne = (n: AppNotification) => {
    setOpen(false);
    if (!n.read) void markNotificationsRead([n.id]).catch(() => undefined);
    router.push(`${LINKS.events}/${n.eventId}`);
  };
  const hasRead = items.some((n) => n.read);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-9 place-items-center rounded-full text-ink/80 transition hover:bg-surface hover:text-ink"
      >
        <Bell className={cn("size-[18px]", unread > 0 && "origin-top animate-[ring_4s_ease-in-out_infinite]")} strokeWidth={1.8} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-[17px] place-items-center rounded-full bg-brand-red px-1 text-[10px] font-bold leading-[17px] text-white ring-2 ring-white tabular-nums">{unread > 9 ? "9+" : unread}</span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-40 mt-2 w-[min(360px,calc(100vw-2rem))] origin-top-right rounded-xl border border-line bg-white shadow-float"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-[13px] font-semibold">Notifications</p>
              <div className="flex items-center gap-3">
                {hasRead && <button type="button" onClick={clear} className="text-[12px] font-medium text-muted hover:text-ink hover:underline">Clear read</button>}
                <button type="button" onClick={readAll} disabled={unread === 0} className="flex items-center gap-1 text-[12px] font-medium text-navy hover:underline disabled:opacity-40 disabled:no-underline">
                  <CheckCheck className="size-3.5" /> Mark all read
                </button>
              </div>
            </div>
            <div className="max-h-[min(420px,70vh)] overflow-y-auto">
              {error ? (
                <p role="alert" className="px-4 py-6 text-center text-[12.5px] text-red-600">{error}</p>
              ) : loading ? (
                <div role="status" aria-label="Loading notifications" className="space-y-3 p-4">{[0, 1, 2].map((i) => <div key={i} className="h-9 animate-pulse rounded bg-line/70" />)}</div>
              ) : items.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <Bell className="mx-auto size-6 text-muted/60" strokeWidth={1.6} />
                  <p className="mt-3 text-[13px] font-semibold">No notifications yet</p>
                  <p className="mt-1 text-[12px] text-muted">New registrations and full events show up here.</p>
                </div>
              ) : (
                <ul>
                  {items.slice(0, 30).map((n) => (
                    <li key={n.id} className="border-b border-line last:border-b-0">
                      <button type="button" onClick={() => openOne(n)} className={cn("flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-surface", !n.read && "bg-navy/[0.03]")}>
                        <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-line" : "bg-navy")} />
                        <span className="min-w-0 flex-1">
                          <span className={cn("block text-[13px] leading-snug [overflow-wrap:anywhere]", n.read ? "font-normal" : "font-semibold")}>{n.text}</span>
                          <span className="mt-0.5 flex items-center gap-2 text-[11px] text-muted">
                            {timeAgo(n.createdAt)}
                            {n.needsApproval && <span className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-700">Needs approval</span>}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Topbar() {
  const pathname = usePathname();
  const { setSidebarOpen, profile, signOut } = useDashboard();
  const section = pathname.startsWith(LINKS.billing) ? "Billing" : pathname.startsWith(LINKS.settings) ? "Settings" : pathname.startsWith(LINKS.events) ? "Events" : "Workspace";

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
        <button type="button" onClick={signOut} className="hidden rounded-lg px-2 py-1.5 text-[13px] font-medium transition hover:bg-surface sm:block">
          Sign out
        </button>
        <Avatar profile={profile} className="size-9 text-[11px]" />
      </div>
    </header>
  );
}