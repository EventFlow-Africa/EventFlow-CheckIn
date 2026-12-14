"use client";

import { LINKS } from "@/lib/content";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "./AuthProvider";

/** Sends people who are already signed in (and verified) straight to their dashboard. */
export function SignedInRedirect() {
  const { user } = useAuth();
  const router = useRouter();
  const verified = !!user?.emailVerified;

  useEffect(() => {
    if (verified) router.replace(LINKS.dashboard);
  }, [verified, router]);

  return null;
}