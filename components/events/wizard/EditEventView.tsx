"use client";

import { ComingSoon } from "@/components/dashboard/ComingSoon";
import { LoadError } from "@/components/dashboard/LoadError";
import { getInviteCode } from "@/lib/events-db";
import { useEventRecord } from "@/lib/events-store";
import { useEffect, useState } from "react";
import { CreateEventWizard } from "./CreateEventWizard";

export function EditEventView({ id }: { id: string }) {
  const { event, loading, error } = useEventRecord(id);
  // The invitation code is stored apart from the event; fetch it once so the form can show it.
  const [invite, setInvite] = useState<{ id: string; code: string } | null>(null);
  const needsInvite = event?.draft.access === "invitation";
  useEffect(() => {
    if (!event || !needsInvite) return;
    let live = true;
    void getInviteCode(event.id).then((code) => live && setInvite({ id: event.id, code }));
    return () => { live = false; };
  }, [event?.id, needsInvite]); // eslint-disable-line react-hooks/exhaustive-deps

  if (id.startsWith("demo-")) return <ComingSoon title="Demo event" note="Demo events can't be edited." />;
  if (error) return <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-9"><LoadError message={error} /></div>;
  if (loading) return <div role="status" aria-label="Loading event" className="mx-auto max-w-[1000px] space-y-5 px-4 pt-10 sm:px-9"><div className="h-9 w-1/2 animate-pulse rounded bg-line/70" /><div className="h-64 animate-pulse rounded-xl bg-line/70" /></div>;
  if (needsInvite && invite?.id !== id) return <div role="status" aria-label="Loading event" className="mx-auto max-w-[1000px] px-4 pt-10 sm:px-9"><div className="h-64 animate-pulse rounded-xl bg-line/70" /></div>;
  if (!event) return <ComingSoon title="Event not found" note="It may have been removed, or it belongs to another account." />;

  return <CreateEventWizard key={event.id} edit={{ eventId: event.id, initial: { ...event.draft, inviteCode: needsInvite ? invite?.code ?? "" : "" }, status: event.status, registered: event.registered }} />;
}