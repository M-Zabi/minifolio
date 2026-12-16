"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import {
  AccessibilityIcon,
  ArrowUpRightIcon,
  BadgeCheckIcon,
  CloudIcon,
  GaugeIcon,
  GitBranchIcon,
  LayersIcon,
  LockIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { GlyphWall } from "@/components/home/glyph-wall";
import { SheetLink } from "@/components/home/home-sheets";
import { BrandMark } from "@/components/site/brand-mark";
import { brandIcons } from "@/components/site/primitives";
import { Tricolor } from "@/components/site/tricolor";
import { useBooted } from "@/hooks/use-boot";
import { useNow } from "@/hooks/use-client";
import { site, socialLinks } from "@/lib/site";
import { cn, round2 } from "@/lib/utils";

const MotionCard = motion.create(Card);

/* On-ink type and surfaces, defined once so every row agrees. */
const FG = "text-[oklch(0.965_0_0)]";
const MUTED = "text-[oklch(0.965_0_0/0.58)]";
const SUBTLE = "text-[oklch(0.965_0_0/0.42)]";
const LABEL = "text-[0.6875rem] font-medium tracking-[0.12em] uppercase";
const PANEL = "rounded-xl bg-[oklch(1_0_0/0.035)] ring-1 ring-inset ring-[oklch(1_0_0/0.075)]";
const GOLD = "oklch(0.86 0.11 82)";
const EMBER = "oklch(0.64 0.19 36)";

/* ----------------------------------------------------------------------------
 * Data: presence from working hours, XP from the career year
 * ------------------------------------------------------------------------- */

const presenceFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  hour12: false,
  weekday: "short",
});

type Presence = { label: string; detail: string; dot: string; pulse: boolean };

function presenceAt(date: Date | null): Presence {
  if (!date) return { label: "Connecting", detail: "Checking status", dot: "bg-[oklch(0.6_0_0)]", pulse: false };
  const parts = Object.fromEntries(presenceFormat.formatToParts(date).map((p) => [p.type, p.value]));
  const h = Number(parts.hour) % 24;
  const weekend = parts.weekday === "Sat" || parts.weekday === "Sun";
  if (!weekend && h >= 9 && h < 19)
    return { label: "Online", detail: "In focus mode · replies today", dot: "bg-[oklch(0.78_0.16_150)]", pulse: true };
  if (h >= 7 && h < 23)
    return {
      label: "Away",
      detail: weekend ? "Weekend · replies Monday" : "Back at 9:00 IST",
      dot: "bg-[oklch(0.83_0.14_80)]",
      pulse: false,
    };
  return { label: "Offline", detail: "Recharging · back at 9:00 IST", dot: "bg-[oklch(0.6_0_0)]", pulse: false };
}

const nextLevelFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

/** Progress through the current career year: the "XP" toward the next level. */
function xpAt(careerStart: string, now: Date) {
  const month = Number(careerStart.split("-")[1] ?? 1) - 1;
  let last = new Date(now.getFullYear(), month, 1);
  if (last > now) last = new Date(now.getFullYear() - 1, month, 1);
  const next = new Date(last.getFullYear() + 1, month, 1);
  return {
    progress: (now.getTime() - last.getTime()) / (next.getTime() - last.getTime()),
    daysLeft: Math.ceil((next.getTime() - now.getTime()) / 86_400_000),
    nextOn: nextLevelFormat.format(next),
  };
}

/* ----------------------------------------------------------------------------
 * Motion: one choreographed cascade for the whole card
 * ------------------------------------------------------------------------- */

const cascade: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.085, delayChildren: 0.25 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: EASE_OUT_EXPO } },
};

