"use client";

import { REGISTRATION_SOURCES } from "@/lib/dashboard";
import { motion } from "framer-motion";
import { ArrowRight, FileSpreadsheet } from "lucide-react";
import { ImportCsvModal } from "@/components/events/ImportCsvModal";
import { useState } from "react";
import { Modal } from "./Modal";

export function ConnectEventModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [importing, setImporting] = useState(false);

  return (
    <>
    <Modal open={open && !importing} onClose={onClose} title="Connect an Event" description="Choose a registration source.">
      <ul className="mt-6">
        {REGISTRATION_SOURCES.map((source, i) => (
          <motion.li
            key={source.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 + i * 0.07 }}
            className="group -mx-2 flex items-center justify-between gap-4 rounded-lg border-b border-line px-2 py-4 transition-colors last:border-b-0 hover:bg-surface"
          >
            <div>
              <p className="text-sm font-semibold">{source.name}</p>
              <p className="mt-0.5 text-[13px] text-muted">{source.id === "forms" ? "Open an event, then use \"Connect EventFlow Forms\" on its Overview tab." : "Account connection is not available yet"}</p>
            </div>
            <span className="shrink-0 rounded-md bg-surface px-2 py-1 text-[11px] font-semibold text-muted ring-1 ring-line transition group-hover:bg-white">
              {source.id === "forms" ? "Per event" : "Not connected"}
            </span>
          </motion.li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setImporting(true)}
        className="group mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-card active:scale-[0.99]"
      >
        <FileSpreadsheet className="size-4" /> Import CSV into an event
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </button>
    </Modal>
    <ImportCsvModal open={open && importing} onClose={() => { setImporting(false); onClose(); }} />
    </>
  );
}