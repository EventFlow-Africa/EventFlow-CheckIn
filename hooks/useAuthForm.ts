"use client";

import { signInWithGoogle, type AuthResult } from "@/lib/auth";
import { useAnimationControls } from "framer-motion";
import { useCallback, useState } from "react";

export type AuthStatus = "idle" | "submitting" | "success";

/** State shared by the sign-in and sign-up forms: submit status, Google loading and the error shake. */
export function useAuthForm() {
  const shake = useAnimationControls();
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [googleLoading, setGoogleLoading] = useState(false);

  const triggerShake = useCallback(() => {
    void shake.start({ x: [0, -8, 8, -6, 6, -3, 0], transition: { duration: 0.45 } });
  }, [shake]);

  const continueWithGoogle = useCallback(async (): Promise<AuthResult> => {
    setGoogleLoading(true);
    const res = await signInWithGoogle();
    setGoogleLoading(false);
    return res;
  }, []);

  return {
    shake,
    status,
    setStatus,
    googleLoading,
    triggerShake,
    continueWithGoogle,
    busy: status !== "idle" || googleLoading,
  };
}