"use client";

import { cn } from "@/lib/utils";
import { AuthProvider } from "./AuthProvider";
import { ConfigNotice } from "./ConfigNotice";
import { LineReveal } from "@/components/ui/LineReveal";
import { Logo } from "@/components/ui/Logo";
import { motion, type Variants } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footnote?: string;
  /** Slightly wider column and smaller title, for longer headlines. */
  wide?: boolean;
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
};

export const authItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * Next keeps the previous route (and its React state) alive for back-navigation. For auth forms that means a
 * stale "Signed in" button or confirm step after returning, so remount the form each time the page is shown again.
 */
function ResetOnReturn({ children }: { children: ReactNode }) {
  const [nonce, setNonce] = useState(0);
  const seen = useRef(false);
  useEffect(() => {
    if (!seen.current) {
      seen.current = true;
      return;
    }
    const t = setTimeout(() => setNonce((n) => n + 1), 0);
    return () => clearTimeout(t);
  }, []);
  return <Fragment key={nonce}>{children}</Fragment>;
}

/** Shared frame for sign-in / sign-up / forgot-password pages. */
export function AuthShell({ title, subtitle, children, footnote, wide }: AuthShellProps) {
  return (
    <AuthProvider>
    <div className="relative min-h-dvh overflow-hidden bg-white">
      <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_50%_45%_at_50%_30%,black,transparent)]" />
      <span aria-hidden className="absolute -right-32 -top-32 -z-10 size-96 animate-drift rounded-full bg-navy/[0.07] blur-3xl" />
      <span aria-hidden className="absolute -bottom-40 -left-32 -z-10 size-96 animate-drift rounded-full bg-lime/15 blur-3xl [animation-delay:-6s]" />

      <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="absolute left-5 top-6 md:left-10">
        <Link href="/" className="group inline-flex items-center gap-2.5 text-xs font-semibold text-ink/80 transition-colors hover:text-navy">
          <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
          Back to EventFlow
        </Link>
      </motion.div>

      <main className={cn("mx-auto flex min-h-dvh w-full flex-col justify-center px-5 pb-12 pt-24", wide ? "max-w-[400px]" : "max-w-[360px]")}>
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Link href="/" aria-label="EventFlow Check-in home" className="inline-block">
            <Logo />
          </Link>
        </motion.div>

        <LineReveal as="h1" immediate delay={0.15} lines={[title]} className={cn("mt-10", wide ? "text-[1.5rem]" : "text-[1.75rem]")} />
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-2 text-xs text-muted">
          {subtitle}
        </motion.p>

        <ConfigNotice />
        <motion.div variants={stagger} initial="hidden" animate="show" className="mt-8">
          <ResetOnReturn>{children}</ResetOnReturn>
        </motion.div>

        {footnote && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-10 text-center text-[11px] text-muted">
            {footnote}
          </motion.p>
        )}
      </main>
    </div>
    </AuthProvider>
  );
}