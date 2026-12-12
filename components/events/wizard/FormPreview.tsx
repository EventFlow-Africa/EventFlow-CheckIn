"use client";

import { Modal } from "@/components/dashboard/Modal";
import { DEFAULT_FIELDS, type CustomField } from "@/lib/event-form";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { TextInput, Select } from "../fields";

type Props = { open: boolean; onClose: () => void; eventName: string; fields: CustomField[]; successMessage: string };

/** Lets the organizer try the attendee form, including the success message, without saving anything. */
export function FormPreview({ open, onClose, eventName, fields, successMessage }: Props) {
  const [sent, setSent] = useState(false);
  const close = () => {
    onClose();
    setTimeout(() => setSent(false), 300);
  };

  return (
    <Modal open={open} onClose={close} title={eventName.trim() || "Your event"} description="Preview of your registration form">
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 rounded-xl bg-emerald-50 p-6 text-center">
            <CircleCheck className="mx-auto size-9 text-emerald-600" />
            <p className="mt-3 text-sm font-semibold text-emerald-800">{successMessage.trim() || "Your registration has been received."}</p>
            <button type="button" onClick={() => setSent(false)} className="mt-4 text-[13px] font-semibold text-navy hover:underline">Try again</button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="mt-5 space-y-4">
            {DEFAULT_FIELDS.map((f, i) => (
              <label key={f} className="block text-[13px] font-semibold">
                {f}
                <TextInput required className="mt-1.5 font-normal" type={i === 1 ? "email" : i === 2 ? "tel" : "text"} />
              </label>
            ))}
            {fields.map((f) => (
              <div key={f.id} className="text-[13px] font-semibold">
                {f.type === "checkbox" ? (
                  <label className="flex items-center gap-2.5 font-normal"><input type="checkbox" required={f.required} className="size-4 accent-navy" /> {f.label}{f.required && " *"}</label>
                ) : (
                  <label className="block">
                    {f.label}{f.required && " *"}
                    {f.type === "dropdown" ? (
                      <Select required={f.required} className="mt-1.5 font-normal" defaultValue="">
                        <option value="" disabled>Select…</option>
                        {f.options.split(",").map((o) => o.trim()).filter(Boolean).map((o) => <option key={o}>{o}</option>)}
                      </Select>
                    ) : (
                      <TextInput required={f.required} className="mt-1.5 font-normal" type={f.type} />
                    )}
                  </label>
                )}
              </div>
            ))}
            <button type="submit" className="h-11 w-full rounded-lg bg-navy text-sm font-semibold text-white transition hover:bg-navy-deep active:scale-[0.99]">Register</button>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  );
}