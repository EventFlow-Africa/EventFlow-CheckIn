"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { FREE_CREDITS, watchPurchased } from "@/lib/billing";
import { useEffect, useState } from "react";

/** The organizer's live credit balance: the free starter credits plus anything they bought. */
export function useCredits() {
  const { user } = useAuth();
  const [purchased, setPurchased] = useState(0);
  useEffect(() => {
    if (!user) return;
    return watchPurchased(user.uid, setPurchased);
  }, [user]);
  return { free: FREE_CREDITS, purchased: user ? purchased : 0, total: FREE_CREDITS + (user ? purchased : 0) };
}