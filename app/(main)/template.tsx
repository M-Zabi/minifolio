"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";

/** Re-mounts on every navigation: a short settle-in so route changes feel continuous. */
export default function MainTemplate({ children }: { children: React.ReactNode }) {
  const booted = useBooted();
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={booted ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
