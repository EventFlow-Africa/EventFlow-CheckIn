"use client";

import { useAuthForm } from "@/hooks/useAuthForm";
import { requestPasswordReset } from "@/lib/auth";
import { isEmailFormat, normalizeEmail } from "@/lib/email";
import { LINKS } from "@/lib/content";
import { AnimatePresence, motion } from "framer-motion";
import { MailCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AuthLink } from "./AuthLink";
import { authItem } from "./AuthShell";
import { FormError } from "./FormError";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";

const RESEND_SECONDS = 30;

export function ForgotPasswordForm() {
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const { shake, status, setStatus, triggerShake } = useAuthForm();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = async (address: string) => {
    const res = await requestPasswordReset(address);
    if (!res.ok) {
      setFormError(res.error);
      triggerShake();
    }
    return res.ok;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;
    const value = normalizeEmail(email);
    if (!value || !isEmailFormat(value)) {
      setError(value ? "That doesn't look like a valid email address." : "Enter your email address.");
      triggerShake();
      emailRef.current?.focus();
      return;
    }
    setError(undefined);
    setFormError(undefined);
    setStatus("submitting");
    const ok = await send(value);
    if (ok) {
      setStatus("success");
      await new Promise((r) => setTimeout(r, 600));
      setSentTo(value);
      setCooldown(RESEND_SECONDS);
    }
    setStatus("idle");
  };

  const resend = async () => {
    if (!sentTo || cooldown > 0 || resending) return;
    setResending(true);
    if (await send(sentTo)) setCooldown(RESEND_SECONDS);
    setResending(false);
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sentTo ? (
        <motion.div key="sent" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
          <div className="rounded-xl border border-line bg-surface p-5">
            <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }} className="grid size-11 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <MailCheck className="size-5" />
            </motion.span>
            <h2 className="mt-4 text-[15px] font-semibold">Check your inbox</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              If an account exists for <span className="[overflow-wrap:anywhere] font-medium text-ink">{sentTo}</span>, we&apos;ve sent a link to reset your password.
            </p>
          </div>
          <FormError message={formError} />

          <div className="mt-5 text-center text-[13px] text-muted" aria-live="polite">
            Didn&apos;t get it?{" "}
            <button type="button" onClick={resend} disabled={cooldown > 0 || resending} className="font-medium text-navy transition hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline">
              {resending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend link"}
            </button>
          </div>
          <div className="mt-6 flex items-center justify-center gap-8">
            <button type="button" onClick={() => { setSentTo(null); setCooldown(0); setFormError(undefined); }} className="py-1 text-[13px] font-medium text-navy hover:underline">
              Use a different email
            </button>
            <AuthLink href={LINKS.signIn}>Back to sign in</AuthLink>
          </div>
        </motion.div>
      ) : (
        <motion.div key="form" exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
          <motion.form variants={authItem} onSubmit={onSubmit} noValidate>
            <motion.div animate={shake} className="space-y-5">
              <TextField
                ref={emailRef}
                label="Email address"
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                disabled={status !== "idle"}
                error={error}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(undefined);
                }}
              />
              <FormError message={formError} />
              <SubmitButton status={status} disabled={status !== "idle"} labels={{ idle: "Send reset link", submitting: "Sending…", success: "Link sent" }} />
            </motion.div>
          </motion.form>
          <motion.div variants={authItem} className="mt-6 flex justify-center">
            <AuthLink href={LINKS.signIn}>Back to sign in</AuthLink>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}