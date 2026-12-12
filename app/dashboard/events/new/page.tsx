import type { Metadata } from "next";
import { CreateEventWizard } from "@/components/events/wizard/CreateEventWizard";

export const metadata: Metadata = { title: "Create an Event" };

export default function NewEventPage() {
  return <CreateEventWizard />;
}