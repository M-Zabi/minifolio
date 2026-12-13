"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The MZ monogram: the developer's initials. One filled path on a 174.22 × 89.24 box. */
export const BRAND_VIEWBOX = "0 0 174.22 89.24";
export const BRAND_PATH =
  "M95.17 89.24H71.23l1.9-1.33v-67.1L80.18 0h14.87l-1.8 1.24v86.67zM10.73 66.55S10.4 83.88 0 89.24h20.56s-8.83-6.81-9.83-22.69zM30.42 0H6.6l2.46 1.57 29.18 87.67h11.29l11.64-32.76-8.27 11.41zm121.21 0l-45.29 89.13 22.48.11L174.22 0zm-14.1 0c-13.07 1.92-24.82 13-28.94 29V0zm35.57 58.16v31.08h-28.62c19.91-2.46 27.73-25.38 28.62-31.08z";

type BrandMarkProps = {
  className?: string;
  /** Accessible name; omit when the mark sits next to visible text. */
  title?: string;
};

/** The mark in the current text colour. Size it with height (e.g. `h-5`); width follows. */
export function BrandMark({ className, title }: BrandMarkProps) {
  return (
    <svg
      viewBox={BRAND_VIEWBOX}
      fill="currentColor"
      className={cn("h-[1em] w-auto shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={BRAND_PATH} />
    </svg>
  );
}

/**
 * The mark signing itself: the outline is traced first, then the ink fills in.
 * Used where the brand is introduced (the boot loader).
 */
export function BrandMarkSigned({
  className,
  play,
  delay = 0,
  title = `${site.name} monogram`,
}: BrandMarkProps & { play: boolean; delay?: number }) {
  return (
    <svg viewBox="-2 -2 178.22 93.24" className={cn("h-[1em] w-auto shrink-0 overflow-visible", className)} role="img" aria-label={title}>
      <motion.path
        d={BRAND_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={play ? { pathLength: 1, opacity: [0, 1, 1, 0] } : undefined}
        transition={{ pathLength: { duration: 1.4, ease: [0.65, 0, 0.35, 1], delay }, opacity: { duration: 2, times: [0, 0.05, 0.75, 1], delay } }}
      />
      <motion.path
        d={BRAND_PATH}
        fill="currentColor"
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : undefined}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: delay + 1.1 }}
      />
    </svg>
  );
}
