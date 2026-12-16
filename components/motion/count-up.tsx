"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useBooted } from "@/hooks/use-boot";
import { EASE_OUT_EXPO } from "./reveal";

/** Counts from 0 to `value` once it scrolls into view. Screen readers get the final value. */
export function CountUp({ value, pad = 0, delay = 0.3, grouped = false }: { value: number; pad?: number; delay?: number; /** 1,066 rather than 1066. */ grouped?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const booted = useBooted();
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => (grouped ? Math.round(v).toLocaleString("en-GB") : String(Math.round(v)).padStart(pad, "0")));

  useEffect(() => {
    if (!inView || !booted) return;
    const controls = animate(mv, value, { duration: reduce ? 0 : 1.6, ease: EASE_OUT_EXPO, delay: reduce ? 0 : delay });
    return () => controls.stop();
  }, [inView, booted, mv, reduce, value, delay]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <motion.span ref={ref} aria-hidden>
        {text}
      </motion.span>
    </>
  );
}
