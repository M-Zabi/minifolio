"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export type Milestone = { year: string; title: string; detail: string };

/** A timeline whose rule draws as you scroll; each milestone lights up as the line reaches it. */
export function Milestones({ items }: { items: Milestone[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const [lit, setLit] = useState(0);

  useMotionValueEvent(progress, "change", (v) => {
    const next = Math.min(items.length, Math.floor(v * items.length + 0.35));
    if (next !== lit) setLit(next);
  });

  return (
    <div ref={ref} className="relative">
      {/* rails: vertical on small screens, horizontal on large */}
      <span aria-hidden className="absolute top-1 bottom-1 left-[5px] w-px bg-rule lg:hidden" />
      <motion.span aria-hidden className="absolute top-1 bottom-1 left-[5px] w-px origin-top bg-vermilion lg:hidden" style={{ scaleY: progress }} />
      <span aria-hidden className="absolute top-[5px] right-0 left-0 hidden h-px bg-rule lg:block" />
      <motion.span aria-hidden className="absolute top-[5px] right-0 left-0 hidden h-px origin-left bg-vermilion lg:block" style={{ scaleX: progress }} />

      <ol
        className="relative grid gap-8 pl-8 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:gap-6 lg:pl-0"
        style={{ ["--n" as string]: items.length }}
      >
        {items.map((m, i) => {
          const on = i < lit;
          return (
            <motion.li
              key={`${m.year}-${m.title}`}
              className="relative flex flex-col gap-2 lg:pt-8"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: i * 0.06 }}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute top-1 -left-8 size-[11px] rounded-full border transition-all duration-500 lg:top-0 lg:left-0",
                  on ? "scale-110 border-vermilion bg-vermilion shadow-[0_0_0_4px_color-mix(in_oklch,var(--vermilion)_18%,transparent)]" : "border-rule bg-background"
                )}
              />
              <span className={cn("font-serif text-3xl leading-none numerals transition-colors duration-500", on ? "text-foreground" : "text-muted-foreground/60")}>
                {m.year}
              </span>
              <span className="font-medium leading-snug">{m.title}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">{m.detail}</span>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
