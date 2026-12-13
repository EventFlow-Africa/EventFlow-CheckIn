import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset your password — EventFlow Check-in",
  description: "We'll send you a secure link to reset your EventFlow Check-in password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell wide title="Reset your password" subtitle="We'll send you a secure reset link." footnote="Organizers only. Attendees never need an account.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}