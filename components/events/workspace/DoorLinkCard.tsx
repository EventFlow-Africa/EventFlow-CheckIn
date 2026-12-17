"use client";

import { doorUrl, getDoorCode, setDoorLink } from "@/lib/door";
import { Check, Copy, DoorOpen, ExternalLink, Loader2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/** A short link for the door team: they open it on a phone and scan, with no sign-in. */
export function DoorLinkCard({ eventId, live }: { eventId: string; live: boolean }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const [code, setCode] = useState<string | null>(null); // null = loading, "" = off
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let on = true;
    void getDoorCode(eventId).then((c) => on && setCode(c));
    return () => { on = false; };
  }, [eventId]);

  const act = async (action: "create" | "revoke") => {
    if (action === "revoke" && !confirm("Turn off the door link? Staff using it will stop being able to check people in.")) return;
    setBusy(true);
    setError("");
    try {
      setCode(await setDoorLink(eventId, action));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const url = code ? doorUrl(origin, code) : "";
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { document.getElementById("door-url")?.focus(); return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-2 text-[13px] font-semibold"><DoorOpen className="size-4 text-navy" /> Door link for staff</div>
      <p className="mt-1.5 text-[12.5px] text-muted">Share this with your door team. They open it on a phone and scan, with no sign-in. It can only check people in.</p>

      {code === null ? (
        <div className="mt-4 h-10 animate-pulse rounded-lg bg-line/70" />
      ) : code === "" ? (
        <button type="button" onClick={() => void act("create")} disabled={busy} className="mt-4 flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.97] disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" />} Create door link
        </button>
      ) : (
        <>
          <div className="mt-4 flex gap-2">
            <input id="door-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Door link" className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-[13px]" />
            <button type="button" onClick={() => void copy()} className="flex h-10 w-28 shrink-0 items-center justify-center gap-2 rounded-lg bg-navy text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.97]">
              {copied ? <><Check className="size-4" /> Copied</> : <><Copy className="size-4" /> Copy</>}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-semibold">
            <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-navy hover:underline"><ExternalLink className="size-3.5" /> Open</a>
            <button type="button" onClick={() => void act("create")} disabled={busy} className="text-navy hover:underline disabled:opacity-50">New link</button>
            <button type="button" onClick={() => void act("revoke")} disabled={busy} className="text-red-600 hover:underline disabled:opacity-50">Turn off</button>
          </div>
          {!live && <p className="mt-3 text-[12px] text-muted">Check-in only works once the event is published.</p>}
        </>
      )}
      {error && <p role="alert" className="mt-3 text-[12.5px] text-red-600">{error}</p>}
    </div>
  );
}