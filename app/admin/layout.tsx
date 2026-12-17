import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { RequireVerifiedUser } from "@/components/auth/RequireVerifiedUser";

export const metadata: Metadata = { title: "Staff panel — EventFlow Check-in", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <RequireVerifiedUser>{children}</RequireVerifiedUser>
    </AuthProvider>
  );
}