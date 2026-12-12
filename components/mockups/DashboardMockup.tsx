"use client";

import { Counter } from "@/components/ui/Counter";
import { Logo } from "@/components/ui/Logo";
import { cn, formatClock } from "@/lib/utils";
import { AnimatePresence, LayoutGroup, motion, useInView } from "framer-motion";
import { Activity, Bell, CalendarDays, Check, CheckCheck, LayoutGrid, Search, SlidersHorizontal, Ticket, Users, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Cat = "Regular" | "VIP" | "WVIP" | "Speakers & Sponsors";
type Arrival = { id: number; name: string; label: string; cat: Cat; time: string };

const TOTAL = 1200;
const CATS: { name: Cat; color: string }[] = [
  { name: "Regular", color: "#1a1a8a" },
  { name: "VIP", color: "#a3e635" },
  { name: "WVIP", color: "#e11d2e" },
  { name: "Speakers & Sponsors", color: "#b7791f" },
];
const INITIAL_COUNTS: Record<Cat, number> = { Regular: 560, VIP: 210, WVIP: 42, "Speakers & Sponsors": 35 };
const SEED: Arrival[] = [
  { id: 3, name: "John Doe", label: "VIP Access", cat: "VIP", time: "09:42" },
  { id: 2, name: "Amara Okafor", label: "Regular", cat: "Regular", time: "09:41" },
  { id: 1, name: "David Johnson", label: "Speaker", cat: "Speakers & Sponsors", time: "09:40" },
];
const POOL: Omit<Arrival, "id" | "time">[] = [
  { name: "Chidi Eze", label: "Regular", cat: "Regular" },
  { name: "Zainab Bello", label: "VIP Access", cat: "VIP" },
  { name: "Tunde Bakare", label: "Regular", cat: "Regular" },
  { name: "Ngozi Obi", label: "Speaker", cat: "Speakers & Sponsors" },
  { name: "Ibrahim Musa", label: "Regular", cat: "Regular" },
  { name: "Funke Alabi", label: "WVIP", cat: "WVIP" },
  { name: "Emeka Nwosu", label: "Regular", cat: "Regular" },
  { name: "Sade Coker", label: "VIP Access", cat: "VIP" },
];
const BARS = [110, 190, 320, 450, 530, 640, 700, 780, 880, 990, 1090, 1180];
const AXIS = ["1,200", "900", "600", "300", "0"];

const NAV: { label: string; icon: LucideIcon }[] = [
  { label: "Overview", icon: LayoutGrid },
  { label: "Events", icon: CalendarDays },
  { label: "Registrations", icon: Users },
  { label: "Settings", icon: SlidersHorizontal },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

type DashboardMockupProps = { live?: boolean; className?: string };

export function DashboardMockup({ live = false, className }: DashboardMockupProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "-15%" });
  const [nav, setNav] = useState("Overview");
  const [hoverBar, setHoverBar] = useState<number | null>(null);
  const [counts, setCounts] = useState(INITIAL_COUNTS);
  const [arrivals, setArrivals] = useState(SEED);
  const [bell, setBell] = useState(false);
  const cursor = useRef(0);

  useEffect(() => {
    if (!live || !inView) return;
    const timer = setInterval(() => {
      const n = cursor.current++;
      const next = POOL[n % POOL.length];
      setCounts((c) => ({ ...c, [next.cat]: c[next.cat] + 1 }));
      setArrivals((a) => [{ ...next, id: 100 + n, time: formatClock(9 * 60 + 43 + n) }, ...a].slice(0, 3));
      setBell(true);
      setTimeout(() => setBell(false), 1200);
    }, 3200);
    return () => clearInterval(timer);
  }, [live, inView]);

  const checked = Object.values(counts).reduce((a, b) => a + b, 0);
  const rate = (checked / TOTAL) * 100;

  const stats = [
    { label: "Total registrations", value: TOTAL, icon: Users, sub: "Future Leaders Conference", decimals: 0, suffix: "" },
    { label: "Checked in", value: checked, icon: CheckCheck, sub: "Future Leaders Conference", decimals: 0, suffix: "" },
    { label: "Yet to arrive", value: TOTAL - checked, icon: Ticket, sub: "Future Leaders Conference", decimals: 0, suffix: "" },
    { label: "Attendance rate", value: Number(rate.toFixed(1)), icon: Activity, sub: "of eligible registrations", decimals: 1, suffix: "%" },
  ];

  return (
    <div
      ref={rootRef}
      className={cn("relative flex overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-float", className)}
    >
      {/* Sidebar */}
      <aside className="hidden w-44 shrink-0 flex-col border-r border-line p-4 md:flex">
        <Logo size="sm" />
        <nav className="mt-7 flex flex-col gap-1">
          <LayoutGroup id={live ? "nav-live" : "nav-hero"}>
            {NAV.map(({ label, icon: Icon }) => (
              <button
                key={label}
                onClick={() => setNav(label)}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] font-medium transition-colors",
                  nav === label ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {nav === label && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-surface" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
                )}
                <Icon className={cn("relative size-3.5", nav === label && "text-navy")} />
                <span className="relative">{label}</span>
              </button>
            ))}
          </LayoutGroup>
        </nav>
        <div className="mt-auto flex items-center gap-2 pt-10 text-[10px] text-muted">
          <span className="grid size-6 place-items-center rounded-full bg-surface text-[8px] font-bold text-navy">FL</span>
          Future Leaders
        </div>
      </aside>

      {/* Main */}
      <div className="min-w-0 flex-1 bg-surface/60">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 text-[10px] md:px-5">
          <p className="flex items-center gap-2 text-muted">
            Workspace <span className="text-muted/50">›</span> <span className="font-medium text-ink">{nav}</span>
          </p>
          <div className="flex items-center gap-3 text-muted">
            <Search className="size-3.5" />
            <span className="relative">
              <Bell className="size-3.5" />
              <AnimatePresence>
                {bell && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-brand-red"
                  />
                )}
              </AnimatePresence>
            </span>
            <span className="grid size-6 place-items-center rounded-full bg-surface text-[8px] font-bold text-navy">JT</span>
          </div>
        </div>

        <div className="p-4 md:p-5">
          <AnimatePresence mode="wait">
            {nav === "Overview" ? (
              <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-muted">Your event, at a glance</p>
                    <h4 className="mt-1.5 text-[15px] font-bold">Future Leaders Conference</h4>
                  </div>
                  <span className="flex items-center gap-1.5 text-[9px] font-medium text-emerald-600">
                    <span className="relative flex size-1.5">
                      <span className="absolute inline-flex size-full animate-ping-slow rounded-full bg-emerald-400" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                    </span>
                    Check-in active
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
                  {stats.map((s) => (
                    <motion.div
                      key={s.label}
                      whileHover={{ y: -3 }}
                      className="rounded-xl border border-line bg-white p-3 transition-shadow hover:shadow-card"
                    >
                      <div className="flex items-center justify-between text-[8px] text-muted">
                        {s.label}
                        <s.icon className="size-3 text-navy" />
                      </div>
                      <p className="mt-2 text-xl font-extrabold tabular-nums md:text-[22px]">
                        <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} duration={live ? 0.6 : 1.8} />
                      </p>
                      <p className="mt-1 text-[7px] text-muted">{s.sub}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-3 grid gap-2.5 md:grid-cols-[1.7fr_1fr]">
                  <div className="rounded-xl border border-line bg-white p-4">
                    <div className="flex items-center justify-between text-[10px]">
                      <p className="font-bold">Attendance overview</p>
                      <p className="text-[8px] text-muted">Today</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <div className="flex h-32 flex-col justify-between pb-0.5 text-[7px] text-muted">
                        {AXIS.map((a) => (
                          <span key={a}>{a}</span>
                        ))}
                      </div>
                      <div className="relative flex h-32 flex-1 items-end gap-1.5 border-b border-line">
                        {[0, 1, 2, 3].map((g) => (
                          <span key={g} className="absolute inset-x-0 border-t border-line/70" style={{ top: `${g * 25}%` }} />
                        ))}
                        {BARS.map((v, i) => {
                          const mins = 8 * 60 + i * 16;
                          return (
                            <div
                              key={i}
                              className="relative flex h-full flex-1 items-end"
                              onPointerEnter={() => setHoverBar(i)}
                              onPointerLeave={() => setHoverBar(null)}
                            >
                              <motion.div
                                className={cn("w-full origin-bottom rounded-t-[3px] transition-colors", hoverBar === i ? "bg-navy" : "bg-[#2e2e8a]")}
                                style={{ height: `${(v / TOTAL) * 100}%` }}
                                initial={{ scaleY: 0 }}
                                whileInView={{ scaleY: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.2 + i * 0.07, type: "spring", stiffness: 140, damping: 18 }}
                              />
                              <AnimatePresence>
                                {hoverBar === i && (
                                  <motion.span
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-1.5 py-1 text-[8px] font-semibold text-white"
                                    style={{ bottom: `calc(${(v / TOTAL) * 100}% + 6px)` }}
                                  >
                                    {formatClock(mins)} · {v.toLocaleString()}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="ml-7 mt-1.5 flex justify-between text-[7px] text-muted">
                      <span>08:00</span>
                      <span>09:00</span>
                      <span>10:00</span>
                      <span>11:00</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-white p-4">
                    <p className="text-[10px] font-bold">Ticket categories</p>
                    <ul className="mt-3 space-y-2.5">
                      {CATS.map((c) => (
                        <li key={c.name} className="flex items-center justify-between text-[9px]">
                          <span className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full" style={{ background: c.color }} />
                            {c.name}
                          </span>
                          <span className="font-bold tabular-nums">
                            <Counter value={counts[c.name]} duration={live ? 0.5 : 1.6} />
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface">
                      <motion.div
                        className="h-full rounded-full bg-navy"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${rate}%` }}
                        viewport={{ once: true }}
                        animate={{ width: `${rate}%` }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                      />
                    </div>
                    <p className="mt-1.5 text-[7px] text-muted">
                      {checked.toLocaleString()} of {TOTAL.toLocaleString()} checked in
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between text-[10px]">
                    <p className="font-bold">Recent arrivals</p>
                    <p className="flex items-center gap-1.5 text-[8px] text-muted">
                      <span className="size-1.5 rounded-full bg-emerald-400" /> Illustrative activity
                    </p>
                  </div>
                  <ul className="mt-2.5">
                    <AnimatePresence initial={false} mode="popLayout">
                      {arrivals.map((a) => (
                        <motion.li
                          key={a.id}
                          layout
                          initial={{ opacity: 0, y: -18, backgroundColor: "#d9f5e1" }}
                          animate={{ opacity: 1, y: 0, backgroundColor: "rgba(217,245,225,0)" }}
                          exit={{ opacity: 0, scale: 0.97 }}
                          transition={{ duration: 0.6 }}
                          className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-1 py-1.5 text-[9px] md:grid-cols-[2fr_1.4fr_1.4fr_auto]"
                        >
                          <span className="flex items-center gap-2.5 font-semibold">
                            <span className="grid size-6 place-items-center rounded-full bg-surface text-[8px] font-bold text-navy">{initials(a.name)}</span>
                            {a.name}
                          </span>
                          <span className="hidden text-muted md:block">{a.label}</span>
                          <span className="flex items-center gap-1 text-emerald-600">
                            <Check className="size-3" /> Checked in
                          </span>
                          <span className="text-muted tabular-nums">{a.time}</span>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>
              </motion.div>
            ) : (
              <motion.div key={nav} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <OtherView view={nav} />
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-4 text-center text-[8px] text-muted">Illustrative sample data · Not connected to a live event</p>
        </div>
      </div>
    </div>
  );
}

function Switch({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className={cn("relative h-4 w-7 rounded-full transition-colors", on ? "bg-navy" : "bg-line")}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("absolute top-0.5 size-3 rounded-full bg-white shadow", on ? "right-0.5" : "left-0.5")} />
    </button>
  );
}

function OtherView({ view }: { view: string }) {
  const [toggles, setToggles] = useState([true, false, true]);
  if (view === "Events") {
    const rows = [
      { n: "Future Leaders Conference", d: "Today · Eko Convention Centre", s: "Live", c: "bg-mint text-emerald-700" },
      { n: "Product Launch Dinner", d: "12 Jan · Lekki, Lagos", s: "Draft", c: "bg-surface text-muted" },
      { n: "Annual Thanksgiving Service", d: "Sunday · Ikeja", s: "Scheduled", c: "bg-[#e8e8ff] text-navy" },
    ];
    return (
      <div>
        <h4 className="text-[15px] font-bold">Events</h4>
        <ul className="mt-4 space-y-2">
          {rows.map((r, i) => (
            <motion.li key={r.n} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center justify-between rounded-xl border border-line bg-white p-3.5 text-[10px]">
              <span>
                <span className="block font-bold">{r.n}</span>
                <span className="text-muted">{r.d}</span>
              </span>
              <span className={cn("rounded-full px-2 py-0.5 text-[8px] font-semibold", r.c)}>{r.s}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }
  if (view === "Registrations") {
    return (
      <div>
        <h4 className="text-[15px] font-bold">Registrations</h4>
        <ul className="mt-4 space-y-2">
          {POOL.slice(0, 5).map((p, i) => (
            <motion.li key={p.name} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className="flex items-center justify-between rounded-xl border border-line bg-white p-3 text-[10px]">
              <span className="flex items-center gap-2.5 font-semibold">
                <span className="grid size-6 place-items-center rounded-full bg-surface text-[8px] font-bold text-navy">{initials(p.name)}</span>
                {p.name}
              </span>
              <span className="text-muted">{p.label}</span>
              <span className={cn("rounded-full px-2 py-0.5 text-[8px] font-semibold", i === 2 ? "bg-amber-100 text-amber-700" : "bg-mint text-emerald-700")}>{i === 2 ? "Pending" : "Approved"}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }
  const labels = ["Registration approval required", "Invitation-only registration", "Staff-assisted verification"];
  return (
    <div>
      <h4 className="text-[15px] font-bold">Settings</h4>
      <ul className="mt-4 space-y-2">
        {labels.map((l, i) => (
          <li key={l} className="flex items-center justify-between rounded-xl border border-line bg-white p-3.5 text-[10px] font-medium">
            {l}
            <Switch on={toggles[i]} onChange={() => setToggles((t) => t.map((v, j) => (j === i ? !v : v)))} />
          </li>
        ))}
      </ul>
    </div>
  );
}
