"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_PROFILE, type Profile } from "./dashboard";

/** Browser-side profile store. TODO: replace with the signed-in user's profile from your API. */
const KEY = "eventflow-checkin:profile";
const listeners = new Set<() => void>();

let raw: string | null = null;
let current: Profile = DEFAULT_PROFILE;

function read(): Profile {
  try {
    const next = localStorage.getItem(KEY);
    if (next !== raw) {
      raw = next;
      current = next ? { ...DEFAULT_PROFILE, ...(JSON.parse(next) as Partial<Profile>) } : DEFAULT_PROFILE;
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
  const profile = useSyncExternalStore(subscribe, read, () => DEFAULT_PROFILE);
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