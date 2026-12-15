"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { useEffect, useRef, useState } from "react";
import type { DashboardEvent } from "./dashboard";
import type { EventRecord } from "./event-form";
import { subscribeToEvent, subscribeToEvents, subscribeToNotifications, subscribeToRegistrations, type AppNotification } from "./events-db";
import type { Registration } from "./registration";

type State = { uid: string; events: DashboardEvent[]; error?: string };

/** The signed-in organizer's events, kept live from Firestore. */
export function useWorkspaceEvents(): { events: DashboardEvent[]; loading: boolean; error?: string } {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!uid) return;
    return subscribeToEvents(
      uid,
      (events) => setState({ uid, events }),
      (error) => setState({ uid, events: [], error }),
    );
  }, [uid]);

  const ready = !!uid && state?.uid === uid;
  return { events: ready ? state.events : [], loading: !!uid && !ready, error: ready ? state.error : undefined };
}

type One = { id: string; event: EventRecord | null; error?: string };

/** One of the organizer's events, live. `event` is null once loaded if it doesn't exist or isn't theirs. */
export function useEventRecord(eventId: string): { event: EventRecord | null; loading: boolean; error?: string } {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<One | null>(null);

  useEffect(() => {
    if (!uid) return;
    return subscribeToEvent(
      eventId,
      (event) => setState({ id: eventId, event }),
      (error) => setState({ id: eventId, event: null, error }),
    );
  }, [uid, eventId]);

  const ready = !!uid && state?.id === eventId;
  return { event: ready ? state.event : null, loading: !!uid && !ready, error: ready ? state.error : undefined };
}

type Regs = { id: string; rows: Registration[]; error?: string };

/** The event's registrations, live (owner only). */
export function useRegistrations(eventId: string, enabled = true): { rows: Registration[]; loading: boolean; error?: string } {
  const [state, setState] = useState<Regs | null>(null);

  useEffect(() => {
    if (!enabled) return;
    return subscribeToRegistrations(
      eventId,
      (rows) => setState({ id: eventId, rows }),
      (error) => setState({ id: eventId, rows: [], error }),
    );
  }, [eventId, enabled]);

  const ready = enabled && state?.id === eventId;
  return { rows: ready ? state.rows : [], loading: enabled && !ready, error: ready ? state.error : undefined };
}

type Notes = { uid: string; items: AppNotification[]; error?: string };

/** The organizer's notifications, live. `onNew` fires for ones that arrive while the dashboard is open (not the first load). */
export function useNotifications(onNew?: (fresh: AppNotification[]) => void) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<Notes | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const cb = useRef(onNew);
  useEffect(() => { cb.current = onNew; }, [onNew]);

  useEffect(() => {
    if (!uid) return;
    seen.current = null;
    return subscribeToNotifications(
      uid,
      (items) => {
        if (seen.current) {
          const fresh = items.filter((n) => !seen.current!.has(n.id) && !n.read);
          if (fresh.length) cb.current?.(fresh);
        }
        seen.current = new Set(items.map((n) => n.id));
        setState({ uid, items });
      },
      (error) => setState({ uid, items: [], error }),
    );
  }, [uid]);

  const ready = !!uid && state?.uid === uid;
  const items = ready ? state.items : [];
  return { items, unread: items.filter((n) => !n.read).length, loading: !!uid && !ready, error: ready ? state.error : undefined };
}