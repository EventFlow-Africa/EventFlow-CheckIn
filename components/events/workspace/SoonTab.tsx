import { Hammer } from "lucide-react";

export function SoonTab({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-line bg-white px-6 py-16 text-center">
      <span className="grid size-11 place-items-center rounded-2xl bg-navy/8 text-navy"><Hammer className="size-5" /></span>
      <p className="mt-4 text-sm font-semibold">{title}</p>
      <p className="mt-1.5 max-w-sm text-[13px] text-muted">{body}</p>
    </div>
  );
}