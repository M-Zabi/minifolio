"use client";

import { useId, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn, round2 } from "@/lib/utils";

/**
 * The Eye of Horus (wedjat) in polished gold with lapis enamel: an original drawing of the
 * ancient symbol. Each element is a gold band with a top-lit bevel, an enamel inlay and engraved
 * marks; a light sweep and twinkles make the gold shine. Static under reduced motion.
 */

export type Band = { d: string; w: number; engrave?: boolean };

// Centrelines, in a 240 × 200 box.
export const BROW: Band = { d: "M30 60 C42 41 74 31 116 31 C157 31 187 37 215 45", w: 15, engrave: true };
export const LID: Band = { d: "M40 97 C62 73 100 65 134 71 C160 76 187 83 217 85", w: 11, engrave: true };
export const LOWER: Band = { d: "M46 99 C76 115 117 112 150 77", w: 9 };
export const TEAR: Band = { d: "M84 109 L80 150", w: 13, engrave: true };
export const SPIRAL: Band = { d: "M112 107 C128 129 152 145 178 141 C196 138 202 121 190 115 C181 111 174 119 180 125", w: 11, engrave: true };
export const BANDS = [BROW, LID, LOWER, TEAR, SPIRAL];

export const SCLERA = "M44 97 C64 77 100 69 134 73 C142 74 148 75 151 77 C127 105 78 113 44 97 Z";
export const TEAR_TIP = "M73.2 148.6 L86.8 150.6 L79 167 Z";
export const IRIS = { cx: 97, cy: 86, r: 17 };

const STAR = "M0 -6 C0.6 -1.2 1.2 -0.6 6 0 C1.2 0.6 0.6 1.2 0 6 C-0.6 1.2 -1.2 0.6 -6 0 C-1.2 -0.6 -0.6 -1.2 0 -6 Z";
const TWINKLES = [
  { x: 186, y: 38, s: 1, d: 0.4 },
  { x: 58, y: 56, s: 0.75, d: 1.9 },
  { x: 196, y: 124, s: 0.85, d: 3.1 },
];

