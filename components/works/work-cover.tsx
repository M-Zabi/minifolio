"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

export type CoverWork = Pick<WorkItem, "title" | "kind" | "accent" | "screen" | "image">;

type SceneProps = { work: CoverWork; live: boolean; seen: boolean };

/**
 * A drawn cover for a project without screenshots: a small product scene in the project's accent.
 * Everything is sized in container units, so it reads the same at 300px or 1400px wide.
 * Decorative: the page around it carries the words.
 */
export function WorkCover({
  work,
  className,
  still = false,
  mark = true,
}: {
  work: CoverWork;
  className?: string;
  /** No ambient drift (small thumbnails, many on screen). */
  still?: boolean;
  /** Show the project's mark in the corner. */
  mark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-5% 0px -5% 0px" });
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const props: SceneProps = { work, live: inView && !still, seen: seen || still };

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("@container relative isolate overflow-hidden bg-paper-shade select-none", className)}
      style={{ "--accent": work.accent } as CSSProperties}
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(110% 90% at 88% 0%, color-mix(in oklch, var(--accent) 36%, transparent), transparent 62%), radial-gradient(80% 70% at 0% 100%, color-mix(in oklch, var(--accent) 22%, transparent), transparent 62%)",
        }}
      />
      <div
        className="absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage: "radial-gradient(color-mix(in oklch, var(--foreground) 13%, transparent) 1px, transparent 1.2px)",
          backgroundSize: "2.4cqw 2.4cqw",
          maskImage: "linear-gradient(to bottom, black, transparent 85%)",
        }}
      />
      {mark && <Mark title={work.title} />}
      {work.kind === "mobile" && <MobileScene {...props} />}
      {work.kind === "web" && <AppScene {...props} />}
      {work.kind === "dashboard" && <DashboardScene {...props} />}
      {work.kind === "commerce" && <CommerceScene {...props} />}
      {work.kind === "sites" && <SitesScene {...props} />}
      {work.kind === "system" && <SystemScene {...props} />}
    </div>
  );
}

/** A real screenshot when the project has one; otherwise the drawn cover. */
export function WorkVisual({
  work,
  className,
  sizes = "(min-width: 1024px) 60rem, 100vw",
  priority,
  still,
  mark,
  imgClassName,
}: {
  work: CoverWork;
  className?: string;
  sizes?: string;
  priority?: boolean;
  still?: boolean;
  mark?: boolean;
  imgClassName?: string;
}) {
  if (work.image) {
    return <RevealImage src={work.image} alt="" sizes={sizes} priority={priority} className={className} imgClassName={imgClassName} />;
  }
  return <WorkCover work={work} className={className} still={still} mark={mark} />;
}

/* ---------------------------------------------------------------------------
 * Shared parts
 * ------------------------------------------------------------------------- */

const ACCENT = "bg-[var(--accent)]";
const ON_ACCENT = "text-[oklch(0.99_0_0)]";

function Mark({ title }: { title: string }) {
  return (
    <div className="absolute top-[5%] left-[4%] z-10 flex items-center gap-[1cqw]">
      <span className={cn("grid size-[4.4cqw] place-items-center rounded-[1.2cqw] font-serif text-[2.4cqw] italic shadow-sm", ACCENT, ON_ACCENT)}>
        {title.charAt(0)}
      </span>
      <span className="text-[1.6cqw] font-medium tracking-tight">{title}</span>
    </div>
  );
}

