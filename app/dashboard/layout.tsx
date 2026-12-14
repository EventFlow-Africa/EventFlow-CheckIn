import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { RequireVerifiedUser } from "@/components/auth/RequireVerifiedUser";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: { default: "Workspace — EventFlow Check-in", template: "%s — EventFlow Check-in" },
  robots: { index: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <RequireVerifiedUser>
        <DashboardShell>{children}</DashboardShell>
      </RequireVerifiedUser>
    </AuthProvider>
  );
}