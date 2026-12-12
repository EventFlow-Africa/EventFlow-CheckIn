import type { ReactNode } from "react";

const W = 280;
const H = 560;

type PhoneFrameProps = { children: ReactNode; scale?: number; className?: string };

export function PhoneFrame({ children, scale = 1, className }: PhoneFrameProps) {
  return (
    <div style={{ width: W * scale, height: H * scale }} className={className}>
      <div
        style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left" }}
        className="relative overflow-hidden rounded-[44px] border-[7px] border-[#0b0638] bg-white shadow-[0_30px_70px_-25px_rgb(10_6_32/0.55)]"
      >
        <div className="absolute left-1/2 top-2 z-20 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-[#0b0638]" />
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-2.5 text-[9px] font-bold text-ink">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="size-1 rounded-full bg-ink" />
            <span className="h-1.5 w-2.5 rounded-[2px] bg-ink" />
          </span>
        </div>
        <div className="absolute inset-0 pt-7">{children}</div>
      </div>
    </div>
  );
}
