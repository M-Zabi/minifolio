"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Tile, TileHeader } from "@/components/home/tile";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";

export type FormationItem = {
  plate: "atom" | "signal" | "voice";
  label: string;
  title: string;
  place: string;
  credential?: string;
  body: string;
};

/** Where the engineer came from: three tiles, each with a small live diagram on graph paper. */
export function Formation({ items }: { items: FormationItem[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {items.map((item, i) => (
        <Tile key={item.title} order={i} className="gap-5 p-5 sm:p-6">
          <TileHeader label={item.label} folio={i + 1} />
          <Plate>{(state) => <PlateFigure kind={item.plate} {...state} />}</Plate>
          <div className="flex flex-col gap-2">
            <h3 className="font-serif text-2xl leading-tight text-balance">{item.title}</h3>
            <p className="text-sm">
              {item.place}
              {item.credential && <span className="text-muted-foreground"> · {item.credential}</span>}
            </p>
            <p className="text-pretty text-muted-foreground">{item.body}</p>
          </div>
        </Tile>
      ))}
    </div>
  );
}

type PlateState = {
  /** On screen and motion allowed: run the loops. */
  active: boolean;
  /** Has been seen at least once (or motion is off): one-shot drawings show. */
  seen: boolean;
};

function PlateFigure({ kind, ...state }: { kind: FormationItem["plate"] } & PlateState) {
  if (kind === "atom") return <AtomPlate {...state} />;
  if (kind === "signal") return <SignalPlate {...state} />;
  return <VoicePlate {...state} />;
}

/** A sheet of graph paper. Children animate only while it is on screen and motion is allowed. */
function Plate({ children }: { children: (state: PlateState) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-8% 0px -8% 0px" });
  const seenOnce = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const reduce = useReducedMotion() ?? false;
  const booted = useBooted();
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative aspect-[16/10] overflow-hidden rounded-xl bg-paper-shade text-foreground ring-1 ring-foreground/[0.06]"
      style={{
        backgroundImage:
          "linear-gradient(to right, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 6%, transparent) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
        backgroundPosition: "-1px -1px",
      }}
    >
      {children({ active: inView && booted && !reduce, seen: reduce || (seenOnce && booted) })}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Physics & chemistry: an atom, and the equations that make the world add up.
 * ------------------------------------------------------------------------- */

const ORBIT = "M -66 0 A 66 21 0 1 1 66 0 A 66 21 0 1 1 -66 0";
/** Resting electron positions for when motion is off: points on the ellipse. */
const ELECTRONS_AT_REST: [number, number][] = [
  [66, 0],
  [-50, 13.6],
  [-22.6, -19.7],
];
const EQUATIONS = ["F = ma", "PV = nRT", "v = fλ", "E = hν", "2H₂ + O₂ → 2H₂O"];

function AtomPlate({ active }: PlateState) {
  const svg = useRef<SVGSVGElement>(null);
  const [eq, setEq] = useState(0);

  // SMIL keeps the orbits smooth and off the main thread; pause it off screen.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (active) el.unpauseAnimations();
    else el.pauseAnimations();
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setEq((n) => (n + 1) % EQUATIONS.length), 2600);
    return () => window.clearInterval(id);
  }, [active]);

  return (
    <>
      <svg ref={svg} viewBox="0 0 200 125" className="absolute inset-0 size-full">
        <g transform="translate(100 60)">
          {[0, 60, 120].map((deg, i) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path d={ORBIT} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={0.7} />
              <circle
                r={2.4}
                className="fill-foreground"
                cx={active ? 0 : ELECTRONS_AT_REST[i][0]}
                cy={active ? 0 : ELECTRONS_AT_REST[i][1]}
              >
                {active && (
                  <animateMotion dur={`${3.4 + i * 1.1}s`} begin={`-${i * 0.9}s`} repeatCount="indefinite" path={ORBIT} />
                )}
              </circle>
            </g>
          ))}
          <motion.circle
            r={7}
            fill="none"
            stroke="var(--vermilion)"
            strokeWidth={0.8}
            initial={{ scale: 1, opacity: 0 }}
            animate={active ? { scale: [1, 2.4], opacity: [0.55, 0] } : { scale: 1, opacity: 0 }}
            transition={active ? { duration: 2.6, repeat: Infinity, ease: EASE_OUT_EXPO } : { duration: 0.3 }}
          />
          <circle r={6.5} fill="var(--vermilion)" />
          <circle r={2.2} cx={-1.8} cy={-1.6} fill="oklch(1 0 0 / 0.35)" />
        </g>
      </svg>
      <span className="absolute top-3 left-3.5 eyebrow text-[0.625rem]">Fig. 1 · Atom</span>
      <div className="absolute right-3.5 bottom-2.5 h-7 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={eq}
            className="block font-serif text-lg leading-7 italic"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          >
            {EQUATIONS[eq]}
          </motion.span>
        </AnimatePresence>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Electronics & communication: an analog signal, sampled and quantised.
 * ------------------------------------------------------------------------- */

const W = 200;
const MID = 64;
const AMP = 32;
const X0 = 12;
const X1 = 188;
const wave = (x: number) => MID - AMP * Math.sin(((x - X0) / (X1 - X0)) * Math.PI * 3);

const ANALOG = (() => {
  const pts: string[] = [];
  for (let x = X0; x <= X1; x += 2) pts.push(`${x.toFixed(1)} ${wave(x).toFixed(2)}`);
  return `M ${pts.join(" L ")}`;
})();

const STEP = 11;
const SAMPLES = Array.from({ length: Math.floor((X1 - X0) / STEP) + 1 }, (_, i) => X0 + i * STEP);
const LEVEL = 8; // quantisation step in px
const quantise = (y: number) => MID + Math.round((y - MID) / LEVEL) * LEVEL;
const DIGITAL = SAMPLES.map((x, i) => {
  const y = quantise(wave(x)).toFixed(1);
  const end = Math.min(x + STEP, X1);
  return i === 0 ? `M ${x} ${y} H ${end}` : `V ${y} H ${end}`;
}).join(" ");

function SignalPlate({ active, seen: draw }: PlateState) {
  return (
    <>
      <svg viewBox={`0 0 ${W} 125`} className="absolute inset-0 size-full">
        <line x1={X0} x2={X1} y1={MID} y2={MID} stroke="currentColor" strokeOpacity={0.25} strokeWidth={0.6} strokeDasharray="2 3" />
        <motion.path
          d={ANALOG}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.7}
          strokeWidth={1.1}
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: draw ? 1 : 0 }}
          transition={{ duration: 1.6, ease: EASE_OUT_EXPO }}
        />
        <motion.path
          d={DIGITAL}
          fill="none"
          stroke="var(--vermilion)"
          strokeWidth={1.2}
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: draw ? 1 : 0 }}
          transition={{ duration: 1.8, ease: EASE_OUT_EXPO, delay: 0.5 }}
        />
        {SAMPLES.map((x, i) => (
          <motion.circle
            key={x}
            cx={x}
            cy={wave(x)}
            r={1.5}
            className="fill-foreground"
            initial={false}
            animate={{ opacity: draw ? 1 : 0 }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.05 }}
          />
        ))}
        {/* The read head: sweeps the signal while the plate is on screen. */}
        {active && (
          <motion.line
            x1={X0}
            x2={X0}
            y1={22}
            y2={106}
            stroke="var(--vermilion)"
            strokeOpacity={0.45}
            strokeWidth={0.7}
            initial={{ x: 0 }}
            animate={{ x: X1 - X0 }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "linear", delay: 1.6 }}
          />
        )}
      </svg>
      <span className="absolute top-3 left-3.5 eyebrow text-[0.625rem]">Fig. 2 · Sampling</span>
      <span className="absolute top-2.5 right-3.5 font-serif text-base italic">x(t)</span>
      <span className="absolute right-3.5 bottom-2.5 font-serif text-base text-vermilion italic">x[n]</span>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Speech & writing: a speech waveform with its loudest phrase inked.
 * ------------------------------------------------------------------------- */

