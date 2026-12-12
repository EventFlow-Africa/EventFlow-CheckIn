"use client";

import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { ECOSYSTEM } from "@/lib/dashboard";
import { motion } from "framer-motion";
import { CheckCheck, Link2, ShieldCheck } from "lucide-react";

export function EcosystemList() {
  const { notify } = useDashboard();

  return (
    <section aria-labelledby="eco-title" className="mt-12">
      <h2 id="eco-title" className="text-[1.35rem] font-semibold tracking-tight">EventFlow ecosystem</h2>
      <ul className="mt-5 border-t border-transparent">
        {ECOSYSTEM.map((item, i) => {
          const Icon = item.icon === "check" ? CheckCheck : Link2;
          return (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -6% 0px" }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 220, damping: 26 }}
              className="border-b border-line"
            >
              <button
                type="button"
                onClick={() => notify(`${item.name} connection is not available yet.`)}
                className="group -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-4 rounded-lg px-3 py-6 text-left transition-colors hover:bg-white"
              >
                <Icon className="size-[22px] shrink-0 text-navy transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={2} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{item.name}</span>
                  <span className="mt-1.5 block text-[13.5px] text-muted">{item.description}</span>
                </span>
                <span className="shrink-0 rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-700 transition group-hover:bg-amber-100">Not connected</span>
              </button>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-6 flex items-start gap-3 text-[14px] text-muted">
        <ShieldCheck className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.8} />
        Standalone events work independently. Live EventFlow connections and WhatsApp messaging need supported account access.
      </p>
    </section>
  );
}