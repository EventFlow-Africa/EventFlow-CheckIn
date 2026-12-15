"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { type Profile, type ScenarioId } from "@/lib/dashboard";
import { signOutUser } from "@/lib/auth";
import { LINKS } from "@/lib/content";
import { useRouter } from "next/navigation";
import { updateAccountProfile } from "@/lib/auth";
import { useAuth } from "@/components/auth/AuthProvider";
import { ConnectEventModal } from "./ConnectEventModal";

type DashboardContextValue = {
  openConnect: () => void;
  notify: (message: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  scenario: ScenarioId;
  setScenario: (id: ScenarioId) => void;
  profile: Profile;
  /** Saves to the Firebase account, so it follows the organizer across devices. */
  saveProfile: (profile: Profile) => Promise<void>;
  signOut: () => void;
};


const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside <DashboardProvider>");
  return ctx;
}

/** Owns the cross-page UI state: mobile sidebar, the Connect-an-Event modal and toasts. */
export function DashboardProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [scenario, setScenario] = useState<ScenarioId>("active");
  const { user, rev, refreshUser } = useAuth();
  const router = useRouter();
  const saveProfile = useCallback(async (next: Profile) => {
    await updateAccountProfile(next);
    refreshUser();
  }, [refreshUser]);
  const signOut = useCallback(() => {
    void signOutUser().then(() => router.replace(LINKS.signIn));
  }, [router]);
  const profile = useMemo<Profile>(
    () => ({
      name: user?.displayName || user?.email?.split("@")[0] || "Organizer",
      photoUrl: user?.photoURL ?? "",
    }),
    // `rev` changes after a profile save, because Firebase updates the same user object in place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, rev],
  );
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const notify = useCallback((message: string) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message });
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(
    () => ({ openConnect: () => setConnectOpen(true), notify, sidebarOpen, setSidebarOpen, scenario, setScenario, profile, saveProfile, signOut }),
    [notify, sidebarOpen, scenario, profile, saveProfile, signOut],
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
      <ConnectEventModal open={connectOpen} onClose={() => setConnectOpen(false)} />
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="pointer-events-auto flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-[13px] font-medium text-white shadow-float"
            >
              <CircleCheck className="size-4 text-lime" /> {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardContext.Provider>
  );
}