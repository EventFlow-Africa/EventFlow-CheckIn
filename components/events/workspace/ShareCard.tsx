"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Link2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/** The public registration link with a copy button. */
export function ShareCard({ eventId, live }: { eventId: string; live: boolean }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = `${origin}/e/${eventId}`;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard can be blocked (insecure origin / permissions): select the text so Ctrl+C works.
      document.getElementById("share-url")?.focus();
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-center gap-2 text-[13px] font-semibold"><Link2 className="size-4 text-navy" /> Registration link</div>
      <p className="mt-1.5 text-[12.5px] text-muted">{live ? "Share this link anywhere. Anyone who has it can register." : "Publish the event to turn this link on."}</p>
      <div className="mt-4 flex gap-2">
        <input id="share-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Registration link" className={`h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-[13px] ${live ? "" : "text-muted"}`} />
        <button type="button" onClick={copy} disabled={!live} className="flex h-10 w-28 shrink-0 items-center justify-center gap-2 rounded-lg bg-navy text-[13px] font-semibold text-white transition hover:bg-navy-deep active:scale-[0.97] disabled:opacity-50">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={copied ? "c" : "n"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.12 }} className="flex items-center gap-2">
              {copied ? <><Check className="size-4" /> Copied</> : <><Copy className="size-4" /> Copy</>}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
}