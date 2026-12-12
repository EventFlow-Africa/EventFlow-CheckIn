"use client";

import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { FOOTER_LINKS, SITE_FOOTER_LINKS } from "@/lib/content";
import Link from "next/link";

export function Footer({ variant = "landing" }: { variant?: "landing" | "site" }) {
  const site = variant === "site";
  const links = site ? SITE_FOOTER_LINKS : FOOTER_LINKS;
  return (
    <footer className="py-14">
      <Container>
        <Reveal y={16}>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <div>
              <Link href={site ? "/" : "#top"} aria-label={site ? "EventFlow Check-in home" : "Back to top"}>
                <Logo />
              </Link>
              <p className="mt-4 text-sm text-muted">Registration, access and attendance in one flow.</p>
            </div>
            <nav className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-ink/80">
              {links.map((l) => (
                <Link key={l.id} href={l.href} className="relative transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-navy after:transition-transform hover:text-navy hover:after:scale-x-100">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted md:flex-row">
            <p>© 2026 EventFlow. All rights reserved.</p>
            <p>Complete control over who registers, who gets access and who actually attends.</p>
          </div>
        </Reveal>
      </Container>
    </footer>
  );
}