/** Drifts gently while on screen; still otherwise (and under reduced motion, via MotionConfig). */
function Float({
  live,
  delay = 0,
  className,
  style,
  children,
}: {
  live: boolean;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      animate={live ? { y: ["0%", "-2.5%", "0%"] } : { y: "0%" }}
      transition={live ? { duration: 7, repeat: Infinity, ease: "easeInOut", delay } : { duration: 0.8, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

function Bar({ w, className }: { w: string; className?: string }) {
  return <span className={cn("block h-[0.9cqw] rounded-full bg-foreground/12", className)} style={{ width: w }} />;
}

function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("aspect-[9/19] rounded-[3.6cqw] bg-[oklch(0.17_0_0)] p-[0.6cqw] shadow-[0_2.4cqw_5cqw_-2cqw_oklch(0_0_0/0.45)]", className)}>
      <div className="relative flex h-full flex-col gap-[1.2cqw] overflow-hidden rounded-[3.1cqw] bg-card px-[1.6cqw] pt-[1.4cqw] pb-[1cqw]">
        <div className="flex items-center justify-between text-[1.05cqw] font-medium numerals">
          <span>9:41</span>
          <span className="h-[1.4cqw] w-[6cqw] rounded-full bg-[oklch(0.17_0_0)]" />
          <span className="flex gap-[0.3cqw]">
            <span className="size-[0.7cqw] rounded-full bg-foreground/70" />
            <span className="size-[0.7cqw] rounded-full bg-foreground/40" />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

function Browser({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-[1.6cqw] bg-card shadow-[0_2.4cqw_6cqw_-2.5cqw_oklch(0_0_0/0.4)] ring-1 ring-foreground/10", className)}>
      <div className="flex items-center gap-[0.6cqw] border-b border-foreground/8 bg-paper-shade/70 px-[1.4cqw] py-[1cqw]">
        <span className="size-[0.9cqw] rounded-full bg-[oklch(0.7_0.17_25)]" />
        <span className="size-[0.9cqw] rounded-full bg-[oklch(0.8_0.15_85)]" />
        <span className="size-[0.9cqw] rounded-full bg-[oklch(0.72_0.16_145)]" />
        <span className="mx-auto rounded-full bg-foreground/6 px-[3cqw] py-[0.35cqw] text-[1cqw] text-muted-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}

function Sparkline({ seen, className, area = false }: { seen: boolean; className?: string; area?: boolean }) {
  const d = "M0 30 C 12 26, 18 12, 30 16 S 48 28, 58 18 S 78 4, 100 8";
  return (
    <svg viewBox="0 0 100 34" preserveAspectRatio="none" className={className}>
      {area && <path d={`${d} L100 34 L0 34 Z`} fill="currentColor" opacity={0.14} />}
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: seen ? 1 : 0 }}
        transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.2 }}
      />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * Scenes
 * ------------------------------------------------------------------------- */

function MobileScene({ work, live, seen }: SceneProps) {
  const { heading, metric, items } = work.screen;
  return (
    <>
      <Float live={live} delay={1.2} className="absolute top-[20%] left-[56%] w-[21cqw] rotate-[7deg]">
        <Phone>
          <Bar w="55%" className="h-[1.1cqw] bg-foreground/20" />
          <div className="flex flex-1 items-end gap-[0.8cqw] pb-[2cqw]">
            {[46, 70, 38, 88, 60, 76].map((h, i) => (
              <motion.span
                key={i}
                className={cn("flex-1 origin-bottom rounded-t-[0.6cqw]", i === 3 ? ACCENT : "bg-foreground/12")}
                style={{ height: `${h}%` }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: seen ? 1 : 0 }}
                transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: 0.3 + i * 0.06 }}
              />
            ))}
          </div>
        </Phone>
      </Float>
      <Float live={live} className="absolute top-[10%] left-[29%] w-[26cqw]">
        <Phone>
          <p className="text-[1.9cqw] font-semibold tracking-tight">{heading}</p>
          <div className={cn("flex flex-col gap-[0.4cqw] rounded-[2cqw] p-[1.6cqw]", ACCENT, ON_ACCENT)}>
            <span className="text-[1cqw] opacity-80">{items[0]}</span>
            <span className="font-serif text-[3.3cqw] leading-none numerals">{metric}</span>
            <Sparkline seen={seen} className="mt-[0.6cqw] h-[4cqw] w-full" />
          </div>
          <ul className="flex flex-col gap-[1cqw]">
            {items.map((item, i) => (
              <li key={item} className="flex items-center gap-[1cqw]">
                <span className="size-[3cqw] shrink-0 rounded-full" style={{ background: `color-mix(in oklch, var(--accent) ${42 - i * 10}%, transparent)` }} />
                <span className="flex min-w-0 flex-1 flex-col gap-[0.4cqw]">
                  <span className="truncate text-[1.15cqw] font-medium">{item}</span>
                  <Bar w={`${70 - i * 14}%`} className="h-[0.6cqw]" />
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex justify-around border-t border-foreground/8 pt-[1cqw]">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn("size-[1.4cqw] rounded-[0.4cqw]", i === 0 ? ACCENT : "bg-foreground/15")} />
            ))}
          </div>
        </Phone>
      </Float>
      <Float live={live} delay={0.6} className="absolute top-[60%] left-[5%] w-[23cqw]">
        <div className="flex items-center gap-[1cqw] rounded-[1.6cqw] bg-card/95 p-[1.2cqw] shadow-[0_1.6cqw_4cqw_-1.6cqw_oklch(0_0_0/0.35)] ring-1 ring-foreground/8 backdrop-blur">
          <span className={cn("grid size-[3cqw] shrink-0 place-items-center rounded-[0.9cqw] font-serif text-[1.5cqw] italic", ACCENT, ON_ACCENT)}>
            {work.title.charAt(0)}
          </span>
          <span className="flex min-w-0 flex-col gap-[0.3cqw]">
            <span className="truncate text-[1.15cqw] font-medium">{items[1] ?? heading}</span>
            <span className="text-[0.95cqw] text-muted-foreground">now</span>
          </span>
        </div>
      </Float>
    </>
  );
}

