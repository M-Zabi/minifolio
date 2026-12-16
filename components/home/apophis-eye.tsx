"use client";

import { useId, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BANDS, IRIS as BASE_IRIS, SCLERA, TEAR, TEAR_TIP, type Band } from "@/components/home/horus-eye";
import { add, frameAt, mul, ribbon, rot, smoothClosed, smoothOpen, type P } from "@/lib/svg-geometry";
import { cn, round2 } from "@/lib/utils";

/**
 * The dark-mode emblem: the wedjat eye in obsidian and molten ember, with Apophis, the serpent
 * of chaos, coiled in the iris around a slit pupil. The eye itself never moves; only the serpent
 * circles, the iris breathes and embers rise. An original drawing of the ancient motifs.
 */

const IRIS = { ...BASE_IRIS, r: 23 };

/* ----------------------------------------------------------------------------
 * The serpent: a tapering coil with a head, built once
 * ------------------------------------------------------------------------- */

const SERPENT = (() => {
  const spine: P[] = [];
  const N = 110;
  const turns = 1.22;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = 0.4 + t * turns * Math.PI * 2;
    const r = 7.5 + 9.6 * t;
    spine.push([IRIS.cx + r * Math.cos(a), IRIS.cy + r * Math.sin(a)]);
  }
  // tail thin, body full and muscular, a slight neck before the head
  const width = (t: number) => (0.7 + 6 * Math.min(1, t / 0.7)) * (t > 0.88 ? 1 - (t - 0.88) * 2.6 : 1);
  const half = spine.map((_, i) => width(i / N) / 2);
  const body = ribbon(spine, half, half);
  const back = smoothOpen(spine.slice(Math.round(N * 0.12), Math.round(N * 0.94)));

  const end = spine[N];
  const { t, n } = frameAt(spine, N);
  const head: P[] = [
    add(end, mul(n, 2.6)),
    add(add(end, mul(t, 3.2)), mul(n, 4.3)),
    add(add(end, mul(t, 7.6)), mul(n, 2.4)),
    add(end, mul(t, 10)),
    add(add(end, mul(t, 7.6)), mul(n, -2.4)),
    add(add(end, mul(t, 3.2)), mul(n, -4.3)),
    add(end, mul(n, -2.6)),
  ];
  const snout = add(end, mul(t, 10));
  const fork = add(snout, mul(t, 4));
  return {
    body,
    back,
    head: smoothClosed(head, 0.9),
    eye: add(add(end, mul(t, 5)), mul(n, 1.9)),
    tongue: `M${snout[0]} ${snout[1]} L${fork[0]} ${fork[1]} M${fork[0]} ${fork[1]} L${add(fork, mul(rot(t, 0.55), 2))[0]} ${add(fork, mul(rot(t, 0.55), 2))[1]} M${fork[0]} ${fork[1]} L${add(fork, mul(rot(t, -0.55), 2))[0]} ${add(fork, mul(rot(t, -0.55), 2))[1]}`,
    tongueOrigin: snout,
  };
})();

const SPARKS = [
  { x: 60, y: 40, d: 0, s: 1.6 },
  { x: 150, y: 28, d: 1.2, s: 1.3 },
  { x: 205, y: 70, d: 0.6, s: 1.5 },
  { x: 40, y: 110, d: 2, s: 1.2 },
  { x: 185, y: 150, d: 1.6, s: 1.4 },
];

