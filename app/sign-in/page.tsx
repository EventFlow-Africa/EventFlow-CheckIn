import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign in — EventFlow Check-in",
  description: "Sign in to manage your events, registrations and attendance.",
};

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back." subtitle="Every arrival starts here." footnote="Organizers only. Attendees never need an account.">
      <SignInForm />
    </AuthShell>
  );
}
