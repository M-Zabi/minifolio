"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { WorkLogo } from "@/components/works/work-logo";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

/* What every drawn cover is made of. Sizes are in container units, so a cover reads the same at any width. */

export type CoverWork = Pick<WorkItem, "title" | "kind" | "accent" | "onAccent" | "screen" | "image" | "logo" | "scene" | "reel">;
export type SceneProps = {
  work: CoverWork;
  /** On screen and free to move. */
  live: boolean;
  /** Has been on screen: entrances may play. */
  seen: boolean;
  /** The project's mark is shown in the top left corner, unless the scene carries its own. */
  mark: boolean;
};

export const ACCENT = "bg-[var(--accent)]";
export const ON_ACCENT = "text-[var(--on-accent,oklch(0.99_0_0))]";

/** The project's icon: its real logo, or a monogram in its accent. Sized by `className`. */
export function Icon({ work, className, monogram }: { work: CoverWork; className?: string; monogram?: string }) {
  if (work.logo) return <WorkLogo work={work} className={className} />;
  return <span className={cn("grid shrink-0 place-items-center font-serif italic", ACCENT, ON_ACCENT, className, monogram)}>{work.title.charAt(0)}</span>;
}

export function Mark({ work }: { work: CoverWork }) {
  return (
    <div className="absolute top-[5%] left-[4%] z-10 flex items-center gap-[1cqw]">
      <Icon work={work} className="size-[4.4cqw]" monogram="rounded-[1.2cqw] text-[2.4cqw] shadow-sm" />
      <span className="text-[1.6cqw] font-medium tracking-tight">{work.title}</span>
    </div>
  );
}

/** Drifts gently while on screen; still otherwise (and under reduced motion, via MotionConfig). */
export function Float({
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

export function Bar({ w, className }: { w: string; className?: string }) {
  return <span className={cn("block h-[0.9cqw] rounded-full bg-foreground/12", className)} style={{ width: w }} />;
}

export function Phone({ children, className }: { children: ReactNode; className?: string }) {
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

export function Browser({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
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

export function Sparkline({ seen, className, area = false }: { seen: boolean; className?: string; area?: boolean }) {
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
