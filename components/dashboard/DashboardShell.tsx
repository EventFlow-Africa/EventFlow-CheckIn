import type { ReactNode } from "react";
import { DashboardProvider } from "./DashboardProvider";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <DashboardProvider>
      <div className="min-h-screen bg-[#fbfbfc]">
        <Sidebar />
        <div className="lg:pl-[212px]">
          <Topbar />
          <main className="overflow-x-clip">{children}</main>
        </div>
      </div>
    </DashboardProvider>
  );
}