"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";
import { getArtifact } from "@/lib/artifacts";

const STACK = [
  {
    artifact: getArtifact("relic-chronicle-seal"),
    caption: "plate xxii · architect’s desk",
    rest: { x: -10, y: 10, rotate: -7.5 },
    fan: { x: -104, y: 18, rotate: -12.5 },
  },
  {
    artifact: getArtifact("cavern-whispering-monolith"),
    caption: "plate xvii · split obelisk",
    rest: { x: 10, y: 2, rotate: 5.5 },
    fan: { x: 104, y: 14, rotate: 10.5 },
  },
  {
    artifact: getArtifact("relic-sun-astrolabe"),
    caption: "plate vii · astrolabe",
    rest: { x: 0, y: -6, rotate: -1.5 },
    fan: { x: 0, y: -18, rotate: 0 },
  },
];

/** A small pile of archival relic prints that fans out when you reach for it. */
export function PhotoStack() {
  const [open, setOpen] = useState(false);
  const booted = useBooted();

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Inspect archived relic plates"
      aria-pressed={open}
      className="relative mx-auto h-[19.5rem] w-[15.25rem] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-8 focus-visible:ring-offset-background sm:h-[21.5rem] sm:w-[16.75rem]"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onClick={() => setOpen((v) => !v)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
    >
      {STACK.map(({ artifact, caption, rest, fan }, i) => (
        <motion.figure
          key={artifact.id}
          className="absolute inset-0 overflow-hidden rounded-xl bg-card p-2 pb-9 shadow-lift ring-1 ring-foreground/[0.08]"
          style={{ zIndex: i }}
          initial={{ opacity: 0, y: 60, rotate: 0 }}
          animate={booted ? { opacity: 1, ...(open ? fan : rest) } : undefined}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: open ? i * 0.03 : 0.25 + i * 0.1 }}
        >
          <div className="relative h-full w-full overflow-hidden rounded-md bg-[#060607] ring-1 ring-white/[0.06]">
            <Image
              src={artifact.src}
              alt={artifact.alt}
              fill
              quality={85}
              sizes="17rem"
              className="object-cover"
              preload={i === STACK.length - 1}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_90%_at_50%_45%,transparent_55%,oklch(0.08_0_0/0.45)_100%)]"
            />
          </div>
          <figcaption className="absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5 text-center font-serif text-sm text-muted-foreground italic">
            <span aria-hidden className="size-1 rounded-full bg-vermilion/80" />
            {caption}
          </figcaption>
        </motion.figure>
      ))}
    </div>
  );
}
