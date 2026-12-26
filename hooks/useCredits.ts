"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { watchCredits } from "@/lib/billing";
import { creditState } from "@/lib/credits";
import { useEffect, useState } from "react";

/** The organizer's live credits: 50 free + purchased - used. `available` is what is left to spend on guests. */
export function useCredits() {
  const { user } = useAuth();
  const [doc, setDoc] = useState({ purchased: 0, used: 0 });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!user) return;
    return watchCredits(user.uid, (d) => {
      setDoc(d);
      setLoaded(true);
    });
  }, [user]);
  return { ...creditState(user ? doc : null), loaded: !!user && loaded };
}