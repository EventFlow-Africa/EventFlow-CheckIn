"use client";

import { useRouter } from "next/navigation";

import { useAuthForm } from "@/hooks/useAuthForm";
import { EMAIL_PATTERN, MIN_PASSWORD_LENGTH, signUpWithEmail } from "@/lib/auth";
import { LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { useRef, useState, type FormEvent } from "react";
import { AuthDivider } from "./AuthDivider";
import { AuthLink } from "./AuthLink";
import { authItem } from "./AuthShell";
import { FormError } from "./FormError";
import { GoogleButton } from "./GoogleButton";
import { PasswordField } from "./PasswordField";
import { PasswordStrength } from "./PasswordStrength";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";

type Errors = { name?: string; email?: string; password?: string; form?: string };

export function SignUpForm() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const { shake, status, setStatus, googleLoading, triggerShake, continueWithGoogle, busy } = useAuthForm();

  const clear = (key: keyof Errors) => errors[key] && setErrors((p) => ({ ...p, [key]: undefined }));

  const fail = (next: Errors) => {
    setErrors(next);
    triggerShake();
    if (next.name) nameRef.current?.focus();
    else if (next.email) emailRef.current?.focus();
    else if (next.password) passwordRef.current?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found: Errors = {};
    if (name.trim().length < 2) found.name = "Enter your name (at least 2 characters).";
    if (!email.trim()) found.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = "That doesn't look like a valid email address.";
    if (password.length < MIN_PASSWORD_LENGTH) found.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (Object.keys(found).length) return fail(found);

    setErrors({});
    setStatus("submitting");
    const res = await signUpWithEmail(name.trim(), email.trim(), password);
    if (res.ok) {
      setStatus("success");
      setTimeout(() => router.push(LINKS.dashboard), 700); // TODO: replace with real session handling / onboarding.
    } else {
      setStatus("idle");
      fail({ form: res.error });
    }
  };

  const onGoogle = async () => {
    const res = await continueWithGoogle();
    if (!res.ok) fail({ form: res.error });
  };

  return (
    <>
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
              clear("email");
            }}
          />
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
          <SubmitButton status={status} disabled={busy} labels={{ idle: "Create account", submitting: "Creating account…", success: "Account created" }} />
        </motion.div>
      </motion.form>

      <motion.div variants={authItem} className="mt-6 flex justify-center">
        <AuthLink href={LINKS.signIn}>Back to sign in</AuthLink>
      </motion.div>
    </>
  );
}