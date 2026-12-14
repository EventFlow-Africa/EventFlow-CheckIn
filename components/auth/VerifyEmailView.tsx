"use client";

import { discardUnverifiedAccount, refreshVerification, resendVerificationEmail, signOutUser } from "@/lib/auth";
import { LINKS } from "@/lib/content";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MailCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { authItem } from "./AuthShell";
import { FormError } from "./FormError";

const RESEND_SECONDS = 60;
const POLL_MS = 3000;

export function VerifyEmailView() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [cooldown, setCooldown] = useState(RESEND_SECONDS); // a link was just sent at sign-up
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [notYet, setNotYet] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [sentNote, setSentNote] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);

  const goToDashboard = useCallback(() => {
    if (done.current) return;
    done.current = true;
    router.replace(LINKS.dashboard);
  }, [router]);

  // Not signed in → sign in. Already verified → dashboard.
  useEffect(() => {
    if (loading || leaving) return; // while leaving, the button handler decides where to go
    if (!user) router.replace(LINKS.signIn);
    else if (user.emailVerified) goToDashboard();
  }, [loading, leaving, user, router, goToDashboard]);

  // Keep checking in the background so the page continues as soon as the link is clicked.
  const signedIn = !!user;
  useEffect(() => {
    if (!signedIn) return;
    const check = async () => {
      if (await refreshVerification()) goToDashboard();
    };
    const id = setInterval(check, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [signedIn, goToDashboard]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const checkNow = async () => {
    setChecking(true);
    setNotYet(false);
    const ok = await refreshVerification();
    setChecking(false);
    if (ok) goToDashboard();
    else setNotYet(true);
  };

  const resend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError(undefined);
    const res = await resendVerificationEmail();
    setResending(false);
    if (res.ok) {
      setCooldown(RESEND_SECONDS);
      setSentNote(true);
    } else setError(res.error);
  };

  const wrongEmail = async () => {
    setLeaving(true);
    await discardUnverifiedAccount();
    router.replace(LINKS.getStarted);
  };

  const signOut = async () => {
    setLeaving(true);
    await signOutUser();
    router.replace(LINKS.signIn);
  };

  if (loading || !user) {
    return (
      <div className="grid h-40 place-items-center" role="status" aria-label="Loading">
        <Loader2 className="size-5 animate-spin text-muted" />
      </div>
    );
  }

  return (
    <motion.div variants={authItem}>
      <div className="rounded-xl border border-line bg-surface p-5">
        <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.2 }} className="grid size-11 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <MailCheck className="size-5" />
        </motion.span>
        <h2 className="mt-4 text-[15px] font-semibold">Check your inbox</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
          We sent a verification link to <span className="[overflow-wrap:anywhere] font-medium text-ink" data-testid="verify-email">{user.email}</span>. Open it to activate your account. This page continues automatically.
        </p>
        <p className="mt-3 flex items-center gap-2 text-[12px] text-muted">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-navy/50" />
            <span className="relative inline-flex size-2 rounded-full bg-navy" />
          </span>
          Waiting for verification…
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <button
          type="button"
          onClick={checkNow}
          disabled={checking || leaving}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition hover:-translate-y-0.5 hover:bg-navy-deep active:scale-[0.98] disabled:opacity-70"
        >
          {checking ? <><Loader2 className="size-4 animate-spin" /> Checking…</> : "I've verified my email"}
        </button>
        <AnimatePresence initial={false}>
          {notYet && (
            <motion.p role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-center text-[12.5px] text-amber-700">
              Not verified yet. Open the link in your email, then try again.
            </motion.p>
          )}
        </AnimatePresence>
        <FormError message={error} />
      </div>

      <div className="mt-5 text-center text-[13px] text-muted" aria-live="polite">
        Didn&apos;t get it? Check your spam folder or{" "}
        <button type="button" onClick={resend} disabled={cooldown > 0 || resending} className="font-medium text-navy transition hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
          {resending ? "sending…" : cooldown > 0 ? `resend in ${cooldown}s` : "resend the email"}
        </button>
        {sentNote && cooldown > 0 && <span className="mt-1 block text-[12px] text-emerald-700">Verification email sent again.</span>}
      </div>

      <div className="mt-6 flex items-center justify-center gap-6">
        <button type="button" onClick={wrongEmail} disabled={leaving} className="py-1 text-[13px] font-medium text-navy hover:underline disabled:opacity-60">
          Wrong email? Start over
        </button>
        <button type="button" onClick={signOut} disabled={leaving} className="py-1 text-[13px] font-medium text-muted hover:text-ink disabled:opacity-60">
          Sign out
        </button>
      </div>
    </motion.div>
  );
}