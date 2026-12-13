"use client";

import { motion, type Variants } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";

const lineIn: Variants = {
  hidden: { opacity: 0, y: 8, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease: EASE_OUT_EXPO } },
};

/** A short poem that arrives a line at a time, with a hairline growing down its margin. */
export function Verse({ stanzas, attribution }: { stanzas: readonly (readonly string[])[]; attribution?: string }) {
  const booted = useBooted();
  const total = stanzas.reduce((n, s) => n + s.length, 0);

  return (
    <motion.figure
      className="relative pl-7 sm:pl-10"
      initial="hidden"
      whileInView={booted ? "show" : undefined}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.22 } } }}
    >
      <span aria-hidden className="absolute top-2 bottom-2 left-0 w-px bg-rule" />
      <motion.span
        aria-hidden
        className="absolute top-2 bottom-2 left-0 w-px origin-top bg-vermilion"
        variants={{
          hidden: { scaleY: 0 },
          show: { scaleY: 1, transition: { duration: 0.22 * total + 0.8, ease: EASE_OUT_EXPO } },
        }}
      />
      <blockquote className="flex flex-col gap-7">
        {stanzas.map((stanza, i) => (
          <p key={i} className="flex flex-col font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.875rem)] leading-[1.55] text-pretty">
            {stanza.map((line, j) => (
              <motion.span key={j} variants={lineIn} className={j === 0 ? undefined : "text-foreground/85"}>
                {line}
              </motion.span>
            ))}
          </p>
        ))}
      </blockquote>
      {attribution && (
        <motion.figcaption variants={lineIn} className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
          <span aria-hidden className="h-px w-6 bg-rule" />
          {attribution}
        </motion.figcaption>
      )}
    </motion.figure>
  );
}
