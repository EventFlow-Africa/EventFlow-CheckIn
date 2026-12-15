"use client";

import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type AuthState = { user: User | null; loading: boolean; configured: boolean; /** Changes whenever the signed-in user's name or photo is updated. */ rev: number; refreshUser: () => void };

const AuthContext = createContext<AuthState>({ user: null, loading: true, configured: isFirebaseConfigured, rev: 0, refreshUser: () => undefined });

export const useAuth = () => useContext(AuthContext);

/** Subscribes to Firebase auth state. `loading` stays true until Firebase has restored the saved session. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ user: User | null; loading: boolean }>({ user: null, loading: true });
  const [rev, setRev] = useState(0);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      const t = setTimeout(() => setState({ user: null, loading: false }), 0);
      return () => clearTimeout(t);
    }
    return onAuthStateChanged(auth, (user) => setState({ user, loading: false }));
  }, []);

  const value = useMemo(() => ({ ...state, configured: isFirebaseConfigured, rev, refreshUser: () => setRev((r) => r + 1) }), [state, rev]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}