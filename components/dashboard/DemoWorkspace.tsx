"use client";

import { DEMO_SCENARIOS, IS_DEMO_ADMIN, type DashboardEvent, type ScenarioId } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { FlaskConical, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useDashboard } from "./DashboardProvider";
import { EventCard } from "./EventCard";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700", className)}>
      <FlaskConical className="size-3" /> Demo Mode
    </span>
  );
}

type DemoControlsProps = { scenario: ScenarioId; onScenario: (id: ScenarioId) => void; onReset: () => void };

/** Scenario picker + reset. Shared by the Overview demo section and Settings. */
export function DemoControls({ scenario, onScenario, onReset }: DemoControlsProps) {
  const { notify } = useDashboard();
  const [resetting, setResetting] = useState(false);

  const reset = () => {
    if (!IS_DEMO_ADMIN) return notify("Only demo administrators can reset the demo environment.");
    setResetting(true);
    setTimeout(() => {
      onReset();
      setResetting(false);
      notify("Demo environment reset.");
    }, 900);
  };

  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
      <DemoBadge />
      <h3 className="mt-3 text-[19px] font-semibold tracking-tight">Demo Controls</h3>
      <p className="mt-3 text-[13px] text-muted">Sample events and attendees are demo records only. Your real events are never changed.</p>

      <fieldset className="mt-5">
        <legend className="text-[12px] font-bold">Demo scenario</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {DEMO_SCENARIOS.map((s) => {
            const selected = s.id === scenario;
            return (
              <label
                key={s.id}
                className={cn(
                  "relative flex cursor-pointer items-start gap-3 rounded-lg border bg-white px-4 py-3 transition-colors hover:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-navy",
                  selected ? "border-transparent" : "border-line",
                )}
              >
                {selected && <motion.span layoutId="scenario-ring" className="absolute inset-0 rounded-lg border-[1.5px] border-navy" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <input type="radio" name="demo-scenario" value={s.id} checked={selected} onChange={() => onScenario(s.id)} className="peer sr-only" />
                <span className={cn("relative mt-1 grid size-3.5 shrink-0 place-items-center rounded-full border transition-colors", selected ? "border-navy" : "border-muted/50")}>
                  <AnimatePresence>{selected && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="size-1.5 rounded-full bg-navy" />}</AnimatePresence>
                </span>
                <span className="relative">
                  <span className="block text-[13px] font-semibold">{s.title}</span>
                  <span className="mt-0.5 block text-[12.5px] text-muted">{s.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={reset}
          aria-disabled={!IS_DEMO_ADMIN}
          disabled={resetting}
          className={cn(
            "flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-semibold text-white transition active:scale-[0.98]",
            IS_DEMO_ADMIN ? "bg-navy hover:bg-navy-deep" : "cursor-not-allowed bg-navy/55",
          )}
        >
          {resetting ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className={cn("size-4", IS_DEMO_ADMIN && "transition-transform hover:-rotate-90")} />}
          Reset Demo Environment
        </button>
        <p className="text-[12px] text-muted">Only demo administrators can reset the demo environment.</p>
      </div>
    </div>
  );
}

type DemoWorkspaceProps = DemoControlsProps & { events: DashboardEvent[] };

export function DemoWorkspace({ scenario, onScenario, onReset, events }: DemoWorkspaceProps) {
  return (
    <section aria-labelledby="demo-title" className="mt-16 border-t border-line pt-16">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="demo-title" className="text-[17px] font-bold tracking-tight">Demo workspace</h2>
        <DemoBadge />
      </div>
      <p className="mt-3 text-[13px] text-muted">Sample records for demonstrations. Codes such as PLC-0001 work again after every reset.</p>

      <div className="mt-5">
        <DemoControls scenario={scenario} onScenario={onScenario} onReset={onReset} />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {events.map((e, i) => (
          <EventCard key={e.id} event={e} index={i} />
        ))}
      </div>
    </section>
  );
}