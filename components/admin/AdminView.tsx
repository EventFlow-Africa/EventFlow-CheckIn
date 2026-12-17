"use client";

import { Logo } from "@/components/ui/Logo";
import { LINKS } from "@/lib/content";
import { getFirebaseAuth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { Ban, CircleCheck, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Overview = { users: number; events: number; published: number; suspended: number; registrations: number; checkedIn: number; revenue: number; purchases: number };
type AUser = { uid: string; email: string; name: string; verified: boolean; disabled: boolean; createdAt: number | null; lastSignIn: number | null; events: number; isAdmin: boolean };
type AEvent = { id: string; name: string; ownerId: string; ownerEmail: string; status: string; suspended: boolean; access: string; registered: number; checkedIn: number; capacity: string; createdAt: number | null };
type Payment = { id: string; ownerId: string; credits: number; amount: number; status: string; createdAt: number | null };

const TABS = ["Overview", "Users", "Events", "Payments"] as const;
type Tab = (typeof TABS)[number];

const naira = (n: number) => `₦${n.toLocaleString("en-US")}`;
const day = (ms: number | null) => (ms ? new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

async function call<T>(init: { view?: string; body?: object }): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const token = await getFirebaseAuth()?.currentUser?.getIdToken();
  if (!token) return { ok: false, status: 401, error: "Please sign in again." };
  const res = await fetch(init.body ? "/api/admin" : `/api/admin?view=${init.view}`, {
    method: init.body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
  }).catch(() => null);
  if (!res) return { ok: false, status: 0, error: "You appear to be offline." };
  const data = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, data: data as T } : { ok: false, status: res.status, error: (data as { error?: string }).error ?? "Something went wrong." };
}

/** Loads one view of the panel. `reload` refreshes it in place, without flashing the skeleton. */
function useView<T>(view: string) {
  const [state, setState] = useState<{ data: T | null; error: string; loading: boolean }>({ data: null, error: "", loading: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    void call<T>({ view }).then((r) => live && setState(r.ok ? { data: r.data, error: "", loading: false } : { data: null, error: r.error, loading: false }));
    return () => { live = false; };
  }, [view, n]);
  return { ...state, reload: () => setN((x) => x + 1) };
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="display mt-2 text-[1.6rem] tabular-nums">{typeof value === "number" ? value.toLocaleString("en-US") : value}</p>
    </div>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone: "green" | "red" | "grey" | "amber" }) {
  const t = { green: "bg-emerald-50 text-emerald-700", red: "bg-red-50 text-red-700", grey: "bg-surface text-muted", amber: "bg-amber-50 text-amber-700" }[tone];
  return <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", t)}>{children}</span>;
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-line bg-white px-6 py-10 text-center text-[13px] text-muted">{text}</p>;
}

function Search_({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative block max-w-md">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10" />
    </label>
  );
}

function ActionButton({ danger, busy, onClick, children }: { danger?: boolean; busy?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" disabled={busy} onClick={onClick} className={cn("flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-semibold transition active:scale-[0.97] disabled:opacity-50", danger ? "border-red-200 text-red-700 hover:bg-red-50" : "border-line hover:bg-surface")}>
      {busy ? <Loader2 className="size-3.5 animate-spin" /> : danger ? <Ban className="size-3.5" /> : <CircleCheck className="size-3.5" />} {children}
    </button>
  );
}

function OverviewTab() {
  const { data, error, loading } = useView<Overview>("overview");
  if (loading) return <Skeleton />;
  if (error || !data) return <ErrorBox text={error} />;
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Stat label="Organizers" value={data.users} />
      <Stat label="Events" value={data.events} />
      <Stat label="Live events" value={data.published} />
      <Stat label="Suspended events" value={data.suspended} />
      <Stat label="Registrations" value={data.registrations} />
      <Stat label="Checked in" value={data.checkedIn} />
      <Stat label="Purchases" value={data.purchases} />
      <Stat label="Revenue" value={naira(data.revenue)} />
    </div>
  );
}