function AppScene({ work, live, seen }: SceneProps) {
  const { heading, metric, items } = work.screen;
  return (
    <>
      <Float live={live} className="absolute top-[14%] right-[6%] left-[6%] h-[100%]">
        <Browser title={work.title} className="h-full">
          <div className="grid flex-1 grid-cols-[14cqw_minmax(0,1fr)]">
            <div className="flex flex-col gap-[1.1cqw] border-r border-foreground/8 p-[1.6cqw]">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={cn("flex items-center gap-[0.8cqw] rounded-[0.8cqw] px-[0.8cqw] py-[0.6cqw]", i === 0 && "bg-[color-mix(in_oklch,var(--accent)_16%,transparent)]")}>
                  <span className={cn("size-[1.2cqw] rounded-[0.35cqw]", i === 0 ? ACCENT : "bg-foreground/15")} />
                  <Bar w={`${60 - (i % 3) * 12}%`} className="h-[0.7cqw]" />
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-[1.6cqw] p-[2cqw]">
              <div className="flex items-end justify-between">
                <span className="flex flex-col gap-[0.4cqw]">
                  <span className="text-[1.1cqw] text-muted-foreground">{heading}</span>
                  <span className="font-serif text-[3.4cqw] leading-none tracking-tight numerals">{metric}</span>
                </span>
                <span className={cn("rounded-full px-[1.4cqw] py-[0.6cqw] text-[1.05cqw] font-medium", ACCENT, ON_ACCENT)}>New</span>
              </div>
              <div className="flex flex-col overflow-hidden rounded-[1.2cqw] ring-1 ring-foreground/8">
                {items.concat(items).slice(0, 5).map((item, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center gap-[1.2cqw] border-b border-foreground/6 px-[1.4cqw] py-[1cqw] last:border-0"
                    initial={{ opacity: 0, x: "-2%" }}
                    animate={{ opacity: seen ? 1 : 0, x: seen ? "0%" : "-2%" }}
                    transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.25 + i * 0.07 }}
                  >
                    <span className="w-[2cqw] font-serif text-[1.1cqw] text-muted-foreground italic numerals">{String(i + 1).padStart(2, "0")}</span>
                    <span className="size-[2.2cqw] rounded-full" style={{ background: `color-mix(in oklch, var(--accent) ${40 - i * 6}%, transparent)` }} />
                    <span className="flex-1 truncate text-[1.2cqw] font-medium">{item}</span>
                    <Bar w="18%" className="h-[0.7cqw]" />
                    <span className={cn("size-[1cqw] rounded-full", i === 0 ? ACCENT : "bg-foreground/15")} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </Browser>
      </Float>
      <Float live={live} delay={0.9} className="absolute top-[52%] right-[3%] w-[25cqw]">
        <div className="flex flex-col gap-[0.8cqw] rounded-[1.6cqw] bg-card p-[1.6cqw] shadow-[0_1.6cqw_4cqw_-1.6cqw_oklch(0_0_0/0.4)] ring-1 ring-foreground/8">
          <span className="flex items-center gap-[0.8cqw] text-[1.1cqw] font-medium">
            <span className={cn("size-[1.2cqw] rounded-full", ACCENT)} />
            {items[0]}
          </span>
          <Bar w="92%" />
          <Bar w="68%" />
          <Sparkline seen={seen} area className="mt-[0.4cqw] h-[5cqw] w-full text-[var(--accent)]" />
        </div>
      </Float>
    </>
  );
}

function DashboardScene({ work, live, seen }: SceneProps) {
  const { heading, metric, items } = work.screen;
  return (
    <>
      <Float live={live} className="absolute top-[14%] right-[6%] left-[6%] h-[100%]">
        <Browser title={work.title} className="h-full">
          <div className="flex flex-col gap-[1.6cqw] p-[2cqw]">
            <div className="grid grid-cols-3 gap-[1.2cqw]">
              {[metric, "", ""].map((m, i) => (
                <div key={i} className={cn("flex flex-col gap-[0.7cqw] rounded-[1.2cqw] p-[1.4cqw] ring-1 ring-foreground/8", i === 0 && cn(ACCENT, ON_ACCENT, "ring-0"))}>
                  <span className={cn("text-[1cqw]", i === 0 ? "opacity-80" : "text-muted-foreground")}>{i === 0 ? heading : items[i] ?? ""}</span>
                  {i === 0 ? <span className="font-serif text-[3cqw] leading-none numerals">{m}</span> : <Bar w={`${55 + i * 12}%`} className="h-[1.6cqw]" />}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-[1.2cqw]">
              <div className="flex flex-col gap-[1cqw] rounded-[1.2cqw] p-[1.4cqw] ring-1 ring-foreground/8">
                <Bar w="35%" className="h-[0.8cqw] bg-foreground/20" />
                <Sparkline seen={seen} area className="h-[14cqw] w-full text-[var(--accent)]" />
              </div>
              <div className="flex flex-col gap-[1cqw] rounded-[1.2cqw] p-[1.4cqw] ring-1 ring-foreground/8">
                {items.map((item, i) => (
                  <div key={item} className="flex flex-col gap-[0.5cqw]">
                    <span className="flex justify-between text-[1.05cqw]">
                      <span className="truncate font-medium">{item}</span>
                      <span className="text-muted-foreground numerals">{96 - i * 11}%</span>
                    </span>
                    <span className="h-[0.8cqw] overflow-hidden rounded-full bg-foreground/8">
                      <motion.span
                        className={cn("block h-full origin-left rounded-full", ACCENT)}
                        style={{ width: `${96 - i * 11}%` }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: seen ? 1 : 0 }}
                        transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 0.4 + i * 0.12 }}
                      />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Browser>
      </Float>
      <Float live={live} delay={1} className="absolute top-[63%] left-[3%] w-[24cqw]">
        <div className="flex items-start gap-[1cqw] rounded-[1.6cqw] bg-card p-[1.4cqw] shadow-[0_1.6cqw_4cqw_-1.6cqw_oklch(0_0_0/0.4)] ring-1 ring-foreground/8">
          <span className={cn("grid size-[2.6cqw] shrink-0 place-items-center rounded-full text-[1.3cqw]", ACCENT, ON_ACCENT)}>✓</span>
          <span className="flex min-w-0 flex-1 flex-col gap-[0.5cqw]">
            <span className="truncate text-[1.15cqw] font-medium">{items[0]}</span>
            <Bar w="80%" className="h-[0.6cqw]" />
          </span>
        </div>
      </Float>
    </>
  );
}

function CommerceScene({ work, live, seen }: SceneProps) {
  const { heading, metric, items } = work.screen;
  const products = [...items, heading].slice(0, 4);
  return (
    <>
      <Float live={live} className="absolute top-[14%] right-[6%] left-[6%] h-[100%]">
        <Browser title={work.title} className="h-full">
          <div className="flex flex-col gap-[1.6cqw] p-[2cqw]">
            <div className="flex items-center justify-between">
              <span className="font-serif text-[2.2cqw] italic">{work.title}</span>
              <span className="h-[2.6cqw] w-[24cqw] rounded-full bg-foreground/6" />
              <span className="relative grid size-[2.8cqw] place-items-center rounded-full ring-1 ring-foreground/12">
                <span className="size-[1.1cqw] rounded-[0.3cqw] bg-foreground/40" />
                <span className={cn("absolute -top-[0.4cqw] -right-[0.4cqw] grid size-[1.6cqw] place-items-center rounded-full text-[0.9cqw]", ACCENT, ON_ACCENT)}>2</span>
              </span>
            </div>
            <div className={cn("flex items-end justify-between rounded-[1.4cqw] p-[2cqw]", ACCENT, ON_ACCENT)}>
              <span className="flex flex-col gap-[0.4cqw]">
                <span className="text-[1.1cqw] opacity-80">{heading}</span>
                <span className="font-serif text-[3cqw] leading-none">{items[0]}</span>
              </span>
              <span className="font-serif text-[2.4cqw] numerals">{metric}</span>
            </div>
            <div className="grid grid-cols-4 gap-[1.2cqw]">
              {products.map((p, i) => (
                <motion.div
                  key={`${p}-${i}`}
                  className="flex flex-col gap-[0.8cqw]"
                  initial={{ opacity: 0, y: "6%" }}
                  animate={{ opacity: seen ? 1 : 0, y: seen ? "0%" : "6%" }}
                  transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.3 + i * 0.08 }}
                >
                  <span
                    className="relative grid aspect-square place-items-center overflow-hidden rounded-[1.2cqw]"
                    style={{ background: `color-mix(in oklch, var(--accent) ${14 + (i % 2) * 10}%, var(--card))` }}
                  >
                    <span
                      className="size-[60%] rounded-full"
                      style={{ background: `radial-gradient(circle at 35% 30%, color-mix(in oklch, var(--accent) 55%, white), var(--accent))` }}
                    />
                  </span>
                  <span className="truncate text-[1.1cqw] font-medium">{p}</span>
                  <Bar w="45%" className="h-[0.7cqw]" />
                </motion.div>
              ))}
            </div>
          </div>
        </Browser>
      </Float>
      <Float live={live} delay={0.8} className="absolute top-[64%] right-[3%] w-[22cqw]">
        <div className="flex items-center gap-[1cqw] rounded-full bg-[oklch(0.17_0_0)] py-[1cqw] pr-[1.8cqw] pl-[1cqw] text-[1.15cqw] text-[oklch(0.97_0_0)] shadow-[0_1.6cqw_4cqw_-1.6cqw_oklch(0_0_0/0.5)]">
          <span className={cn("grid size-[2.2cqw] place-items-center rounded-full text-[1.1cqw]", ACCENT, ON_ACCENT)}>✓</span>
          Added to cart
        </div>
      </Float>
    </>
  );
}

function ScoreRing({ value, label, seen, delay }: { value: number; label: string; seen: boolean; delay: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <span className="flex flex-col items-center gap-[0.6cqw]">
      <span className="relative grid size-[6cqw] place-items-center">
        <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
          <circle cx={18} cy={18} r={r} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={3} />
          <motion.circle
            cx={18}
            cy={18}
            r={r}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: seen ? c * (1 - value / 100) : c }}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay }}
          />
        </svg>
        <span className="font-serif text-[1.8cqw] numerals">{value}</span>
      </span>
      <span className="text-[0.95cqw] text-muted-foreground">{label}</span>
    </span>
  );
}

