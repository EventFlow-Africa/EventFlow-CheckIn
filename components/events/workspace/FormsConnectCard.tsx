"use client";

import { getFormsKey, setFormsKey } from "@/lib/connect";
import { Check, Copy, Link2, Loader2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); } catch { return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div>
      <p className="text-[12px] font-semibold text-muted">{label}</p>
      <div className="mt-1.5 flex gap-2">
        <input readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 font-mono text-[12px]" />
        <button type="button" onClick={() => void copy()} className="flex h-10 w-24 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-navy text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.97]">
          {copied ? <><Check className="size-4" /> Copied</> : <><Copy className="size-4" /> Copy</>}
        </button>
      </div>
    </div>
  );
}

/** Lets EventFlow Forms send its submissions to this event. The key is the event's password for that. */
export function FormsConnectCard({ eventId, live }: { eventId: string; live: boolean }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const [key, setKey] = useState<string | null>(null); // null = loading, "" = off
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let on = true;
    void getFormsKey(eventId).then((k) => on && setKey(k));
    return () => { on = false; };
  }, [eventId]);

  const act = async (action: "create" | "revoke") => {
    if (action === "revoke" && !confirm("Turn off the connection? Forms will stop sending guests to this event.")) return;
    if (action === "create" && key && !confirm("Replace the key? The old key stops working, so update it in Forms.")) return;
    setBusy(true);
    setError("");
    try {
      setKey(await setFormsKey(eventId, action));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-2 text-[13px] font-semibold"><Link2 className="size-4 text-navy" /> Connect EventFlow Forms</div>
      <p className="mt-1.5 text-[12.5px] text-muted">Guests who fill in your Forms form arrive here with a QR ticket and code. Paste the address and key below into the form&apos;s &ldquo;Send to Check-in&rdquo; setting.</p>

      {key === null ? (
        <div className="mt-4 h-10 animate-pulse rounded-lg bg-line/70" />
      ) : key === "" ? (
        <button type="button" onClick={() => void act("create")} disabled={busy} className="mt-4 flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.97] disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" />} Turn on connection
        </button>
      ) : (
        <>
          <div className="mt-4 space-y-3">
            <CopyRow label="Address" value={`${origin}/api/connect/forms`} />
            <CopyRow label="Key (keep it private)" value={key} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-semibold">
            <button type="button" onClick={() => void act("create")} disabled={busy} className="text-navy hover:underline disabled:opacity-50">Replace key</button>
            <button type="button" onClick={() => void act("revoke")} disabled={busy} className="text-red-600 hover:underline disabled:opacity-50">Turn off</button>
          </div>
          {!live && <p className="mt-3 text-[12px] text-muted">Guests are only accepted once the event is published.</p>}
        </>
      )}
      {error && <p role="alert" className="mt-3 text-[12.5px] text-red-600">{error}</p>}
    </div>
  );
}