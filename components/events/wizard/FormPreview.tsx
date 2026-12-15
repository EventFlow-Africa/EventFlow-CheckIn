"use client";

import { Modal } from "@/components/dashboard/Modal";
import type { CustomField } from "@/lib/event-form";
import { RegistrationForm } from "../RegistrationForm";

type Props = { open: boolean; onClose: () => void; eventName: string; fields: CustomField[]; successMessage: string };

/** Lets the organizer try the attendee form, including validation and the success message, without saving anything. */
export function FormPreview({ open, onClose, eventName, fields, successMessage }: Props) {
  return (
    <Modal open={open} onClose={onClose} title={eventName.trim() || "Your event"} description="Preview of your registration form. Nothing is saved.">
      <div className="mt-5">
        {open && <RegistrationForm fields={fields} successMessage={successMessage} allowAnother onSubmit={async () => ({ token: "0123456789abcdef0123456789abcdef", code: "48291037" })} />}
      </div>
    </Modal>
  );
}