function SitesScene({ work, live, seen }: SceneProps) {
  const { heading, metric, items } = work.screen;
  const score = Number(metric) || 98;
  return (
    <>
      <Float live={live} delay={1.4} className="absolute top-[22%] left-[6%] w-[44cqw] -rotate-[6deg] opacity-80">
        <Browser title="studio" className="h-[34cqw]">
          <div className="flex flex-col gap-[1cqw] p-[2cqw]">
            <Bar w="60%" className="h-[2.2cqw] bg-foreground/20" />
            <Bar w="80%" />
            <span className="mt-[1cqw] h-[12cqw] rounded-[1.2cqw]" style={{ background: "color-mix(in oklch, var(--accent) 18%, transparent)" }} />
          </div>
        </Browser>
      </Float>
      <Float live={live} delay={0.7} className="absolute top-[18%] right-[5%] w-[44cqw] rotate-[6deg] opacity-80">
        <Browser title="launch" className="h-[34cqw]">
          <div className="grid grid-cols-2 gap-[1cqw] p-[2cqw]">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-[9cqw] rounded-[1cqw] bg-foreground/6" />
            ))}
          </div>
        </Browser>
      </Float>
      <Float live={live} className="absolute top-[16%] left-1/2 w-[54cqw] -translate-x-1/2">
        <Browser title={work.title} className="h-[52cqw]">
          <div className="flex flex-col items-center gap-[1.4cqw] px-[3cqw] pt-[3.4cqw] text-center">
            <span className="rounded-full bg-foreground/6 px-[1.4cqw] py-[0.4cqw] text-[1cqw] text-muted-foreground">{heading}</span>
            <span className="font-serif text-[3.8cqw] leading-[1.05] tracking-tight">
              Make it <span className="text-[var(--accent)] italic">unmissable.</span>
            </span>
            <Bar w="62%" />
            <span className={cn("mt-[0.6cqw] rounded-full px-[2cqw] py-[0.8cqw] text-[1.15cqw] font-medium", ACCENT, ON_ACCENT)}>Get started</span>
            <div className="mt-[1.6cqw] flex gap-[3cqw]">
              {items.map((label, i) => (
                <ScoreRing key={label} value={Math.max(90, score - i)} label={label} seen={seen} delay={0.4 + i * 0.15} />
              ))}
            </div>
          </div>
        </Browser>
      </Float>
    </>
  );
}