function CountUp({ value, pad = 0, delay = 0.9 }: { value: number; pad?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const booted = useBooted();
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => String(Math.round(v)).padStart(pad, "0"));

  useEffect(() => {
    if (!inView || !booted) return;
    const controls = animate(mv, value, { duration: reduce ? 0 : 1.8, ease: EASE_OUT_EXPO, delay: reduce ? 0 : delay });
    return () => controls.stop();
  }, [booted, delay, inView, mv, reduce, value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <motion.span ref={ref} aria-hidden>
        {text}
      </motion.span>
    </>
  );
}

/* ----------------------------------------------------------------------------
 * Avatar: the MZ mark on glass inside the XP ring; the only part that tilts
 * ------------------------------------------------------------------------- */

const RING = 46;
const RING_C = 2 * Math.PI * RING;

function Avatar({ level, xp, show }: { level: number; xp: number | null; show: boolean }) {
  const reduce = useReducedMotion();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const spring = { stiffness: 180, damping: 18, mass: 0.5 };
  const rotateY = useSpring(useTransform(tx, [-0.5, 0.5], [-18, 18]), spring);
  const rotateX = useSpring(useTransform(ty, [-0.5, 0.5], [16, -16]), spring);
  const glare = useTransform(
    [tx, ty],
    ([x, y]) => `radial-gradient(circle at ${((x as number) + 0.5) * 100}% ${((y as number) + 0.5) * 100}%, oklch(1 0 0 / 0.5), transparent 55%)`
  );
  const progress = xp ?? 0;
  // The arc's leading edge, for the glowing knob.
  const angle = progress * 2 * Math.PI - Math.PI / 2;
  const knob = { x: 50 + RING * Math.cos(angle), y: 50 + RING * Math.sin(angle) };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    tx.set((e.clientX - r.left) / r.width - 0.5);
    ty.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    tx.set(0);
    ty.set(0);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 700, transformStyle: "preserve-3d" }}
      className="group/avatar relative size-[7.25rem] shrink-0 @[26rem]:size-[8rem]"
    >
      {/* soft ember halo */}
      <motion.span
        aria-hidden
        className="absolute inset-[14%] rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${EMBER}, transparent 70%)` }}
        initial={{ opacity: 0 }}
        animate={show ? { opacity: [0.35, 0.6, 0.35] } : undefined}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* XP ring */}
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="profile-xp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={GOLD} />
            <stop offset="1" stopColor={EMBER} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={RING} fill="none" stroke="oklch(1 0 0 / 0.08)" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
          return (
            <line
              key={i}
              x1={round2(50 + (RING - 4.5) * Math.cos(a))}
              y1={round2(50 + (RING - 4.5) * Math.sin(a))}
              x2={round2(50 + (RING - 3) * Math.cos(a))}
              y2={round2(50 + (RING - 3) * Math.sin(a))}
              stroke="oklch(1 0 0 / 0.22)"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          );
        })}
        <motion.circle
          cx="50"
          cy="50"
          r={RING}
          fill="none"
          stroke="url(#profile-xp)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={RING_C}
          transform="rotate(-90 50 50)"
          initial={{ strokeDashoffset: RING_C }}
          animate={{ strokeDashoffset: show ? RING_C * (1 - progress) : RING_C }}
          transition={{ duration: 2, ease: EASE_OUT_EXPO, delay: 0.55 }}
        />
        {xp !== null && (
          <motion.circle
            cx={knob.x}
            cy={knob.y}
            r="2.6"
            fill={GOLD}
            initial={{ opacity: 0, scale: 0 }}
            animate={show ? { opacity: 1, scale: [1, 1.35, 1] } : undefined}
            transition={{ opacity: { delay: 2, duration: 0.3 }, scale: { delay: 2.2, duration: 2.4, repeat: Infinity, ease: "easeInOut" } }}
            style={{ filter: `drop-shadow(0 0 3px ${GOLD})`, transformBox: "fill-box", transformOrigin: "center" }}
          />
        )}
      </svg>

      {/* glass medallion with the MZ mark, lifted above the ring */}
      <motion.div className="absolute inset-[13%]" style={{ z: 30 }}>
        <motion.div
          className="relative grid size-full place-items-center overflow-hidden rounded-full shadow-[0_14px_30px_-10px_oklch(0.45_0.17_33/0.8),inset_0_1px_0_oklch(1_0_0/0.35),inset_0_-10px_20px_-8px_oklch(0.3_0.12_30/0.6)]"
          style={{ background: `linear-gradient(150deg, oklch(0.8 0.13 72), ${EMBER} 52%, oklch(0.42 0.15 30))` }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={show ? { scale: 1, opacity: 1 } : undefined}
          transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.35 }}
        >
          {site.avatar ? (
            <Image src={site.avatar} alt={site.name} fill sizes="8rem" className="object-cover" />
          ) : (
            <BrandMark className="relative h-auto w-[58%] text-[oklch(0.99_0.01_80)] drop-shadow-[0_2px_6px_oklch(0.3_0.12_30/0.6)]" />
          )}
          {/* glass: a top highlight and a slow light sweep */}
          <span aria-hidden className="pointer-events-none absolute inset-x-[12%] top-[6%] h-[42%] rounded-full bg-[linear-gradient(to_bottom,oklch(1_0_0/0.42),transparent)]" />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 animate-shine bg-gradient-to-r from-transparent via-white/40 to-transparent motion-reduce:hidden" />
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover/avatar:opacity-100"
            style={{ background: glare }}
          />
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/25" />
        </motion.div>
      </motion.div>

      {/* level chip, nearest the viewer */}
      <motion.div
        className="absolute -right-1 bottom-1"
        style={{ z: 55 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={show ? { scale: 1, opacity: 1 } : undefined}
        transition={{ type: "spring", stiffness: 380, damping: 20, delay: 1.1 }}
      >
        <span className="flex items-baseline gap-0.5 rounded-full bg-[oklch(0.16_0_0)] px-2.5 py-1 shadow-[0_6px_16px_-6px_oklch(0_0_0/0.8)] ring-1 ring-[oklch(0.86_0.11_82/0.55)]">
          <span className="text-[0.5625rem] font-semibold tracking-[0.14em] text-[oklch(0.86_0.11_82)] uppercase">Lv</span>
          <span className={cn("font-serif text-base leading-none numerals", FG)}>{level}</span>
        </span>
      </motion.div>
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------
 * XP meter: one segment per month of the career year
 * ------------------------------------------------------------------------- */

function XpMeter({ progress, show }: { progress: number | null; show: boolean }) {
  const filled = (progress ?? 0) * 12;
  return (
    <div className="grid grid-cols-12 gap-1" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, filled - i));
        const current = fill > 0 && fill < 1;
        return (
          <span key={i} className="relative h-2 overflow-hidden rounded-[3px] bg-[oklch(1_0_0/0.08)]">
            <motion.span
              className="absolute inset-y-0 left-0 origin-left rounded-[3px]"
              style={{
                width: `${fill * 100}%`,
                background: `linear-gradient(90deg, ${EMBER}, color-mix(in oklch, ${EMBER}, ${GOLD} ${Math.round((i / 11) * 100)}%))`,
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: show ? 1 : 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.9 + i * 0.06 }}
            />
            {current && (
              <span className="absolute inset-y-0 w-full animate-shimmer bg-gradient-to-r from-transparent via-white/45 to-transparent motion-reduce:hidden" />
            )}
          </span>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Achievements: metallic medallions with labels
 * ------------------------------------------------------------------------- */

const TIERS = {
  legendary: { face: `linear-gradient(150deg, oklch(0.8 0.13 72), ${EMBER} 55%, oklch(0.45 0.16 30))`, icon: "text-[oklch(0.99_0_0)]", label: "Legendary" },
  epic: { face: "linear-gradient(150deg, oklch(0.95 0.07 90), oklch(0.8 0.12 80) 50%, oklch(0.6 0.11 66))", icon: "text-[oklch(0.28_0.04_70)]", label: "Epic" },
  rare: { face: "linear-gradient(150deg, oklch(0.97 0 0), oklch(0.82 0.005 250) 50%, oklch(0.6 0.01 250))", icon: "text-[oklch(0.28_0_0)]", label: "Rare" },
} as const;

const ICONS = {
  layers: LayersIcon,
  gauge: GaugeIcon,
  accessibility: AccessibilityIcon,
  users: UsersIcon,
  git: GitBranchIcon,
  cloud: CloudIcon,
  sparkles: SparklesIcon,
} as const;

function Medallion({ a, i, show }: { a: (typeof site.achievements)[number]; i: number; show: boolean }) {
  const tier = TIERS[a.tier];
  const Icon = a.unlocked ? ICONS[a.icon] : LockIcon;
  return (
    <li className="flex min-w-0 flex-col items-center gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            type="button"
            aria-label={`${a.title}${a.unlocked ? `, ${tier.label}` : " (locked)"}: ${a.detail}`}
            initial={{ opacity: 0, scale: 0.4, rotate: -40 }}
            animate={show ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 1.25 + i * 0.09 }}
            whileHover={{ y: -3, scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="group/medal relative grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.86_0.11_82/0.8)] @[26rem]:size-12"
          >
            {a.unlocked ? (
              <>
                <span
                  className="absolute inset-0 rounded-full shadow-[0_8px_18px_-8px_oklch(0_0_0/0.9),inset_0_1px_0_oklch(1_0_0/0.5),inset_0_-3px_6px_oklch(0_0_0/0.25)]"
                  style={{ background: tier.face }}
                />
                <span className="absolute inset-[3px] rounded-full ring-1 ring-inset ring-white/30" />
                <span className="absolute inset-0 overflow-hidden rounded-full">
                  <span className="absolute inset-y-0 -left-full w-2/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 ease-out-expo group-hover/medal:translate-x-[260%]" />
                </span>
                <Icon className={cn("relative size-[1.15rem]", tier.icon)} strokeWidth={2} aria-hidden />
              </>
            ) : (
              <>
                <span className="absolute inset-0 rounded-full border border-dashed border-[oklch(1_0_0/0.28)] bg-[oklch(1_0_0/0.03)]" />
                <Icon className="relative size-4 text-[oklch(1_0_0/0.42)]" aria-hidden />
              </>
            )}
          </motion.button>
        </TooltipTrigger>
        <TooltipContent className="flex max-w-56 flex-col gap-0.5">
          <span className="font-medium">
            {a.title}
            <span className="ml-1.5 opacity-60">{a.unlocked ? tier.label : "Locked"}</span>
          </span>
          <span className="opacity-80">{a.detail}</span>
        </TooltipContent>
      </Tooltip>
      <span className={cn("hidden w-full truncate text-center text-[0.625rem] leading-tight @[24rem]:block", a.unlocked ? MUTED : SUBTLE)}>{a.title}</span>
    </li>
  );
}

/* ----------------------------------------------------------------------------
 * Ship log: projects in flight each year, from the project data
 * ------------------------------------------------------------------------- */

function ShipLog({ log, show }: { log: { year: number; count: number }[]; show: boolean }) {
  if (log.length === 0) return null;
  const max = Math.max(1, ...log.map((l) => l.count));
  const first = log[0].year;
  const last = log[log.length - 1].year;
  const peak = log.reduce((a, b) => (b.count > a.count ? b : a));
  return (
    <div className={cn(PANEL, "flex flex-col gap-3 p-4")}>
      <div className="flex items-baseline justify-between gap-3">
        <p className={cn(LABEL, MUTED, "whitespace-nowrap")}>Ship log</p>
        <p className={cn("truncate text-xs numerals", SUBTLE)}>
          <span className="hidden @[24rem]:inline">Projects in flight · </span>peak <span className={MUTED}>{peak.count}</span> in {peak.year}
        </p>
      </div>
      <ul className="flex h-14 items-end gap-1.5" aria-label="Projects in flight by year">
        {log.map((l, i) => {
          const current = i === log.length - 1;
          return (
            <li key={l.year} className="flex h-full flex-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    aria-label={`${l.year}: ${l.count} ${l.count === 1 ? "project" : "projects"}`}
                    className="group/bar flex h-full w-full items-end rounded-[3px] outline-none focus-visible:ring-1 focus-visible:ring-[oklch(0.86_0.11_82/0.7)]"
                  >
                    <motion.span
                      className="w-full origin-bottom rounded-t-[4px] rounded-b-[2px] transition-[filter] duration-300 group-hover/bar:brightness-125"
                      style={{
                        height: `${Math.max(8, (l.count / max) * 100)}%`,
                        background: current
                          ? `linear-gradient(to top, ${EMBER}, ${GOLD})`
                          : `linear-gradient(to top, oklch(1 0 0 / 0.1), oklch(1 0 0 / ${0.14 + (l.count / max) * 0.14}))`,
                        boxShadow: current ? `0 0 14px -2px color-mix(in oklch, ${EMBER} 70%, transparent)` : undefined,
                      }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: show ? 1 : 0 }}
                      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 1.05 + i * 0.06 }}
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {l.year}: {l.count} {l.count === 1 ? "project" : "projects"} in flight
                </TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>
      <div className={cn("flex justify-between text-[0.625rem] numerals", SUBTLE)}>
        <span>{first}</span>
        <span>{last}</span>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * The card
 * ------------------------------------------------------------------------- */

type ProfileTileProps = {
  level: number;
  careerStart: string;
  projects: number;
  tools: number;
  /** Projects in flight per year, oldest first: drives the ship log. */
  log: { year: number; count: number }[];
};

export function ProfileTile({ level, careerStart, projects, tools, log }: ProfileTileProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const booted = useBooted();
  const [hovered, setHovered] = useState(false);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const show = booted && inView;
  const now = useNow(60_000);
  const presence = presenceAt(now);
  const xp = now ? xpAt(careerStart, now) : null;
  const unlocked = site.achievements.filter((a) => a.unlocked).length;
  const handle = socialLinks[0]?.handle ?? `@${site.name.toLowerCase()}`;
  const since = careerStart.slice(0, 4);

  // A soft light follows the pointer across the card; the card itself stays flat.
  const px = useMotionValue(50);
  const py = useMotionValue(0);
  const light = useTransform(
    [px, py],
    ([x, y]) => `radial-gradient(520px circle at ${x}% ${y}%, oklch(1 0 0 / 0.07), transparent 45%)`
  );
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 100);
    py.set(((e.clientY - r.top) / r.height) * 100);
  };

  const stats = [
    { label: "Years", value: level, suffix: "+" },
    { label: "Shipped", value: projects, pad: 2 },
    { label: "Loadout", value: tools },
    { label: "Badges", value: unlocked, of: site.achievements.length },
  ];

  return (
    <div ref={ref} style={{ gridArea: "profile" }} onPointerEnter={() => setHovered(true)} onPointerMove={onMove} className="group/player relative">
      <MotionCard
        role="region"
        aria-label="Player profile"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={show ? { opacity: 1, y: 0, scale: 1 } : undefined}
        transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
        className={cn(
          "profile-frame @container relative isolate h-full gap-0 overflow-hidden rounded-2xl bg-[oklch(0.14_0_0)] py-0 ring-0",
          "shadow-[0_30px_70px_-34px_oklch(0.15_0_0/0.85),0_2px_6px_-2px_oklch(0_0_0/0.4)] transition-shadow duration-700 hover:shadow-[0_40px_90px_-34px_oklch(0.5_0.17_33/0.55),0_2px_6px_-2px_oklch(0_0_0/0.4)]",
          FG
        )}
      >
        {/* Material: warm key light, fine grain, pointer light */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(90% 50% at 85% -5%, color-mix(in oklch, ${EMBER} 26%, transparent), transparent 70%), radial-gradient(70% 40% at 0% 0%, oklch(1 0 0 / 0.05), transparent 70%)`,
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/player:opacity-100"
          style={{ background: light }}
        />
        <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-1000 ease-out-expo group-hover/player:opacity-100">
          {hovered && <GlyphWall script="starship" tone="ink" />}
        </span>

        <motion.div
          className="relative flex h-full flex-col justify-between gap-4 p-5 sm:p-6"
          variants={cascade}
          initial="hidden"
          animate={show ? "show" : "hidden"}
        >
          {/* Header: presence and tier */}
          <motion.div variants={rise} className="flex items-center justify-between gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  tabIndex={0}
                  className="inline-flex items-center gap-2 rounded-full bg-[oklch(1_0_0/0.05)] py-1 pr-3 pl-2.5 text-xs font-medium ring-1 ring-inset ring-[oklch(1_0_0/0.09)] outline-none focus-visible:ring-[oklch(0.86_0.11_82/0.7)]"
                >
                  <span className="relative flex size-2">
                    {presence.pulse && <span className={cn("absolute inset-0 animate-ping-soft rounded-full", presence.dot)} />}
                    <span className={cn("relative size-2 rounded-full", presence.dot)} />
                  </span>
                  {presence.label}
                  <span className={cn("hidden font-normal @[24rem]:inline", SUBTLE)}>· {presence.detail}</span>
                </span>
              </TooltipTrigger>
              <TooltipContent>{presence.detail}</TooltipContent>
            </Tooltip>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase ring-1 ring-inset"
              style={{ color: GOLD, background: "oklch(0.86 0.11 82 / 0.08)", boxShadow: "inset 0 0 0 1px oklch(0.86 0.11 82 / 0.28)" }}
            >
              <span aria-hidden>✦</span> Legendary
            </span>
          </motion.div>

          {/* Identity */}
          <motion.div variants={rise} className="flex flex-col items-center gap-4 text-center @[22rem]:flex-row @[22rem]:items-center @[22rem]:text-left">
            <Avatar level={level} xp={xp?.progress ?? null} show={show} />
            <div className="flex min-w-0 flex-col gap-1.5 @[22rem]:items-start">
              <h2 className="flex items-center gap-1.5 font-serif text-[2rem] leading-none tracking-tight @[26rem]:text-[2.25rem]">
                {site.name}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={0} className="inline-grid outline-none" aria-label="Verified profile">
                      <BadgeCheckIcon className="size-5" style={{ color: GOLD }} strokeWidth={2} aria-hidden />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Verified: real projects, a real résumé</TooltipContent>
                </Tooltip>
              </h2>
              <p className="text-sm leading-snug">{site.title}</p>
              <p className={cn("text-xs numerals", MUTED)}>
                {handle} · {site.location.city}, {site.location.countryCode} · since {since}
              </p>
              <Tricolor className="h-[2.5px]" label={site.location.country} />
              <div className="mt-1 flex flex-wrap justify-center gap-1.5 @[22rem]:justify-start">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium"
                  style={{ color: "oklch(0.9 0.07 55)", background: `color-mix(in oklch, ${EMBER} 22%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${EMBER} 50%, transparent)` }}
                >
                  Main · Full-stack
                </span>
                <span className="rounded-full bg-[oklch(1_0_0/0.05)] px-2.5 py-0.5 text-[0.6875rem] ring-1 ring-inset ring-[oklch(1_0_0/0.1)]">
                  Off-role · Cloud &amp; AI
                </span>
              </div>
            </div>
          </motion.div>

          {/* Level */}
          <motion.div variants={rise} className={cn(PANEL, "flex flex-col gap-3 p-4")}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium">
                Level <span className="font-serif text-base numerals">{level}</span>
                <span className={cn("font-normal", MUTED)}> · {Math.round((xp?.progress ?? 0) * 100)}% to {level + 1}</span>
              </p>
              <p className={cn("text-xs numerals", MUTED)}>{xp ? `${xp.daysLeft} days left` : " "}</p>
            </div>
            <XpMeter progress={xp?.progress ?? null} show={show} />
            <div className={cn("flex justify-between text-[0.6875rem] numerals", SUBTLE)}>
              <span className="hidden @[24rem]:inline">XP earns one level per year shipped</span>
              <span className="@[24rem]:hidden">XP</span>
              <span>{xp ? `Lv ${level + 1} · ${xp.nextOn}` : " "}</span>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.dl variants={rise} className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-[oklch(1_0_0/0.075)] ring-1 ring-inset ring-[oklch(1_0_0/0.075)] @[22rem]:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className="group/stat flex flex-col gap-1 bg-[oklch(0.155_0_0)] px-3.5 py-3 transition-colors duration-300 hover:bg-[oklch(0.18_0_0)]">
                <dt className={cn(LABEL, "text-[0.625rem]", SUBTLE)}>{s.label}</dt>
                <dd className="font-serif text-[1.75rem] leading-none tracking-tight numerals">
                  <CountUp value={s.value} pad={s.pad} delay={0.9 + i * 0.08} />
                  {s.suffix && <span style={{ color: EMBER }}>{s.suffix}</span>}
                  {s.of && <span className={cn("text-base", SUBTLE)}>/{s.of}</span>}
                </dd>
              </div>
            ))}
          </motion.dl>

          {/* Ship log */}
          <motion.div variants={rise}>
            <ShipLog log={log} show={show} />
          </motion.div>

          {/* Achievements */}
          <motion.div variants={rise} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <p className={cn(LABEL, MUTED)}>Achievements</p>
              <p className={cn("text-xs numerals", SUBTLE)}>
                {unlocked} of {site.achievements.length} unlocked
              </p>
            </div>
            <ul className="grid grid-cols-5 gap-2">
              {site.achievements.map((a, i) => (
                <Medallion key={a.id} a={a} i={i} show={show} />
              ))}
            </ul>
          </motion.div>

          {/* Current quest */}
          <motion.div variants={rise} className={cn(PANEL, "relative overflow-hidden p-4 pl-5")}>
            <span aria-hidden className="absolute inset-y-4 left-0 w-0.5 rounded-full" style={{ background: `linear-gradient(${GOLD}, ${EMBER})` }} />
            <div className="flex items-center justify-between gap-3">
              <p className={cn(LABEL, MUTED)}>Current quest</p>
              <span className={cn("inline-flex items-center gap-1.5 text-[0.6875rem]", SUBTLE)}>
                <span className="relative flex size-1.5">
                  <span className="absolute inset-0 animate-ping-soft rounded-full bg-[oklch(0.78_0.16_150)] motion-reduce:hidden" />
                  <span className="relative size-1.5 rounded-full bg-[oklch(0.78_0.16_150)]" />
                </span>
                In progress
              </span>
            </div>
            <p className="mt-1.5 font-serif text-[1.125rem] leading-snug">{site.now[0]?.value}</p>
            {site.now.length > 1 && (
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {site.now.slice(1).map((n) => (
                  <li key={n.label} className={cn("max-w-full truncate rounded-full bg-[oklch(1_0_0/0.05)] px-2.5 py-0.5 text-[0.6875rem] ring-1 ring-inset ring-[oklch(1_0_0/0.08)]", MUTED)}>
                    {n.label}: {n.value}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>

          {/* Footer */}
          <motion.div variants={rise} className="flex items-center justify-between gap-3 border-t border-[oklch(1_0_0/0.08)] pt-4">
            <ul className="flex gap-1.5" aria-label="Linked accounts">
              {socialLinks.map(({ key, label, href, handle: h }) => {
                const Icon = brandIcons[key];
                return (
                  <li key={key}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${label} (${h})`}
                          className="grid size-8 place-items-center rounded-lg bg-[oklch(1_0_0/0.05)] ring-1 ring-inset ring-[oklch(1_0_0/0.08)] transition-[transform,background-color,box-shadow] duration-300 ease-out-expo outline-none hover:-translate-y-0.5 hover:bg-[oklch(1_0_0/0.1)] focus-visible:ring-[oklch(0.86_0.11_82/0.7)]"
                        >
                          <Icon className="size-4" stroke={1.6} />
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>{h}</TooltipContent>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
            <SheetLink
              href="/resume"
              view={{ kind: "resume" }}
              className="group/cv inline-flex items-center gap-1.5 rounded-full bg-[oklch(0.965_0_0)] px-3.5 py-1.5 text-xs font-medium text-[oklch(0.15_0_0)] transition-[transform,background-color] duration-300 ease-out-expo outline-none hover:-translate-y-0.5 hover:bg-white focus-visible:ring-2 focus-visible:ring-[oklch(0.86_0.11_82/0.8)]"
            >
              Résumé
              <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/cv:translate-x-px group-hover/cv:-translate-y-px" />
            </SheetLink>
          </motion.div>
        </motion.div>
      </MotionCard>
    </div>
  );
}
