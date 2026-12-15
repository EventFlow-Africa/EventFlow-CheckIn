"use client";

import { Modal } from "@/components/dashboard/Modal";
import { AlreadyCheckedIn, dbErrorMessage, setCheckedIn } from "@/lib/events-db";
import type { Registration } from "@/lib/registration";
import { scanOutcome, type ScanOutcome } from "@/lib/ticket";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import jsQR from "jsqr";
import { CameraOff, CircleCheck, CircleX, Clock, Loader2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type Result = { tone: "ok" | "warn" | "bad"; title: string; body: string };

const describe = (o: ScanOutcome): Result | null => {
  switch (o.kind) {
    case "unknown": return { tone: "bad", title: "Not a ticket for this event", body: "This code isn't recognised here." };
    case "rejected": return { tone: "bad", title: "Registration was rejected", body: `${o.reg.name} isn't allowed in.` };
    case "pending": return { tone: "warn", title: "Not approved yet", body: `${o.reg.name} is still waiting for approval. Approve them in Access first.` };
    case "already": return { tone: "warn", title: "Already checked in", body: `${o.reg.name} was checked in at ${new Date(o.reg.checkedInAt ?? 0).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.` };
    default: return null;
  }
};

/** Camera scanner. Looks up each QR in the already-loaded registrations, so a scan needs no network read. */
export function ScannerModal({ open, onClose, eventId, rows }: { open: boolean; onClose: () => void; eventId: string; rows: Registration[] }) {
  return (
    <Modal open={open} onClose={onClose} title="Scan tickets" description="Point the camera at an attendee's QR code.">
      {open && <Scanner eventId={eventId} rows={rows} />}
    </Modal>
  );
}

function Scanner({ eventId, rows }: { eventId: string; rows: Registration[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rowsRef = useRef(rows);
  const busy = useRef(false);
  const last = useRef({ text: "", at: 0 });
  const [camera, setCamera] = useState<"starting" | "on" | "blocked">("starting");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => { rowsRef.current = rows; }, [rows]);

  const handle = useCallback(async (text: string) => {
    const out = scanOutcome(rowsRef.current, text);
    const bad = describe(out);
    if (bad) return setResult(bad);
    if (out.kind !== "ok") return;
    busy.current = true;
    try {
      await setCheckedIn(eventId, out.reg.id, true);
      setResult({ tone: "ok", title: "Checked in", body: out.reg.name });
    } catch (err) {
      setResult(err instanceof AlreadyCheckedIn ? { tone: "warn", title: "Already checked in", body: out.reg.name } : { tone: "bad", title: "Couldn't check in", body: err instanceof Error && !("code" in err) ? err.message : dbErrorMessage(err) });
    } finally {
      busy.current = false;
    }
  }, [eventId]);

  useEffect(() => {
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
          const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
          // Ignore the same code for 3 seconds so one ticket held in frame isn't processed repeatedly.
          if (code?.data && (code.data !== last.current.text || Date.now() - last.current.at > 3000)) {
            last.current = { text: code.data, at: Date.now() };
            void handle(code.data);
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

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [handle]);

  return (
    <div className="mt-5">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-night">
        <video ref={video} muted playsInline className="size-full object-cover" />
        <canvas ref={canvas} className="hidden" />
        {camera === "starting" && <div className="absolute inset-0 grid place-items-center text-white/70"><Loader2 className="size-6 animate-spin" /></div>}
        {camera === "blocked" && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/80">
            <div><CameraOff className="mx-auto size-8" /><p className="mt-3 text-sm font-semibold">Camera unavailable</p><p className="mt-1 text-[12.5px] text-white/60">Allow camera access in your browser, or close this and use the search list to check people in.</p></div>
          </div>
        )}
        {camera === "on" && <div aria-hidden className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/80" />}
      </div>

      <div aria-live="polite" className="mt-4 min-h-20">
        <AnimatePresence mode="wait" initial={false}>
          {result && (
            <motion.div key={result.title + result.body} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn("flex items-start gap-3 rounded-xl p-4", result.tone === "ok" ? "bg-emerald-50 text-emerald-800" : result.tone === "warn" ? "bg-amber-50 text-amber-800" : "bg-red-50 text-red-800")}>
              {result.tone === "ok" ? <CircleCheck className="mt-0.5 size-5 shrink-0" /> : result.tone === "warn" ? <Clock className="mt-0.5 size-5 shrink-0" /> : <CircleX className="mt-0.5 size-5 shrink-0" />}
              <div className="min-w-0 flex-1"><p className="text-sm font-bold">{result.title}</p><p className="mt-0.5 text-[13px] [overflow-wrap:anywhere]">{result.body}</p></div>
              <button type="button" aria-label="Clear result" onClick={() => { setResult(null); last.current = { text: "", at: 0 }; }} className="grid size-7 place-items-center rounded-md hover:bg-black/5"><RotateCcw className="size-3.5" /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}