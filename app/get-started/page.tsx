import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create your organizer account — EventFlow Check-in",
  description: "Create an organizer account and start with 50 free attendee credits.",
};

export default function GetStartedPage() {
  return (
    <AuthShell
      title="Create your organizer account"
      subtitle="Every arrival starts here."
      footnote="Organizers only. Attendees never need an account."
    >
      <SignUpForm />
    </AuthShell>
  );
}
