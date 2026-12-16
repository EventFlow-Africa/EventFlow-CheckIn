import { optionList, type CustomField } from "./event-form";

/** Parses CSV text (quotes, escaped quotes, CRLF, BOM). Detects comma, semicolon or tab, since Excel in some locales saves with ";". */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, "");
  const firstLine = (() => {
    let q = false;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '"') q = !q;
      else if (!q && (text[i] === "\n" || text[i] === "\r")) return text.slice(0, i);
    }
    return text;
  })();
  const count = (c: string) => firstLine.split(c).length - 1;
  const delim = [",", ";", "\t"].reduce((best, c) => (count(c) > count(best) ? c : best), ",");

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export type Mapping = { name: number; email: number; phone: number }; // column index, -1 = none

const find = (headers: string[], test: RegExp) => headers.findIndex((h) => test.test(h.trim().toLowerCase()));

/** Guesses which columns are name, email and phone from the header row. */
export function guessMapping(headers: string[]): Mapping {
  return {
    name: find(headers, /^(full[\s_-]*name|name|attendee|guest|participant)/),
    email: find(headers, /e-?mail/),
    phone: find(headers, /phone|mobile|tel|whatsapp|gsm/),
  };
}

export type ImportRow = { line: number; name: string; email: string; phone: string; answers: { id: string; label: string; value: string }[] };
export type Skipped = { line: number; label: string; reason: string };
export type Analysis = { ready: ImportRow[]; skipped: Skipped[] };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Sorts every row into "ready to import" or "skipped, with the reason".
 * `existing` holds emails already registered for the event; `spots` is how many more people fit.
 */
export function analyzeImport(table: string[][], map: Mapping, fields: CustomField[], existing: Set<string>, spots: number): Analysis {
  const [headers = [], ...body] = table;
  const extra = fields.flatMap((f) => {
    const col = headers.findIndex((h) => h.trim().toLowerCase() === f.label.trim().toLowerCase());
    return col >= 0 ? [{ f, col }] : [];
  });
  const seen = new Set<string>();
  const ready: ImportRow[] = [];
  const skipped: Skipped[] = [];

  body.forEach((cells, i) => {
    const line = i + 2; // spreadsheet row number (header is row 1)
    const get = (c: number) => (c >= 0 ? (cells[c] ?? "").trim() : "");
    const name = get(map.name);
    const email = get(map.email).toLowerCase();
    const label = name || email || `Row ${line}`;
    const skip = (reason: string) => skipped.push({ line, label, reason });

    if (name.length < 2) return skip("Missing name");
    if (!EMAIL.test(email) || email.length > 254) return skip("Invalid email");
    if (seen.has(email)) return skip("Duplicate in this file");
    seen.add(email);
    if (existing.has(email)) return skip("Already registered");
    if (ready.length >= spots) return skip("Over capacity");

    const answers = extra.flatMap(({ f, col }) => {
      const value = get(col);
      if (!value) return [];
      const v = (f.type === "dropdown" || f.type === "single") && !optionList(f.options).includes(value) ? "" : value;
      return v ? [{ id: f.id, label: f.label, value: v.slice(0, 500) }] : [];
    });
    ready.push({ line, name: name.slice(0, 120), email, phone: get(map.phone).slice(0, 40), answers });
  });
  return { ready, skipped };
}