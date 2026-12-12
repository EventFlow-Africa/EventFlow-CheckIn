import { cn } from "@/lib/utils";
import { CheckCheck } from "lucide-react";

type LogoProps = { className?: string; tone?: "dark" | "light"; size?: "sm" | "md" };

export function Logo({ className, tone = "dark", size = "md" }: LogoProps) {
  const light = tone === "light";
  return (
    <span className={cn("inline-flex flex-col leading-none", className)}>
      <span className="inline-flex items-center gap-1.5">
        <CheckCheck
          className={cn(size === "md" ? "size-6" : "size-4", light ? "text-white" : "text-navy")}
          strokeWidth={2.75}
          aria-hidden
        />
        <span
          className={cn(
            "font-extrabold tracking-tight",
            size === "md" ? "text-[26px]" : "text-[17px]",
            light ? "text-white" : "text-ink",
          )}
        >
          eventflow<span className="text-brand-red">.</span>
        </span>
      </span>
      <span
        className={cn(
          "font-semibold uppercase tracking-[0.32em]",
          size === "md" ? "ml-[30px] mt-1 text-[8px]" : "ml-[22px] mt-0.5 text-[6px]",
          light ? "text-white/60" : "text-muted",
        )}
      >
        Check-in
      </span>
    </span>
  );
}
