"use client";

import { Logo } from "@/components/ui/Logo";
import { useDismiss } from "@/hooks/useDismiss";
import { LINKS } from "@/lib/content";
import { ORGANIZER } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleHelp, LayoutGrid, CalendarDays, CreditCard, LogOut, SlidersHorizontal, ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useDashboard } from "./DashboardProvider";

const NAV = [
  { label: "Overview", href: LINKS.dashboard, icon: LayoutGrid, exact: true },
  { label: "Events", href: LINKS.events, icon: CalendarDays, exact: false },
  { label: "Billing", href: LINKS.billing, icon: CreditCard, exact: false },
  { label: "Settings", href: LINKS.settings, icon: SlidersHorizontal, exact: false },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col px-4 py-4">
      <div className="flex items-start justify-between px-1">
        <Link href={LINKS.dashboard} onClick={onNavigate} aria-label="EventFlow Check-in home">
          <Logo />
        </Link>
      </div>

      <p className="mt-9 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Workspace</p>
      <nav aria-label="Workspace" className="mt-3 flex flex-col gap-1">
        {NAV.map(({ label, href, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                active ? "text-navy" : "text-ink/80 hover:bg-surface hover:text-ink",
              )}
            >
              {active && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-navy/[0.07]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <Icon className="relative size-[18px] transition-transform duration-300 group-hover:scale-110" strokeWidth={1.8} />
              <span className="relative">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <div className="border-t border-line pt-4">
          <a
            href={LINKS.help}
            target="_blank"
            rel="noreferrer"
            className="group flex h-10 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-[13px] text-ink/80 transition hover:bg-surface hover:text-ink"
          >
            <CircleHelp className="size-[18px]" strokeWidth={1.8} />
            Help &amp; support
            <ArrowUpRight className="ml-auto size-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
        <WorkspaceSwitcher />
      </div>
    </div>
  );
}

function WorkspaceSwitcher() {
  const { signOut } = useDashboard();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative mt-3 border-t border-line pt-3">
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-x-0 bottom-full z-10 mb-2 origin-bottom rounded-xl border border-line bg-white p-1.5 shadow-float"
          >
            <div role="menuitemradio" aria-checked className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-[13px] font-medium">
              <span className="truncate">{ORGANIZER.workspace}</span>
              <Check className="ml-auto size-4 text-navy" />
            </div>
            <button type="button" role="menuitem" onClick={signOut} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink/80 transition hover:bg-surface hover:text-ink">
              <LogOut className="size-4" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-surface"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-[10px] font-bold text-navy ring-1 ring-line">EF</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold leading-tight">{ORGANIZER.workspace}</span>
          <span className="block whitespace-nowrap text-[10.5px] text-muted">{ORGANIZER.role}</span>
        </span>
        <ChevronDown className={cn("size-4 text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useDashboard();
  const close = () => setSidebarOpen(false);

  return (
    <>
      {/* Desktop: pinned rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[212px] border-r border-line bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile: slide-in drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-ink/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
            <motion.aside
              role="dialog"
              aria-label="Navigation"
              className="absolute inset-y-0 left-0 w-[260px] bg-white shadow-float"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
            >
              <button type="button" onClick={close} aria-label="Close navigation" className="absolute right-3 top-4 grid size-8 place-items-center rounded-md text-muted hover:bg-surface">
                <X className="size-4" />
              </button>
              <SidebarContent onNavigate={close} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}