function UsersTab({ onToast }: { onToast: (m: string) => void }) {
  const { data, error, loading, reload } = useView<{ users: AUser[] }>("users");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  if (loading) return <Skeleton />;
  if (error || !data) return <ErrorBox text={error} />;
  const rows = data.users.filter((u) => `${u.email} ${u.name}`.toLowerCase().includes(q.trim().toLowerCase()));

  const toggle = async (u: AUser) => {
    if (!u.disabled && !confirm(`Suspend ${u.email}? They won't be able to sign in.`)) return;
    setBusy(u.uid);
    const r = await call({ body: { action: "suspendUser", id: u.uid, value: !u.disabled } });
    setBusy("");
    onToast(r.ok ? (u.disabled ? "Organizer restored." : "Organizer suspended.") : r.error);
    if (r.ok) reload();
  };

  return (
    <div className="space-y-4">
      <Search_ value={q} onChange={setQ} placeholder="Search by name or email" />
      {rows.length === 0 ? <Empty text="No organizers match." /> : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white shadow-sm">
          {rows.map((u) => (
            <li key={u.uid} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold">{u.name || u.email || u.uid}</p>
                <p className="mt-0.5 truncate text-[12.5px] text-muted">{u.email} · joined {day(u.createdAt)} · {u.events} event{u.events === 1 ? "" : "s"}</p>
              </div>
              <div className="flex items-center gap-2">
                {u.isAdmin && <Badge tone="amber">Admin</Badge>}
                {!u.verified && <Badge tone="grey">Unverified</Badge>}
                {u.disabled && <Badge tone="red">Suspended</Badge>}
                {!u.isAdmin && <ActionButton danger={!u.disabled} busy={busy === u.uid} onClick={() => void toggle(u)}>{u.disabled ? "Restore" : "Suspend"}</ActionButton>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EventsTab({ onToast }: { onToast: (m: string) => void }) {
  const { data, error, loading, reload } = useView<{ events: AEvent[] }>("events");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  if (loading) return <Skeleton />;
  if (error || !data) return <ErrorBox text={error} />;
  const rows = data.events.filter((e) => `${e.name} ${e.ownerEmail}`.toLowerCase().includes(q.trim().toLowerCase()));

  const toggle = async (e: AEvent) => {
    if (!e.suspended && !confirm(`Suspend "${e.name}"? Its registration page will stop working.`)) return;
    setBusy(e.id);
    const r = await call({ body: { action: "suspendEvent", id: e.id, value: !e.suspended } });
    setBusy("");
    onToast(r.ok ? (e.suspended ? "Event restored." : "Event suspended.") : r.error);
    if (r.ok) reload();
  };

  return (
    <div className="space-y-4">
      <Search_ value={q} onChange={setQ} placeholder="Search by event or organizer email" />
      {rows.length === 0 ? <Empty text="No events match." /> : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-white shadow-sm">
          {rows.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold">{e.name || "Untitled event"}</p>
                <p className="mt-0.5 truncate text-[12.5px] text-muted">{e.ownerEmail || e.ownerId} · {e.registered}{e.capacity ? ` / ${e.capacity}` : ""} registered · {e.checkedIn} checked in · {day(e.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                {e.suspended ? <Badge tone="red">Suspended</Badge> : <Badge tone={e.status === "published" ? "green" : "grey"}>{e.status || "draft"}</Badge>}
                <ActionButton danger={!e.suspended} busy={busy === e.id} onClick={() => void toggle(e)}>{e.suspended ? "Restore" : "Suspend"}</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PaymentsTab() {
  const { data, error, loading } = useView<{ payments: Payment[] }>("payments");
  if (loading) return <Skeleton />;
  if (error || !data) return <ErrorBox text={error} />;
  if (data.payments.length === 0) return <Empty text="No payments yet. Purchases will appear here once online payment is switched on." />;
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-white shadow-sm">
      {data.payments.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div><p className="text-[14px] font-semibold">{p.credits.toLocaleString("en-US")} credits · {naira(p.amount)}</p><p className="mt-0.5 text-[12.5px] text-muted">{p.ownerId} · {day(p.createdAt)}</p></div>
          <Badge tone={p.status === "paid" ? "green" : "grey"}>{p.status || "pending"}</Badge>
        </li>
      ))}
    </ul>
  );
}

function Skeleton() {
  return <div role="status" aria-label="Loading" className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-line/70" />)}</div>;
}
function ErrorBox({ text }: { text: string }) {
  return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-[13px] text-red-700">{text || "Couldn't load this."}</p>;
}

export function AdminView() {
  const [access, setAccess] = useState<"checking" | "yes" | "no">("checking");
  const [tab, setTab] = useState<Tab>("Overview");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let live = true;
    void call<{ email: string }>({ view: "me" }).then((r) => live && setAccess(r.ok ? "yes" : "no"));
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  if (access === "checking") return <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading"><Loader2 className="size-5 animate-spin text-muted" /></div>;
  if (access === "no") {
    // Same page a mistyped address shows: the panel doesn't announce itself to non-staff.
    return (
      <div className="grid min-h-dvh place-items-center px-6 text-center">
        <div><p className="display text-[2rem]">Page not found</p><Link href={LINKS.dashboard} className="mt-4 inline-block text-[13px] font-semibold text-navy underline">Go to your workspace</Link></div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1000px] items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3"><Logo /><span className="rounded-md bg-navy px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white">Staff</span></div>
          <Link href={LINKS.dashboard} className="text-[13px] font-semibold text-navy hover:underline">Workspace</Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1000px] px-4 pb-14 pt-8 sm:px-6">
        <h1 className="display text-[1.85rem]">Staff panel</h1>
        <div role="tablist" aria-label="Sections" className="mt-6 flex gap-1 overflow-x-auto border-b border-line">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={cn("-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-[13.5px] font-semibold transition", tab === t ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink")}>{t}</button>
          ))}
        </div>
        <div className="mt-6" role="tabpanel">
          {tab === "Overview" && <OverviewTab />}
          {tab === "Users" && <UsersTab onToast={setToast} />}
          {tab === "Events" && <EventsTab onToast={setToast} />}
          {tab === "Payments" && <PaymentsTab />}
        </div>
      </main>
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-navy px-4 py-2.5 text-[13px] font-semibold text-white shadow-lg">{toast}</div>}
    </div>
  );
}