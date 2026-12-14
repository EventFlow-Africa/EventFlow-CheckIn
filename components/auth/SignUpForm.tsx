"use client";

import { useRouter } from "next/navigation";

import { useAuthForm } from "@/hooks/useAuthForm";
import { MIN_PASSWORD_LENGTH, signUpWithEmail } from "@/lib/auth";
import { LINKS } from "@/lib/content";
import { suggestEmail, validateEmail } from "@/lib/email";
import { AnimatePresence, motion } from "framer-motion";
import { MailQuestion, Pencil } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { AuthDivider } from "./AuthDivider";
import { AuthLink } from "./AuthLink";
import { authItem } from "./AuthShell";
import { FormError } from "./FormError";
import { GoogleButton } from "./GoogleButton";
import { PasswordField } from "./PasswordField";
import { PasswordStrength } from "./PasswordStrength";
import { SignedInRedirect } from "./SignedInRedirect";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";

type Errors = { name?: string; email?: string; password?: string; form?: string };
type Stage = "form" | "confirm";

export function SignUpForm() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [stage, setStage] = useState<Stage>("form");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [keptEmail, setKeptEmail] = useState<string | null>(null); // address the user confirmed despite a typo suggestion
  const { shake, status, setStatus, googleLoading, triggerShake, continueWithGoogle, busy } = useAuthForm();

  const clear = (key: keyof Errors) => errors[key] && setErrors((p) => ({ ...p, [key]: undefined }));

  const fail = (next: Errors) => {
    setErrors(next);
    triggerShake();
    if (next.name) nameRef.current?.focus();
    else if (next.email) emailRef.current?.focus();
    else if (next.password) passwordRef.current?.focus();
  };

  /** Step 1: validate everything locally. The account is only created after the email is confirmed. */
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found: Errors = {};
    if (name.trim().length < 2) found.name = "Enter your name (at least 2 characters).";
    const check = validateEmail(email);
    if (!check.ok) found.email = check.error;
    if (password.length < MIN_PASSWORD_LENGTH) found.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (Object.keys(found).length) return fail(found);
    if (!check.ok) return;

    setErrors({});
    setEmail(check.email);
    const maybe = suggestEmail(check.email);
    if (maybe && keptEmail !== check.email) {
      setSuggestion(maybe);
      triggerShake();
      return;
    }
    setSuggestion(null);
    setStage("confirm");
  };

  /** Step 2: the person has confirmed the address, so create the account and send the verification link. */
  const createAccount = async () => {
    if (busy) return;
    setStatus("submitting");
    const res = await signUpWithEmail(name.trim(), email, password);
    if (res.ok) {
      setStatus("success");
      setTimeout(() => router.push(LINKS.verifyEmail), 700);
      return;
    }
    setStatus("idle");
    setStage("form");
    if (res.code === "auth/email-already-in-use") fail({ email: res.error });
    else fail({ form: res.error });
  };

  const onGoogle = async () => {
    const res = await continueWithGoogle();
    if (!res.ok && res.error) fail({ form: res.error });
  };

  return (
    <>
      <SignedInRedirect />
      <AnimatePresence mode="wait" initial={false}>
        {stage === "form" ? (
          <motion.div key="form" exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
            <motion.div variants={authItem}>
              <GoogleButton onClick={onGoogle} loading={googleLoading} disabled={status !== "idle"} />
            </motion.div>
            <AuthDivider />

            <motion.form variants={authItem} onSubmit={onSubmit} noValidate>
              <motion.div animate={shake} className="space-y-5">
                <TextField
                  ref={nameRef}
                  label="Display name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  disabled={busy}
                  error={errors.name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clear("name");
                  }}
                />
                <div>
                  <TextField
                    ref={emailRef}
                    label="Email address"
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    disabled={busy}
                    error={errors.email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSuggestion(null);
                      clear("email");
                    }}
                  />
                  <AnimatePresence initial={false}>
                    {suggestion && (
                      <motion.div role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="mt-2.5 rounded-lg bg-amber-50 p-3.5 text-[12.5px] text-amber-900">
                          <p className="flex items-start gap-2 leading-relaxed">
                            <MailQuestion className="mt-0.5 size-4 shrink-0" />
                            <span>
                              Did you mean <strong className="[overflow-wrap:anywhere]">{suggestion}</strong>?
                            </span>
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEmail(suggestion);
                                setSuggestion(null);
                                setStage("confirm");
                              }}
                              className="rounded-md bg-amber-900 px-3 py-1.5 font-semibold text-white transition hover:bg-amber-950"
                            >
                              Yes, use it
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setKeptEmail(email);
                                setSuggestion(null);
                                setStage("confirm");
                              }}
                              className="rounded-md px-3 py-1.5 font-semibold transition hover:bg-amber-100"
                            >
                              No, keep mine
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div>
                  <PasswordField
                    ref={passwordRef}
                    label="Password"
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    disabled={busy}
                    error={errors.password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clear("password");
                    }}
                  />
                  <PasswordStrength password={password} />
                </div>
                <FormError message={errors.form} />
                <SubmitButton status="idle" disabled={busy} labels={{ idle: "Continue", submitting: "", success: "" }} />
              </motion.div>
            </motion.form>

            <motion.div variants={authItem} className="mt-6 flex justify-center">
              <AuthLink href={LINKS.signIn}>Back to sign in</AuthLink>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="confirm" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.25 }} aria-live="polite">
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">Confirm your email</p>
              <p className="mt-3 [overflow-wrap:anywhere] text-lg font-semibold" data-testid="confirm-email">{email}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                We&apos;ll send a verification link to this address. You&apos;ll need to open it before you can use your dashboard. Is it correct?
              </p>
            </div>
            <div className="mt-5 space-y-3">
              <FormError message={errors.form} />
              <SubmitButton
                status={status}
                disabled={busy}
                onClick={createAccount}
                type="button"
                labels={{ idle: "Yes, send verification link", submitting: "Creating account…", success: "Link sent" }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStage("form");
                  setTimeout(() => emailRef.current?.focus(), 50);
                }}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white text-sm font-semibold transition hover:border-navy/30 hover:shadow-card disabled:opacity-60"
              >
                <Pencil className="size-3.5" /> Edit email
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}