"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Profile } from "./dashboard";

/** Browser-side overrides for the profile (name/photo). Falls back to the Firebase account. TODO: move to Firestore + Storage. */
const KEY = "eventflow-checkin:profile";
const listeners = new Set<() => void>();

let raw: string | null = null;
let current: Profile | null = null;

function read(): Profile | null {
  try {
    const next = localStorage.getItem(KEY);
    if (next !== raw) {
      raw = next;
      current = next ? { name: "", photoUrl: "", ...(JSON.parse(next) as Partial<Profile>) } : null;
    }
  } catch {
    /* storage blocked: keep defaults */
  }
  return current;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useProfile() {
  const profile = useSyncExternalStore(subscribe, read, () => null);
  const save = useCallback((next: Profile) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: not persisted */
    }
    listeners.forEach((l) => l());
  }, []);
  return [profile, save] as const;
}