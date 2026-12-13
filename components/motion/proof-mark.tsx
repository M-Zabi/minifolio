"use client";

import { motion } from "motion/react";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";
import { EASE_OUT_QUART } from "./reveal";

type MarkProps = {
  className?: string;
  delay?: number;
  /** Draw on mount rather than when scrolled into view. */
  immediate?: boolean;
};

function drawProps(delay: number, immediate: boolean, duration: number, booted: boolean) {
  const target = booted ? { pathLength: 1, opacity: 1 } : undefined;
  return {
    initial: { pathLength: 0, opacity: 0 },
    ...(immediate ? { animate: target } : { whileInView: target, viewport: { once: true, margin: "0px 0px -10% 0px" } }),
    transition: {
      pathLength: { duration, ease: EASE_OUT_QUART, delay },
      opacity: { duration: 0.01, delay },
    },
  } as const;
}

/**
 * A hand-drawn vermilion underline, like a proofreader's pen stroke.
 * Place inside a `relative` inline-block wrapper.
 */
export function ProofUnderline({ className, delay = 0.6, immediate = false }: MarkProps) {
  const booted = useBooted();
  return (
    <svg
      aria-hidden
      viewBox="0 0 240 14"
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none absolute -bottom-[0.14em] left-[-2%] h-[0.32em] w-[104%] overflow-visible text-vermilion",
        className
      )}
    >
      <motion.path
        d="M3 9.5C42 4.2 81 3.4 121 5.6c33.5 1.8 70.8 2.9 115.5 0.8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        {...drawProps(delay, immediate, 0.9, booted)}
      />
    </svg>
  );
}

/** A loose hand-drawn ellipse that circles its content. */
export function ProofCircle({ className, delay = 0.6, immediate = false }: MarkProps) {
  const booted = useBooted();
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 80"
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none absolute -inset-x-[12%] -inset-y-[22%] h-[144%] w-[124%] overflow-visible text-vermilion",
        className
      )}
    >
      <motion.path
        d="M118 6C64 2 11 14 6 40c-5 27 49 37 99 35 50-2 92-14 89-38C191 13 142 4 96 7"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        {...drawProps(delay, immediate, 1.1, booted)}
      />
    </svg>
  );
}

/** A small proof-mark tick used for "done" and "copied" feedback. */
export function ProofTick({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("size-4 text-vermilion", className)}>
      <motion.path
        d="M4.5 12.5l4.5 4.5L19.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: EASE_OUT_QUART }}
      />
    </svg>
  );
}