const BARS = Array.from({ length: 34 }, (_, i) => {
  const t = i / 33;
  const envelope = 0.3 + 0.7 * Math.sin(Math.PI * t) ** 0.8;
  const texture = 0.55 + 0.45 * Math.abs(Math.sin(i * 2.17) * Math.cos(i * 0.73));
  return Math.max(0.12, envelope * texture);
});
const INKED = new Set([14, 15, 16, 17, 18, 19]);

function VoicePlate({ active }: PlateState) {
  return (
    <>
      <div className="absolute inset-x-5 top-9 bottom-10 flex items-center justify-between">
        {BARS.map((h, i) => (
          <motion.span
            key={i}
            className={cn("block h-full w-[2.5px] origin-center rounded-full", INKED.has(i) ? "bg-vermilion" : "bg-foreground/55")}
            initial={false}
            animate={active ? { scaleY: [h, h * 0.4, h * 0.85, h] } : { scaleY: h }}
            transition={
              active
                ? { duration: 1.3 + (i % 5) * 0.18, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.09 }
                : { duration: 0.4 }
            }
          />
        ))}
      </div>
      <span className="absolute top-3 left-3.5 eyebrow text-[0.625rem]">Fig. 3 · Speech</span>
      <span aria-hidden className="absolute top-0 right-3 font-serif text-5xl leading-none text-foreground/15">
        &ldquo;
      </span>
      <div className="absolute inset-x-5 bottom-3.5 flex items-center gap-2.5 text-[0.625rem] text-muted-foreground numerals">
        <span>0:00</span>
        <span className="relative h-px flex-1 overflow-hidden bg-foreground/15">
          <motion.span
            className="absolute inset-y-0 left-0 w-full origin-left bg-vermilion"
            initial={false}
            animate={active ? { scaleX: [0, 1] } : { scaleX: 0.42 }}
            transition={active ? { duration: 9, repeat: Infinity, ease: "linear" } : { duration: 0.4 }}
          />
        </span>
        <span>4:12</span>
      </div>
    </>
  );
}
