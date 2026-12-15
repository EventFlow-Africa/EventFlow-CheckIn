import type { CustomField } from "./event-form";
import type { Registration } from "./registration";

/** One CSV cell. Quotes are doubled, and cells that start like a formula get a leading ' so Excel won't run them. */
export function csvCell(value: string): string {
  const phoneLike = /^[+-]?[\d\s()-]+$/.test(value); // e.g. +234 801 234 5678 must stay intact
  const safe = /^[=+\-@\t\r]/.test(value) && !phoneLike ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

const STATUS = { approved: "Registered", pending: "Pending", rejected: "Rejected" } as const;

/** Builds the registrations CSV: fixed columns, then one column per form question (current questions first, then any removed ones that have answers). */
export function registrationsCsv(rows: Registration[], fields: CustomField[]): string {
  const cols = fields.map((f) => ({ id: f.id, label: f.label }));
  for (const r of rows) for (const a of r.answers) if (!cols.some((c) => c.id === a.id)) cols.push({ id: a.id, label: a.label });

  const head = ["Name", "Email", "Phone", "Status", "Check-in code", "Checked in at (UTC)", "Registered at (UTC)", ...cols.map((c) => c.label)];
  const lines = rows.map((r) => [
    r.name, r.email, r.phone, STATUS[r.status], r.code ?? "", r.checkedInAt ? new Date(r.checkedInAt).toISOString().replace("T", " ").slice(0, 19) : "", new Date(r.createdAt).toISOString().replace("T", " ").slice(0, 19),
    ...cols.map((c) => r.answers.find((a) => a.id === c.id)?.value ?? ""),
  ]);
  // BOM so Excel reads UTF-8 names correctly.
  return "﻿" + [head, ...lines].map((l) => l.map(csvCell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}