function SystemScene({ work, live, seen }: SceneProps) {
  const { items } = work.screen;
  const tints = [92, 75, 50, 30, 14];
  return (
    <>
      <Float live={live} className="absolute top-[15%] right-[6%] left-[6%] grid h-[82%] grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-[1.6cqw]">
        <div className="flex flex-col gap-[1.6cqw] rounded-[1.8cqw] bg-card p-[2.2cqw] shadow-[0_2cqw_5cqw_-2cqw_oklch(0_0_0/0.35)] ring-1 ring-foreground/8">
          <span className="text-[1.1cqw] text-muted-foreground">Colour tokens</span>
          <div className="flex gap-[0.8cqw]">
            {tints.map((t, i) => (
              <motion.span
                key={t}
                className="h-[8cqw] flex-1 rounded-[1cqw]"
                style={{ background: `color-mix(in oklch, var(--accent) ${100 - t + 8}%, white)` }}
                initial={{ opacity: 0, y: "10%" }}
                animate={{ opacity: seen ? 1 : 0, y: seen ? "0%" : "10%" }}
                transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.2 + i * 0.07 }}
              />
            ))}
          </div>
          <div className="flex items-end gap-[2cqw]">
            <span className="font-serif text-[9cqw] leading-[0.8] tracking-tight">Aa</span>
            <span className="flex flex-col gap-[0.7cqw] pb-[0.6cqw]">
              {["Display", "Title", "Body"].map((t, i) => (
                <span key={t} className="text-muted-foreground" style={{ fontSize: `${1.6 - i * 0.25}cqw` }}>
                  {t}
                </span>
              ))}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-[1.4cqw] rounded-[1.8cqw] bg-card p-[2.2cqw] shadow-[0_2cqw_5cqw_-2cqw_oklch(0_0_0/0.35)] ring-1 ring-foreground/8">
          <span className="text-[1.1cqw] text-muted-foreground">Components</span>
          <div className="flex flex-wrap gap-[0.8cqw]">
            <span className={cn("rounded-full px-[1.6cqw] py-[0.7cqw] text-[1.1cqw] font-medium", ACCENT, ON_ACCENT)}>{items[0]}</span>
            <span className="rounded-full px-[1.6cqw] py-[0.7cqw] text-[1.1cqw] ring-1 ring-foreground/15">{items[1]}</span>
          </div>
          <span className="flex h-[3.4cqw] items-center rounded-[0.9cqw] px-[1.2cqw] text-[1.05cqw] text-muted-foreground ring-1 ring-foreground/15">
            {items[2]}…
          </span>
          <div className="flex items-center gap-[1.4cqw]">
            <span className={cn("relative h-[2.4cqw] w-[4.4cqw] rounded-full", ACCENT)}>
              <motion.span
                className="absolute top-[0.3cqw] left-[0.3cqw] size-[1.8cqw] rounded-full bg-white"
                animate={{ x: live ? ["0%", "111%", "111%", "0%"] : "111%" }}
                transition={live ? { duration: 4, repeat: Infinity, ease: "easeInOut", times: [0, 0.2, 0.6, 0.8] } : { duration: 0.3 }}
              />
            </span>
            <span className={cn("grid size-[2.4cqw] place-items-center rounded-[0.6cqw] text-[1.3cqw]", ACCENT, ON_ACCENT)}>✓</span>
            <span className="relative h-[0.6cqw] flex-1 rounded-full bg-foreground/10">
              <span className={cn("absolute inset-y-0 left-0 w-[62%] rounded-full", ACCENT)} />
              <span className="absolute top-1/2 left-[62%] size-[2cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-card shadow ring-1 ring-foreground/15" />
            </span>
          </div>
          <div className="mt-auto flex flex-col gap-[0.6cqw] rounded-[1.2cqw] bg-paper-shade p-[1.2cqw]">
            <Bar w="70%" />
            <Bar w="45%" />
          </div>
        </div>
      </Float>
    </>
  );
}
