"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ApophisEye } from "@/components/home/apophis-eye";
import { HorusEye } from "@/components/home/horus-eye";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";

/**
 * The intro tile's emblem. In light mode, the Eye of Horus in polished gold and lapis
 * (horus-eye.tsx); in dark mode, the same eye in obsidian and molten ember with the serpent
 * Apophis coiled in the iris (apophis-eye.tsx). Pure SVG; the eyes never move, the light does.
 */
export function EmberEye({ className }: { className?: string }) {
  const booted = useBooted();
  const [hover, setHover] = useState(false);

  return (
    <div
      className={cn("group/ember relative aspect-square", className)}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <HorusEye
        show={booted}
        className="size-full transition-[filter] duration-700 group-hover/ember:drop-shadow-[0_0_14px_oklch(0.86_0.13_85/0.55)] dark:hidden"
      />
      <ApophisEye
        show={booted}
        className="hidden size-full transition-[filter] duration-700 group-hover/ember:drop-shadow-[0_0_16px_oklch(0.7_0.19_45/0.6)] dark:block"
      />

      <AnimatePresence>
        {hover && (
          <motion.span
            aria-hidden
            className="absolute top-2 -left-6 rounded-2xl rounded-br-sm bg-foreground px-3 py-1.5 text-xs font-medium whitespace-nowrap text-background shadow-lift"
            initial={{ opacity: 0, scale: 0.6, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 4 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            style={{ transformOrigin: "100% 100%" }}
          >
            I see you.
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
