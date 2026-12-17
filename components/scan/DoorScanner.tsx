"use client";

import { Logo } from "@/components/ui/Logo";
import { signal, unlockAudio, type Cue } from "@/lib/feedback";
import { digitsOf, formatCode } from "@/lib/ticket";
import { cn } from "@/lib/utils";
import jsQR from "jsqr";
import { CameraOff, CircleCheck, CircleX, Clock, Loader2, ScanLine, Volume2, VolumeX, WifiOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type Tone = "ok" | "warn" | "bad";
type Shown = { tone: Tone; title: string; body: string; n: number };
type Api = { result?: string; name?: string; at?: number };

const time = (ms?: number) => (ms ? new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "");

function describe(r: Api): { tone: Tone; title: string; body: string; cue: Cue } {
  const name = r.name || "";
  switch (r.result) {
    case "ok": return { tone: "ok", title: "Verified", body: name, cue: "ok" };
    case "already": return { tone: "warn", title: "Already checked in", body: `${name}${r.at ? ` · in at ${time(r.at)}` : ""}`, cue: "already" };
    case "pending": return { tone: "warn", title: "Not approved yet", body: `${name} is still waiting for approval. Send them to the organizer.`, cue: "wrong" };
    case "rejected": return { tone: "bad", title: "Not allowed in", body: `${name}'s registration was rejected.`, cue: "wrong" };
    case "closed": return { tone: "bad", title: "Check-in is closed", body: "This event isn't open for check-in right now.", cue: "wrong" };
    case "link-off": return { tone: "bad", title: "This link was turned off", body: "Ask the organizer for a new door link.", cue: "wrong" };
    default: return { tone: "bad", title: "Wrong code", body: "This isn't a valid ticket for this event.", cue: "wrong" };
  }
}

/** Public door scanner: opened from a door link, no sign-in. The last result stays on screen until the next scan. */
export function DoorScanner({ code }: { code: string }) {
  const [info, setInfo] = useState<{ name: string; open: boolean } | "invalid" | null>(null);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const [camera, setCamera] = useState<"starting" | "on" | "blocked">("starting");
  const [online, setOnline] = useState(true);
  const [sound, setSound] = useState(true);
  const [manual, setManual] = useState("");
  const [sending, setSending] = useState(false);
  const soundRef = useRef(true);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const busy = useRef(false);
  const last = useRef({ text: "", at: 0 });
  const count = useRef(0);

  useEffect(() => { soundRef.current = sound; }, [sound]);

  useEffect(() => {
    let on = true;
    fetch(`/api/door?code=${encodeURIComponent(code)}`)
      .then(async (r) => (r.ok ? ((await r.json()) as { name: string; open: boolean }) : "invalid" as const))
      .catch(() => "invalid" as const)
      .then((v) => on && setInfo(v));
    return () => { on = false; };
  }, [code]);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);

  const show = useCallback((tone: Tone, title: string, body: string, cue: Cue) => {
    setShown({ tone, title, body, n: ++count.current });
    signal(cue, { sound: soundRef.current, vibrate: true });
  }, []);

  const send = useCallback(async (value: string) => {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    try {
      if (!navigator.onLine) throw new Error("offline");
      const res = await fetch("/api/door", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "scan", code, value }) });
      const data = (await res.json().catch(() => ({}))) as Api & { error?: string };
      if (!res.ok) show("bad", "Something went wrong", data.error || "The server had a problem. Scan again.", "wrong");
      else { const d = describe(data); show(d.tone, d.title, d.body, d.cue); }
    } catch {
      show("bad", "No internet connection", "This scan was NOT saved. Reconnect and scan again.", "offline");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }, [code, show]);

  // Camera
  useEffect(() => {
    if (!started) return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const tick = () => {
      const v = video.current, c = canvas.current;
      if (stopped || !v || !c) return;
      if (v.readyState >= 2 && v.videoWidth && !busy.current) {
        const w = 480, h = Math.round((v.videoHeight / v.videoWidth) * w);
        c.width = w; c.height = h;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(v, 0, 0, w, h);
          const q = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
          // The same code held in frame is ignored for 3 seconds.
          if (q?.data && (q.data !== last.current.text || Date.now() - last.current.at > 3000)) {
            last.current = { text: q.data, at: Date.now() };
            void send(q.data);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const media = navigator.mediaDevices;
    if (!media) setTimeout(() => setCamera("blocked"), 0);
    else media.getUserMedia({ video: { facingMode: "environment" }, audio: false }).then(
      async (s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => undefined); }
        setCamera("on");
        raf = requestAnimationFrame(tick);
      },
      () => setCamera("blocked"),
    );
    return () => { stopped = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, [started, send]);

  const submitManual = (e: React.FormEvent) => {
    e.preventDefault();
    const d = digitsOf(manual);
    if (d.length !== 8) return show("bad", "Wrong code", "Type the guest's 8-digit code.", "wrong");
    void send(d);
    setManual("");
  };

  if (info === null) return <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading"><Loader2 className="size-5 animate-spin text-muted" /></div>;
  if (info === "invalid") {
    return (
      <div className="grid min-h-dvh place-items-center px-6 text-center">
        <div><CircleX className="mx-auto size-9 text-red-600" /><p className="display mt-4 text-[1.5rem]">This link isn&apos;t active</p><p className="mt-2 text-[13px] text-muted">It may have been turned off. Ask the organizer for a new door link.</p></div>
      </div>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-8 pt-5">
      <header className="flex items-center justify-between">
        <Logo />
        <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={!sound} aria-label={sound ? "Mute sounds" : "Turn sounds on"} className="grid size-10 place-items-center rounded-lg border border-line bg-white">
          {sound ? <Volume2 className="size-[18px]" /> : <VolumeX className="size-[18px] text-muted" />}
        </button>
      </header>
      <h1 className="display mt-6 text-[1.5rem] [overflow-wrap:anywhere]">{info.name || "Check-in"}</h1>
      <p className="mt-1 text-[13px] text-muted">{info.open ? "Scan each guest's QR code." : "Check-in isn't open for this event right now."}</p>

      {!online && (
        <p role="alert" className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700"><WifiOff className="size-4 shrink-0" /> You&apos;re offline. Scans won&apos;t work until you reconnect.</p>
      )}

      {!started ? (
        <button type="button" onClick={() => { unlockAudio(); setStarted(true); }} className="mt-6 flex h-14 items-center justify-center gap-2.5 rounded-xl bg-navy text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] transition active:scale-[0.98]">
          <ScanLine className="size-5" /> Start scanning
        </button>
      ) : (
        <div className="relative mt-6 aspect-square overflow-hidden rounded-2xl bg-night">
          <video ref={video} muted playsInline className="size-full object-cover" />
          <canvas ref={canvas} className="hidden" />
          {camera === "starting" && <div className="absolute inset-0 grid place-items-center text-white/70"><Loader2 className="size-6 animate-spin" /></div>}
          {camera === "blocked" && <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/80"><div><CameraOff className="mx-auto size-8" /><p className="mt-3 text-sm font-semibold">Camera unavailable</p><p className="mt-1 text-[12.5px] text-white/60">Allow camera access in your browser, or type the guest&apos;s code below.</p></div></div>}
          {camera === "on" && <div aria-hidden className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/80" />}
          {sending && <div className="absolute inset-x-0 bottom-3 grid place-items-center"><Loader2 className="size-5 animate-spin text-white" /></div>}
        </div>
      )}

      {/* The last result stays until the next scan, whether it was a success, a warning or an error. */}
      <div aria-live="assertive" className="mt-4 min-h-24">
        {shown && (
          <div key={shown.n} className={cn("flex items-start gap-3 rounded-2xl p-4", shown.tone === "ok" ? "bg-emerald-50 text-emerald-800" : shown.tone === "warn" ? "bg-amber-50 text-amber-800" : "bg-red-50 text-red-800")}>
            {shown.tone === "ok" ? <CircleCheck className="mt-0.5 size-6 shrink-0" /> : shown.tone === "warn" ? <Clock className="mt-0.5 size-6 shrink-0" /> : <CircleX className="mt-0.5 size-6 shrink-0" />}
            <div className="min-w-0"><p className="text-[17px] font-bold">{shown.title}</p><p className="mt-0.5 text-[14px] [overflow-wrap:anywhere]">{shown.body}</p></div>
          </div>
        )}
      </div>

      <form onSubmit={submitManual} className="mt-auto pt-6">
        <label htmlFor="manual" className="text-[13px] font-semibold">Or type the guest&apos;s code</label>
        <div className="mt-2 flex gap-2">
          <input id="manual" inputMode="numeric" autoComplete="off" placeholder="4829 1037" value={manual} onChange={(e) => setManual(formatCode(digitsOf(e.target.value).slice(0, 8)))} className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-white px-3.5 font-mono text-lg tracking-widest outline-none focus:border-navy focus:ring-4 focus:ring-navy/10" />
          <button type="submit" disabled={sending} onClick={() => unlockAudio()} className="h-12 rounded-lg bg-navy px-5 text-[14px] font-semibold text-white active:scale-[0.97] disabled:opacity-60">Check in</button>
        </div>
      </form>
    </main>
  );
}