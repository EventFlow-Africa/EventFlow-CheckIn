import { cn } from "@/lib/utils";
import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "light";
  icon?: "arrow" | "down" | "none";
  size?: "md" | "lg";
  className?: string;
};

const variants = {
  primary:
    "bg-navy text-white shadow-[0_10px_24px_-10px_rgb(11_11_110/0.7)] hover:-translate-y-0.5 hover:bg-navy-deep hover:shadow-[0_16px_30px_-12px_rgb(11_11_110/0.8)]",
  secondary:
    "border border-line bg-white text-ink shadow-card hover:-translate-y-0.5 hover:border-navy/30",
  light: "bg-white text-navy hover:-translate-y-0.5 hover:bg-mint",
} as const;

export function Button({ href, children, variant = "primary", icon = "arrow", size = "md", className }: ButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg font-semibold transition-all duration-300 active:translate-y-0 active:scale-[0.97]",
        size === "md" ? "px-5 py-3 text-sm" : "px-7 py-3.5 text-[15px]",
        variants[variant],
        className,
      )}
    >
      {variant === "primary" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}
      <span className="relative">{children}</span>
      {icon === "arrow" && (
        <ArrowRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
      {icon === "down" && (
        <ArrowDown className="relative size-4 transition-transform duration-300 group-hover:translate-y-1" />
      )}
    </Link>
  );
}
