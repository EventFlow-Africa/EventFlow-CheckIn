import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { LineReveal } from "./LineReveal";
import { Reveal } from "./Reveal";

type SectionHeaderProps = {
  eyebrow: string;
  lines: ReactNode[];
  sub?: ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
  titleClassName?: string;
};

export function SectionHeader({ eyebrow, lines, sub, align = "center", tone = "light", className, titleClassName }: SectionHeaderProps) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-5xl text-center" : "max-w-xl", className)}>
      <Reveal y={12}>
        <p className={cn("text-xs font-bold uppercase tracking-wide", dark ? "text-lime" : "text-navy")}>{eyebrow}</p>
      </Reveal>
      <LineReveal
        lines={lines}
        className={cn("mt-4 text-3xl sm:text-4xl md:text-[2.6rem]", dark ? "text-white" : "text-ink", titleClassName)}
      />
      {sub && (
        <Reveal delay={0.25} y={14}>
          <div className={cn("mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed", dark ? "text-white/70" : "text-muted")}>{sub}</div>
        </Reveal>
      )}
    </div>
  );
}