export function HorusEye({ className, show }: { className?: string; show: boolean }) {
  const id = useId().replace(/:/g, "");
  const g = (name: string) => `${name}-${id}`;
  const reduce = useReducedMotion() ?? false;

  const stroke = (b: Band, paint: string, width: number, extra?: { dy?: number; opacity?: number; dash?: string }) => (
    <path
      d={b.d}
      fill="none"
      stroke={paint}
      strokeWidth={width}
      strokeLinecap={b === TEAR ? "butt" : "round"}
      strokeLinejoin="round"
      strokeDasharray={extra?.dash}
      opacity={extra?.opacity}
      transform={extra?.dy ? `translate(0 ${extra.dy})` : undefined}
    />
  );

  return (
    <motion.svg
      viewBox="0 0 240 200"
      className={cn("overflow-visible", className)}
      role="img"
      aria-label="Eye of Horus emblem in gold and lapis"
      initial={{ opacity: 0, scale: 0.85, y: 8 }}
      animate={show ? { opacity: 1, scale: 1, y: 0 } : undefined}
      transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.35 }}
      style={{ transformOrigin: "50% 55%" }}
    >
      <defs>
        <linearGradient id={g("gold")} gradientUnits="userSpaceOnUse" x1="24" y1="24" x2="216" y2="172">
          <stop offset="0" stopColor="#8a5a12" />
          <stop offset="0.16" stopColor="#e3b247" />
          <stop offset="0.3" stopColor="#fff0b0" />
          <stop offset="0.46" stopColor="#d9a33a" />
          <stop offset="0.64" stopColor="#a66f1a" />
          <stop offset="0.8" stopColor="#f2cc66" />
          <stop offset="1" stopColor="#8a5a12" />
        </linearGradient>
        <linearGradient id={g("sclera")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c48a26" />
          <stop offset="0.35" stopColor="#f6d77c" />
          <stop offset="1" stopColor="#d6a03b" />
        </linearGradient>
        <linearGradient id={g("lapis")} gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="170">
          <stop offset="0" stopColor="#21468f" />
          <stop offset="1" stopColor="#0b1a45" />
        </linearGradient>
        <radialGradient id={g("iris")} cx="0.42" cy="0.38" r="0.62">
          <stop offset="0" stopColor="#5d90e0" />
          <stop offset="0.42" stopColor="#1e4ca6" />
          <stop offset="0.8" stopColor="#0d2a6c" />
          <stop offset="1" stopColor="#06122e" />
        </radialGradient>
        <linearGradient id={g("sheen")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={g("relief")} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#5a3a08" floodOpacity="0.38" />
        </filter>
        <clipPath id={g("eye")}>
          <path d={SCLERA} />
        </clipPath>
        {/* where the gold is: the sheen only plays across metal */}
        <mask id={g("metal")} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="200">
          <path d={SCLERA} fill="#fff" />
          <path d={TEAR_TIP} fill="#fff" />
          {BANDS.map((b, i) => (
            <path key={i} d={b.d} fill="none" stroke="#fff" strokeWidth={b.w} strokeLinecap={b === TEAR ? "butt" : "round"} strokeLinejoin="round" />
          ))}
        </mask>
      </defs>

      <g filter={`url(#${g("relief")})`}>
        {/* the eye: polished gold, a lapis iris, under the lids */}
        <path d={SCLERA} fill={`url(#${g("sclera")})`} />
        <g clipPath={`url(#${g("eye")})`}>
          <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r + 2} fill="#7a4f10" opacity={0.55} />
          <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r} fill={`url(#${g("iris")})`} />
          {Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={round2(IRIS.cx + Math.cos(a) * 7.5)}
                y1={round2(IRIS.cy + Math.sin(a) * 7.5)}
                x2={round2(IRIS.cx + Math.cos(a) * (IRIS.r - 1.5))}
                y2={round2(IRIS.cy + Math.sin(a) * (IRIS.r - 1.5))}
                stroke="#9cc0ff"
                strokeWidth={0.45}
                opacity={0.28}
              />
            );
          })}
          <circle cx={IRIS.cx} cy={IRIS.cy} r={6.6} fill="#040a1c" />
          <circle cx={IRIS.cx - 5} cy={IRIS.cy - 6} r={2.6} fill="#fff" opacity={0.85} />
          <circle cx={IRIS.cx + 5.5} cy={IRIS.cy + 5} r={1.1} fill="#fff" opacity={0.5} />
          {/* lid shadow falling across the eye */}
          <path d="M40 80 C70 66 110 62 150 70 L150 86 C110 76 70 80 40 92 Z" fill="#6b440c" opacity={0.28} />
        </g>

        {/* gold bands: a lit top edge, a shaded lower edge, the polished body */}
        {BANDS.map((b, i) => (
          <g key={`b${i}`}>
            {stroke(b, "#fff4cc", b.w, { dy: -1.1 })}
            {stroke(b, "#5c3a08", b.w, { dy: 1.5 })}
            {stroke(b, `url(#${g("gold")})`, b.w - 0.6)}
          </g>
        ))}
        <path d={TEAR_TIP} fill={`url(#${g("gold")})`} stroke="#5c3a08" strokeWidth={0.8} strokeLinejoin="round" />

        {/* lapis enamel inlay, glossed, with engraved gold marks */}
        {BANDS.map((b, i) => (
          <g key={`e${i}`}>
            {stroke(b, `url(#${g("lapis")})`, b.w * 0.5)}
            {stroke(b, "#a9c4ff", 0.9, { dy: -b.w * 0.14, opacity: 0.35 })}
            {b.engrave && stroke(b, "#f5d26a", 0.85, { dash: "6 4 1.5 4 9 5 2 4", opacity: 0.95 })}
          </g>
        ))}
        <path d="M76.5 150.5 L83.5 151.5 L79.4 160 Z" fill={`url(#${g("lapis")})`} />
        <path d={SCLERA} fill="none" stroke="#7a4f10" strokeWidth={1.2} />
      </g>

      {/* shine: a light sweep across the metal, and a few twinkles */}
      {!reduce && (
        <>
          <g mask={`url(#${g("metal")})`}>
            <g transform="skewX(-18)">
              <rect x={-70} y={0} width={56} height={200} fill={`url(#${g("sheen")})`} style={{ animation: "horus-sheen 5.2s ease-in-out infinite" }} />
            </g>
          </g>
          {TWINKLES.map((t, i) => (
            <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`}>
              <path
                d={STAR}
                fill="#fffbe6"
                style={{ transformBox: "fill-box", transformOrigin: "center", animation: `twinkle 3.6s ease-in-out ${t.d}s infinite` } satisfies CSSProperties}
              />
            </g>
          ))}
        </>
      )}
    </motion.svg>
  );
}
