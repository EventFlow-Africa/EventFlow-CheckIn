"use client";

import { useMemo } from "react";

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const finder = (r: number, c: number) =>
  r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);

function buildPath(cells: number, seed: number) {
  const rand = mulberry32(seed);
  const logoStart = Math.floor((cells - 7) / 2);
  const inFinderZone = (r: number, c: number) =>
    (r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8);
  const inLogo = (r: number, c: number) =>
    r >= logoStart - 1 && r <= logoStart + 7 && c >= logoStart - 1 && c <= logoStart + 7;

  let d = "";
  const cell = (r: number, c: number) => {
    d += `M${c} ${r}h1v1h-1z`;
  };
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (inFinderZone(r, c) || inLogo(r, c)) continue;
      if (rand() > 0.5) cell(r, c);
    }
  }
  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (finder(r, c)) cell(r0 + r, c0 + c);
  };
  drawFinder(0, 0);
  drawFinder(0, cells - 7);
  drawFinder(cells - 7, 0);
  return { d, logoStart };
}

type QrArtProps = { size?: number; cells?: number; seed?: number; className?: string };

/** Deterministic, illustrative QR-style graphic with the EventFlow badge in the middle. Not scannable. */
export function QrArt({ size = 160, cells = 29, seed = 7, className }: QrArtProps) {
  const { d, logoStart } = useMemo(() => buildPath(cells, seed), [cells, seed]);
  const l = logoStart;
  return (
    <svg
      viewBox={`0 0 ${cells} ${cells}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      role="img"
      aria-label="Illustrative event QR code"
    >
      <path d={d} fill="currentColor" />
      <rect x={l - 0.3} y={l - 0.3} width={7.6} height={7.6} rx={1.4} fill="#fff" />
      <rect x={l + 0.6} y={l + 0.6} width={5.8} height={5.8} rx={1.1} fill="#0b0b6e" />
      <path
        d={`M${l + 1.9} ${l + 3.7}l1.3 1.3l2.2 -2.6`}
        fill="none"
        stroke="#fff"
        strokeWidth={0.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        shapeRendering="auto"
      />
    </svg>
  );
}
