import { cldUrl } from "@/lib/cloudinary";
import { useMemo } from "react";

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKIN = ["#2b1a12", "#3b2418", "#4a2e1e", "#1d120c", "#5a3a26"];
const CLOTH = ["#101418", "#1c2b3a", "#e8e4dc", "#2e6b4a", "#7a2230", "#c9a227", "#1a1a1a", "#34495e"];

type EventCoverProps = { seed: number; src?: string; alt?: string };

/**
 * Event cover. Uses a real photo when `src` is provided; otherwise draws a
 * deterministic conference scene (stage, skyline, crowd) so cards never look empty.
 */
export function EventCover({ seed, src, alt = "" }: EventCoverProps) {
  const scene = useMemo(() => {
    const r = rng(seed);
    const people: { x: number; y: number; s: number; skin: string; cloth: string }[] = [];
    const rows = 7;
    for (let row = 0; row < rows; row++) {
      const y = 78 + row * 14;
      const s = 7 + row * 1.7;
      const gap = s * 2.1;
      for (let x = -10 + r() * gap; x < 420; x += gap * (0.85 + r() * 0.3)) {
        people.push({ x, y: y + r() * 5, s: s * (0.9 + r() * 0.2), skin: SKIN[Math.floor(r() * SKIN.length)], cloth: CLOTH[Math.floor(r() * CLOTH.length)] });
      }
    }
    const buildings = Array.from({ length: 16 }, (_, i) => ({ x: 150 + i * 17, h: 14 + r() * 34, w: 11 + r() * 5 }));
    return { people, buildings };
  }, [seed]);

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={cldUrl(src, "c_limit,w_1200,f_auto,q_auto")} alt={alt} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />;
  }

  return (
    <svg viewBox="0 0 400 168" preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt || "Event"} className="size-full transition-transform duration-700 group-hover:scale-105">
      <defs>
        <linearGradient id={`sky-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9d3df" />
          <stop offset="1" stopColor="#e4ece8" />
        </linearGradient>
        <linearGradient id={`stage-${seed}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0b3a22" />
          <stop offset="0.5" stopColor="#1c7a45" />
          <stop offset="1" stopColor="#0f5a34" />
        </linearGradient>
        <radialGradient id={`glow-${seed}`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#7dffb0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7dffb0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="168" fill={`url(#sky-${seed})`} />
      {scene.buildings.map((b, i) => (
        <g key={i} fill="#8fa9b6" opacity="0.8">
          <rect x={b.x} y={70 - b.h} width={b.w} height={b.h + 20} />
        </g>
      ))}
      <rect x="0" y="22" width="268" height="62" fill={`url(#stage-${seed})`} />
      <rect x="0" y="22" width="268" height="62" fill={`url(#glow-${seed})`} />
      <rect x="92" y="30" width="86" height="34" rx="2" fill="#d8ffe6" opacity="0.9" />
      <rect x="24" y="34" width="46" height="28" rx="2" fill="#a9f0c6" opacity="0.65" />
      <rect x="196" y="34" width="46" height="28" rx="2" fill="#a9f0c6" opacity="0.65" />
      {[40, 110, 150, 210].map((x, i) => (
        <g key={x}>
          <rect x={x} y="60" width="6" height="14" rx="3" fill={CLOTH[(i * 3 + 1) % CLOTH.length]} />
          <circle cx={x + 3} cy="57" r="3.4" fill={SKIN[i % SKIN.length]} />
        </g>
      ))}
      <rect x="0" y="82" width="400" height="86" fill="#171210" />
      {scene.people.map((p, i) => (
        <g key={i}>
          <ellipse cx={p.x} cy={p.y + p.s * 1.7} rx={p.s * 1.15} ry={p.s * 1.1} fill={p.cloth} />
          <circle cx={p.x} cy={p.y + p.s * 0.2} r={p.s * 0.62} fill={p.skin} />
        </g>
      ))}
    </svg>
  );
}