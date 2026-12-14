"use client";

import { Logo } from "@/components/ui/Logo";
import { isSigningOut } from "@/lib/auth";
import { LINKS } from "@/lib/content";
import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";

/**
 * Client-side gate for the dashboard: signed out → sign in, signed in but unverified → verify email.
 * NOTE: this guards the UI only. Protect your data with Firebase Security Rules (`request.auth.token.email_verified == true`).
 */
export function RequireVerifiedUser({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const state = loading ? "loading" : !user ? "signed-out" : !user.emailVerified ? "unverified" : "ok";

  useEffect(() => {
    if (state === "signed-out") router.replace(isSigningOut() ? LINKS.signIn : `${LINKS.signIn}?next=${encodeURIComponent(pathname)}`);
    else if (state === "unverified") router.replace(LINKS.verifyEmail);
  }, [state, router, pathname]);

  if (state !== "ok") {
    return (
      <div className="grid min-h-dvh place-items-center bg-white" role="status" aria-label="Loading your workspace">
        <motion.div animate={{ opacity: [0.4, 1, 0.4], scale: [0.98, 1, 0.98] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <Logo />
        </motion.div>
      </div>
    );
  }
  return <>{children}</>;
}