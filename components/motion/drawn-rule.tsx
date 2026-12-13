"use client";

import { motion } from "motion/react";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "./reveal";

/** A hairline rule that draws itself from the left when it enters the viewport. */
export function DrawnRule({ className, delay = 0 }: { className?: string; delay?: number }) {
  const booted = useBooted();
  return (
    <motion.span
      aria-hidden
      className={cn("block h-px w-full origin-left bg-rule", className)}
      initial={{ scaleX: 0 }}
      whileInView={booted ? { scaleX: 1 } : undefined}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 1.3, ease: EASE_OUT_EXPO, delay }}
    />
  );
}
