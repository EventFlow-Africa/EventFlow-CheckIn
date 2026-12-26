"use client";

import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { LINKS } from "@/lib/content";
import { useCredits } from "@/hooks/useCredits";
import { INITIAL_DRAFT, STEPS, validateForPublish, validateStep, type Errors, type EventDraft } from "@/lib/event-form";
import { createEvent, dbErrorMessage, setEventState, updateEvent } from "@/lib/events-db";
import { useAuth } from "@/components/auth/AuthProvider";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Stepper } from "./Stepper";
import { StepAccess } from "./StepAccess";
import { StepDetails } from "./StepDetails";
import { StepForm } from "./StepForm";
import { StepRegistration } from "./StepRegistration";
import { StepReview } from "./StepReview";

type Busy = "idle" | "draft" | "publish" | "done";

type EditProps = { eventId: string; initial: EventDraft; status: "draft" | "published"; registered: number };

/** Creates an event, or edits an existing one when `edit` is given. */
export function CreateEventWizard({ edit }: { edit?: EditProps }) {
  const router = useRouter();
  const { notify } = useDashboard();
  const { allowance: credits } = useCredits();
  const { user } = useAuth();
  const shake = useAnimationControls();
  const body = useRef<HTMLDivElement>(null);

  const [draft, setDraft] = useState<EventDraft>(edit?.initial ?? INITIAL_DRAFT);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(edit ? STEPS.length - 1 : 0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<Busy>("idle");

  const set = useCallback(<K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => (e[key as string] ? { ...e, [key as string]: "" } : e));
  }, []);

  // After a failed validation, move focus to the first invalid control.
  const hasErrors = Object.values(errors).some(Boolean);
  useEffect(() => {
    if (!hasErrors) return;
    const id = requestAnimationFrame(() => body.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    return () => cancelAnimationFrame(id);
  }, [hasErrors, step, errors]);

  const fail = (e: Errors) => {
    setErrors(e);
    void shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
  };

  const goTo = (next: number) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
    setReached((r) => Math.max(r, next));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    const e = validateStep(step, draft, credits);
    if (Object.keys(e).length) return fail(e);
    setErrors({});
    goTo(step + 1);
  };

  const finish = async (mode: "draft" | "publish") => {
    if (mode === "draft") {
      const e = validateStep(0, draft, credits);
      if (e.name) {
        goTo(0);
        return fail({ name: e.name });
      }
    } else {
      const { errors: e, step: at } = validateForPublish(draft, credits);
      if (Object.keys(e).length) {
        notify("Fix the highlighted fields to publish.");
        if (at !== step) goTo(at);
        return fail(e);
      }
    }
    if (!user) return notify("Your session expired. Please sign in again.");
    if (edit && Number(draft.capacity) < edit.registered) {
      goTo(1);
      notify(`${edit.registered} people have already registered.`);
      return fail({ capacity: `Capacity can't be lower than the ${edit.registered} people already registered.` });
    }
    setBusy(mode);
    let id = edit?.eventId ?? "";
    try {
      if (edit) {
        await updateEvent(edit.eventId, draft);
        if (mode === "publish" && edit.status === "draft") await setEventState(edit.eventId, { status: "published" });
      } else {
        id = await createEvent(user.uid, draft, mode === "draft" ? "draft" : "published");
      }
    } catch (err) {
      setBusy("idle");
      notify(err instanceof Error && !("code" in err) ? err.message : dbErrorMessage(err));
      return;
    }
    setBusy("done");
    notify(edit ? (mode === "publish" && edit.status === "draft" ? "Event published." : "Changes saved.") : mode === "draft" ? "Draft saved." : "Event published.");
    setTimeout(() => router.push(`${LINKS.events}/${id}`), 600);
  };

  const last = step === STEPS.length - 1;
  const working = busy !== "idle";
  const props = { draft, set, errors };

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-14 pt-8 sm:px-6 lg:px-9">
      <PageHeader
        title={edit ? "Edit event" : "Create an Event"}
        subtitle={edit ? "Changes apply to your registration page straight away." : "Registration, access and every arrival."}
        aside={<span className="rounded-md bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-muted ring-1 ring-line">Standalone event</span>}
      />

      <div className="mt-8">
        <Stepper current={step} reached={reached} onSelect={(i) => { setErrors({}); goTo(i); }} />
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <motion.div className="h-full rounded-full bg-navy" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 24 }} />
      </div>

      <motion.form
        animate={shake}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (working) return;
          if (last) void finish("publish");
          else next();
        }}
        className="mt-8"
      >
        <div ref={body}>
          <h2 className="text-[1.45rem] font-semibold tracking-tight">{STEPS[step].label}</h2>
          <div className="mt-7 min-h-[320px]">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={step}
                custom={dir}
                initial={{ opacity: 0, x: dir * 36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -36 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                {step === 0 && <StepDetails {...props} />}
                {step === 1 && <StepRegistration {...props} credits={credits} />}
                {step === 2 && <StepForm {...props} />}
                {step === 3 && <StepAccess {...props} />}
                {step === 4 && <StepReview draft={draft} onEdit={(s) => goTo(s)} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          {step === 0 ? (
            <Link href={edit ? `${LINKS.events}/${edit.eventId}` : LINKS.events} className="group flex items-center gap-2 px-2 text-[14px] text-muted transition hover:text-ink">
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" /> Back
            </Link>
          ) : (
            <button type="button" onClick={() => { setErrors({}); goTo(step - 1); }} disabled={working} className="group flex items-center gap-2 px-2 text-[14px] text-muted transition hover:text-ink">
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" /> Back
            </button>
          )}
          <div className="flex gap-3">
            {(!edit || edit.status === "draft") && <button type="button" onClick={() => finish("draft")} disabled={working} className="flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[14px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98] disabled:opacity-60">
              {busy === "draft" ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save draft
            </button>}
            <button
              type="submit"
              disabled={working}
              className={cn(
                "group flex h-11 items-center gap-2 rounded-lg px-5 text-[14px] font-semibold text-white transition-all active:scale-[0.98]",
                busy === "done" ? "bg-emerald-600" : "bg-navy shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] hover:-translate-y-0.5 hover:bg-navy-deep",
              )}
            >
              {busy === "publish" ? (
                <><Loader2 className="size-4 animate-spin" /> {edit?.status === "published" ? "Saving…" : "Publishing…"}</>
              ) : busy === "done" ? (
                <><Check className="size-4" /> Done</>
              ) : (
                <>{last ? (edit?.status === "published" ? "Save changes" : "Publish event") : "Next"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></>
              )}
            </button>
          </div>
        </div>
      </motion.form>
    </div>
  );
}