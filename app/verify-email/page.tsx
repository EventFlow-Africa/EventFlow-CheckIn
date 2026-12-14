import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailView } from "@/components/auth/VerifyEmailView";

export const metadata: Metadata = {
  title: "Verify your email — EventFlow Check-in",
  robots: { index: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthShell title="Verify your email" subtitle="One last step before your dashboard." footnote="Organizers only. Attendees never need an account.">
      <VerifyEmailView />
    </AuthShell>
  );
}