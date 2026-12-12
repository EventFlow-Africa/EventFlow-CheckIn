"use client";

import { CreditsPanel } from "@/components/dashboard/CreditsPanel";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { DemoControls } from "@/components/dashboard/DemoWorkspace";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { useSyncExternalStore } from "react";
import { EcosystemList } from "./EcosystemList";
import { ProfileForm } from "./ProfileForm";

export function SettingsView() {
  const { scenario, setScenario } = useDashboard();
  // The saved profile is only readable in the browser; remount the form once it is, so it starts from the saved values.
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-14 pt-8 sm:px-6 lg:px-9">
      <PageHeader title="Settings" subtitle="Workspace and EventFlow connections." />

      <section aria-labelledby="profile-title" className="mt-10">
        <h2 id="profile-title" className="text-[1.35rem] font-semibold tracking-tight">Organizer profile</h2>
        <ProfileForm key={String(hydrated)} />
      </section>

      <div className="mt-10 space-y-8">
        <CreditsPanel showHistory />
        <DemoControls scenario={scenario} onScenario={setScenario} onReset={() => setScenario("active")} />
      </div>

      <EcosystemList />
    </div>
  );
}