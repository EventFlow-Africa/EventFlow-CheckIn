export type ClassValue = string | false | null | undefined;

export const cn = (...classes: ClassValue[]) => classes.filter(Boolean).join(" ");

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const pad = (n: number) => String(n).padStart(2, "0");

export const formatClock = (totalMinutes: number) =>
  `${pad(Math.floor(totalMinutes / 60) % 24)}:${pad(totalMinutes % 60)}`;
