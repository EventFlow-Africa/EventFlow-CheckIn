"use client";

import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { LINKS, NAV_LINKS, SITE_NAV } from "@/lib/content";
import { cn } from "@/lib/utils";
import { AnimatePresence, LayoutGroup, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type NavbarProps = {
  /** "landing" scroll-spies sections on the home page; "site" is for standalone pages like /pricing. */
  variant?: "landing" | "site";
};

export function Navbar({ variant = "landing" }: NavbarProps) {
  const site = variant === "site";
  const pathname = usePathname();
  const links = site ? SITE_NAV : NAV_LINKS;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (site) return;
    const ids = NAV_LINKS.map((l) => l.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [site]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open ? "border-b border-line bg-white/80 shadow-[0_8px_30px_-20px_rgb(10_6_32/0.3)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <Link href={site ? "/" : "#top"} aria-label="EventFlow Check-in home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <LayoutGroup id="nav">
            {links.map((l) => {
              const isActive = site ? l.href === pathname : active === l.id;
              return (
              <Link
                key={l.id}
                href={l.href}
                className={cn("relative rounded-full px-4 py-2 text-sm font-medium transition-colors", isActive ? "text-navy" : "text-ink/80 hover:text-ink")}
              >
                {isActive && (
                  <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-full bg-navy/[0.07]" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                )}
                {l.label}
              </Link>
              );
            })}
          </LayoutGroup>
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          {site ? (
            <>
              <Link href={LINKS.dashboard} className="text-sm font-medium text-ink/80 transition-colors hover:text-navy">
                Dashboard
              </Link>
              <Button href={LINKS.newEvent}>Create Your Event</Button>
            </>
          ) : (
            <>
              <Link href={LINKS.signIn} className="text-sm font-medium text-ink/80 transition-colors hover:text-navy">
                Sign In
              </Link>
              <Button href={LINKS.getStarted}>Get Started Free</Button>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          className="grid size-10 place-items-center rounded-lg border border-line bg-white md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 pb-6 pt-2">
              {links.map((l, i) => (
                <motion.div key={l.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-base font-medium hover:bg-surface">
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-3 flex items-center gap-3">
                <Link href={site ? LINKS.dashboard : LINKS.signIn} className="px-3 text-sm font-medium">{site ? "Dashboard" : "Sign In"}</Link>
                <Button href={site ? LINKS.newEvent : LINKS.getStarted} className="flex-1">{site ? "Create Your Event" : "Get Started Free"}</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-navy" />
    </header>
  );
}