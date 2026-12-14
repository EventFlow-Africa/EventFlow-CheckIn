"use client";

import { useRouter } from "next/navigation";

import { useAuthForm } from "@/hooks/useAuthForm";
import { signInWithEmail } from "@/lib/auth";
import { isEmailFormat, normalizeEmail } from "@/lib/email";
import { LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { useRef, useState, type FormEvent } from "react";
import { AuthDivider } from "./AuthDivider";
import { AuthLink } from "./AuthLink";
import { authItem } from "./AuthShell";
import { FormError } from "./FormError";
import { GoogleButton } from "./GoogleButton";
import { SignedInRedirect } from "./SignedInRedirect";
import { PasswordField } from "./PasswordField";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";

type Errors = { email?: string; password?: string; form?: string };

export function SignInForm() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const { shake, status, setStatus, googleLoading, triggerShake, continueWithGoogle, busy } = useAuthForm();

  const fail = (next: Errors) => {
    setErrors(next);
    triggerShake();
    if (next.email) emailRef.current?.focus();
    else if (next.password) passwordRef.current?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found: Errors = {};
    if (!email.trim()) found.email = "Enter your email address.";
    else if (!isEmailFormat(email)) found.email = "That doesn't look like a valid email address.";
    if (!password) found.password = "Enter your password.";
    if (Object.keys(found).length) return fail(found);

    setErrors({});
    setStatus("submitting");
    const res = await signInWithEmail(normalizeEmail(email), password);
    if (res.ok) {
      setStatus("success");
      // Unverified accounts can't enter the dashboard: send them to finish verifying.
      const next = new URLSearchParams(window.location.search).get("next");
      const target = next?.startsWith("/dashboard") ? next : LINKS.dashboard;
      setTimeout(() => router.push(res.verified ? target : LINKS.verifyEmail), 600);
    } else {
      setStatus("idle");
      fail({ form: res.error });
    }
  };

  const onGoogle = async () => {
    const res = await continueWithGoogle();
    if (!res.ok && res.error) fail({ form: res.error });
  };

  return (
    <>
      <SignedInRedirect />
      <motion.div variants={authItem}>
        <GoogleButton onClick={onGoogle} loading={googleLoading} disabled={status !== "idle"} />
      </motion.div>
      <AuthDivider />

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
            disabled={busy}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
          />
          <PasswordField
            ref={passwordRef}
            label="Password"
            name="password"
            autoComplete="current-password"
            value={password}
            disabled={busy}
            error={errors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
          />
          <FormError message={errors.form} />
          <SubmitButton status={status} disabled={busy} labels={{ idle: "Sign in", submitting: "Signing in…", success: "Signed in" }} />
        </motion.div>
      </motion.form>

      <motion.div variants={authItem} className="mt-6 flex items-center justify-center gap-8">
        <AuthLink href={LINKS.getStarted}>Create an account</AuthLink>
        <AuthLink href={LINKS.forgotPassword}>Forgot password?</AuthLink>
      </motion.div>
    </>
  );
}