export function ApophisEye({ className, show }: { className?: string; show: boolean }) {
  const id = useId().replace(/:/g, "");
  const g = (name: string) => `${name}-${id}`;
  const reduce = useReducedMotion() ?? false;

  const stroke = (b: Band, paint: string, width: number, extra?: { dy?: number; opacity?: number; dash?: string; filter?: string }) => (
    <path
      d={b.d}
      fill="none"
      stroke={paint}
      strokeWidth={width}
      strokeLinecap={b === TEAR ? "butt" : "round"}
      strokeLinejoin="round"
      strokeDasharray={extra?.dash}
      opacity={extra?.opacity}
      filter={extra?.filter}
      transform={extra?.dy ? `translate(0 ${extra.dy})` : undefined}
    />
  );

  const loop = (animation: string): CSSProperties | undefined => (reduce ? undefined : { animation });

  return (
    <motion.svg
      viewBox="0 0 240 200"
      className={cn("overflow-visible", className)}
      role="img"
      aria-label="Eye emblem in obsidian and ember, with the serpent Apophis coiled in the iris"
      initial={{ opacity: 0, scale: 0.9, y: 8 }}
      animate={show ? { opacity: 1, scale: 1, y: 0 } : undefined}
      transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.35 }}
      style={{ transformOrigin: "50% 55%" }}
    >
      <defs>
        <linearGradient id={g("obsidian")} gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="220" y2="175">
          <stop offset="0" stopColor="#2b140c" />
          <stop offset="0.35" stopColor="#4a2414" />
          <stop offset="0.55" stopColor="#1c0d07" />
          <stop offset="0.8" stopColor="#3b1a0e" />
          <stop offset="1" stopColor="#160a05" />
        </linearGradient>
        <linearGradient id={g("molten")} gradientUnits="userSpaceOnUse" x1="20" y1="30" x2="220" y2="170">
          <stop offset="0" stopColor="#ff7a18" />
          <stop offset="0.4" stopColor="#ffc548" />
          <stop offset="0.7" stopColor="#ff8a1c" />
          <stop offset="1" stopColor="#e2440f" />
        </linearGradient>
        <radialGradient id={g("sclera")} cx="0.45" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#3a1208" />
          <stop offset="1" stopColor="#0e0402" />
        </radialGradient>
        <radialGradient id={g("iris")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff8d0" />
          <stop offset="0.34" stopColor="#ffd24c" />
          <stop offset="0.7" stopColor="#ff861a" />
          <stop offset="0.92" stopColor="#b02a0b" />
          <stop offset="1" stopColor="#3a0b04" />
        </radialGradient>
        <radialGradient id={g("aura")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff8a24" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ff5a10" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ff4a0a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g("scales")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0d0302" />
          <stop offset="0.6" stopColor="#240903" />
          <stop offset="1" stopColor="#150503" />
        </linearGradient>
        <filter id={g("bloom")} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={g("soft")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <clipPath id={g("eye")}>
          <path d={SCLERA} />
        </clipPath>
        <clipPath id={g("iris-clip")}>
          <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r} />
        </clipPath>
      </defs>

      {/* ember aura, breathing behind the eye */}
      <ellipse cx={120} cy={98} rx={118} ry={86} fill={`url(#${g("aura")})`} style={loop("ember-breathe 5s ease-in-out infinite") ?? { opacity: 0.8 }} />

      {/* molten bloom: the glowing cores, blurred, beneath everything */}
      <g filter={`url(#${g("bloom")})`} className="opacity-60 transition-opacity duration-700 group-hover/ember:opacity-95">
        {BANDS.map((b, i) => (
          <path key={i} d={b.d} fill="none" stroke="#ff6a12" strokeWidth={b.w * 0.55} strokeLinecap="round" />
        ))}
        <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r} fill="#ff6a12" />
      </g>

      {/* the eye: obsidian socket, molten iris, Apophis coiled around a slit pupil */}
      <path d={SCLERA} fill={`url(#${g("sclera")})`} />
      <g clipPath={`url(#${g("eye")})`}>
        <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r + 2.5} fill="#ff6a12" opacity={0.35} filter={`url(#${g("soft")})`} />
        <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r} fill={`url(#${g("iris")})`} />
        <circle
          cx={IRIS.cx}
          cy={IRIS.cy}
          r={IRIS.r}
          fill="#fff4c4"
          style={reduce ? { opacity: 0.12 } : { animation: "iris-breathe 4.6s ease-in-out infinite" }}
        />
        {/* fine iris fibres */}
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={round2(IRIS.cx + Math.cos(a) * 5)}
              y1={round2(IRIS.cy + Math.sin(a) * 5)}
              x2={round2(IRIS.cx + Math.cos(a) * (IRIS.r - 1))}
              y2={round2(IRIS.cy + Math.sin(a) * (IRIS.r - 1))}
              stroke="#8a2408"
              strokeWidth={0.35}
              opacity={0.22}
            />
          );
        })}
        {/* the slit pupil */}
        <ellipse cx={IRIS.cx} cy={IRIS.cy} rx={2.2} ry={10.5} fill="#0a0201" />
        <ellipse cx={IRIS.cx} cy={IRIS.cy} rx={2.2} ry={10.5} fill="none" stroke="#ff9a2a" strokeWidth={0.5} opacity={0.6} />

        {/* Apophis, circling */}
        <g clipPath={`url(#${g("iris-clip")})`}>
          <g style={reduce ? undefined : { transformBox: "view-box", transformOrigin: `${IRIS.cx}px ${IRIS.cy}px`, animation: "ember-spin 48s linear infinite" }}>
            <path d={SERPENT.body} fill="#1a0502" opacity={0.6} filter={`url(#${g("soft")})`} transform="translate(0.6 1)" />
            <path d={SERPENT.body} fill={`url(#${g("scales")})`} stroke="#ff7a1a" strokeWidth={0.6} />
            <path d={SERPENT.back} fill="none" stroke="#ff8a24" strokeWidth={1.5} strokeDasharray="1.2 1.6" strokeLinecap="round" opacity={0.5} />
            <path d={SERPENT.head} fill={`url(#${g("scales")})`} stroke="#ff7a1a" strokeWidth={0.65} />
            <circle cx={SERPENT.eye[0]} cy={SERPENT.eye[1]} r={2.4} fill="#ffb02e" opacity={0.55} filter={`url(#${g("soft")})`} />
            <circle cx={SERPENT.eye[0]} cy={SERPENT.eye[1]} r={1.15} fill="#fff1a0" />
            <path
              d={SERPENT.tongue}
              fill="none"
              stroke="#ff3d2e"
              strokeWidth={0.55}
              strokeLinecap="round"
              style={
                reduce
                  ? undefined
                  : {
                      transformBox: "view-box",
                      transformOrigin: `${SERPENT.tongueOrigin[0]}px ${SERPENT.tongueOrigin[1]}px`,
                      animation: "tongue-flick 3.8s ease-in-out infinite",
                    }
              }
            />
          </g>
        </g>
        <circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.r} fill="none" stroke="#2a0904" strokeWidth={1.4} />
        {/* lid shadow and a wet highlight */}
        <path d="M40 80 C70 66 110 62 150 70 L150 84 C110 75 70 79 40 91 Z" fill="#0a0201" opacity={0.45} />
        <ellipse cx={IRIS.cx - 7} cy={IRIS.cy - 8} rx={4.5} ry={2.6} fill="#fff6d8" opacity={0.55} transform={`rotate(-25 ${IRIS.cx - 7} ${IRIS.cy - 8})`} />
      </g>

      {/* obsidian bands with a molten core and inscriptions */}
      {BANDS.map((b, i) => (
        <g key={`b${i}`}>
          {stroke(b, "#ffb066", b.w, { dy: -0.9, opacity: 0.4 })}
          {stroke(b, "#050201", b.w, { dy: 1.4 })}
          {stroke(b, `url(#${g("obsidian")})`, b.w - 0.6)}
          {stroke(b, `url(#${g("molten")})`, b.w * 0.3)}
          {stroke(b, "#fff0b8", b.w * 0.1, { opacity: 0.5, filter: `url(#${g("soft")})` })}
          {b.engrave && stroke(b, "#4a1206", 0.8, { dash: "5 4 1.4 4 8 5 2 4", opacity: 0.9 })}
        </g>
      ))}
      <path d={TEAR_TIP} fill={`url(#${g("obsidian")})`} stroke="#050201" strokeWidth={0.8} strokeLinejoin="round" />
      <path d="M76.5 150.5 L83.5 151.5 L79.4 160 Z" fill={`url(#${g("molten")})`} />
      <path d={SCLERA} fill="none" stroke="#ff7a1a" strokeWidth={0.8} opacity={0.6} />

      {/* rising embers */}
      {!reduce &&
        SPARKS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.s}
            fill="#ffc24a"
            style={{ animation: `ember-rise ${2.8 + (i % 3) * 0.6}s ease-out ${s.d}s infinite`, transformBox: "fill-box", transformOrigin: "center" }}
          />
        ))}
    </motion.svg>
  );
}
