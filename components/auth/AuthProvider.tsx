"use client";

import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type AuthState = { user: User | null; loading: boolean; configured: boolean };

const AuthContext = createContext<AuthState>({ user: null, loading: true, configured: isFirebaseConfigured });

export const useAuth = () => useContext(AuthContext);

/** Subscribes to Firebase auth state. `loading` stays true until Firebase has restored the saved session. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ user: User | null; loading: boolean }>({ user: null, loading: true });

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      const t = setTimeout(() => setState({ user: null, loading: false }), 0);
      return () => clearTimeout(t);
    }
    return onAuthStateChanged(auth, (user) => setState({ user, loading: false }));
  }, []);

  const value = useMemo(() => ({ ...state, configured: isFirebaseConfigured }), [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}