"use client";

import { useMemo, useSyncExternalStore } from "react";
import { REAL_EVENTS, type DashboardEvent } from "./dashboard";

/**
 * Tiny browser-side store for events created in the wizard, so the flow works end to end before the API exists.
 * TODO: replace with your API (POST /events, GET /events) and remove localStorage.
 */
const KEY = "eventflow-checkin:created-events";
const EMPTY: DashboardEvent[] = [];
const listeners = new Set<() => void>();

let raw: string | null = null;
let parsed: DashboardEvent[] = EMPTY;

function read(): DashboardEvent[] {
  try {
    const next = localStorage.getItem(KEY);
    if (next !== raw) {
      raw = next;
      parsed = next ? (JSON.parse(next) as DashboardEvent[]) : EMPTY;
    }
  } catch {
    /* storage blocked: behave as empty */
  }
  return parsed;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function addCreatedEvent(event: DashboardEvent) {
  try {
    localStorage.setItem(KEY, JSON.stringify([event, ...read()]));
  } catch {
    /* storage blocked: event is not persisted */
  }
  listeners.forEach((l) => l());
}

/** The organizer's real events: the ones created here plus the seeded ones. */
export function useWorkspaceEvents(): DashboardEvent[] {
  const created = useSyncExternalStore(subscribe, read, () => EMPTY);
  return useMemo(() => [...created, ...REAL_EVENTS], [created]);
}