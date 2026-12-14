"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { useEffect, useState } from "react";
import type { DashboardEvent } from "./dashboard";
import type { EventRecord } from "./event-form";
import { subscribeToEvent, subscribeToEvents, subscribeToRegistrations } from "./events-db";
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