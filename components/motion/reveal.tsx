"use client";

import { motion, type HTMLMotionProps, type Variants } from "motion/react";
import { useBooted } from "@/hooks/use-boot";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_OUT_QUART = [0.25, 1, 0.5, 1] as const;

/** Shared variants so lists, grids and sections move with one voice. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT_EXPO } },
};

export function staggerContainer(stagger = 0.06, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren } },
  };
}

const viewport = { once: true, margin: "0px 0px -12% 0px" } as const;

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Distance to travel, in px. */
  y?: number;
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean;
};

/** Fades and lifts its content into place once, when it enters the viewport. */
export function Reveal({ delay = 0, y = 18, immediate = false, transition, ...props }: RevealProps) {
  const booted = useBooted();
  const target = booted ? { opacity: 1, y: 0 } : undefined;
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      {...(immediate ? { animate: target } : { whileInView: target, viewport })}
      transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay, ...transition }}
      {...props}
    />
  );
}

type RevealGroupProps = HTMLMotionProps<"div"> & {
  stagger?: number;
  delay?: number;
  immediate?: boolean;
};

/** Parent for staggered children that use the `fadeUp` variants (or their own). */
export function RevealGroup({ stagger = 0.07, delay = 0, immediate = false, ...props }: RevealGroupProps) {
  const booted = useBooted();
  const target = booted ? "show" : undefined;
  return (
    <motion.div
      variants={staggerContainer(stagger, delay)}
      initial="hidden"
      {...(immediate ? { animate: target } : { whileInView: target, viewport })}
      {...props}
    />
  );
}

export function RevealItem(props: HTMLMotionProps<"div">) {
  return <motion.div variants={fadeUp} {...props} />;
}
