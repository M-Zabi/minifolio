"use client";

import { motion } from "motion/react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { EASE_OUT_EXPO, EASE_OUT_QUART } from "@/components/motion/reveal";
import { openCommandMenu } from "@/components/site/command-menu";
import { useBooted } from "@/hooks/use-boot";
import { useIsMac } from "@/hooks/use-client";

/** "4◯4": the missing zero is drawn in as a proofreader's circle around nothing. */
export function MissingNumerals() {
  const booted = useBooted();
  const show = booted ? { y: "0%", opacity: 1 } : undefined;

  return (
    <div className="relative flex items-center justify-center gap-[0.04em] font-serif text-[clamp(7rem,4rem+14vw,17rem)] leading-[0.8] tracking-[-0.05em] select-none numerals" aria-hidden>
      {/* registration marks */}
      {["-top-6 -left-6 border-t border-l", "-top-6 -right-6 border-t border-r", "-bottom-6 -left-6 border-b border-l", "-right-6 -bottom-6 border-r border-b"].map(
        (c) => (
          <span key={c} className={`absolute size-5 border-rule ${c}`} />
        )
      )}
      <span className="inline-block overflow-hidden pb-[0.08em]">
        <motion.span className="inline-block" initial={{ y: "110%", opacity: 0 }} animate={show} transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.1 }}>
          4
        </motion.span>
      </span>
      <span className="relative inline-block w-[0.62em]">
        <span className="invisible">0</span>
        <svg viewBox="0 0 100 130" className="absolute inset-0 size-full overflow-visible text-vermilion">
          <motion.path
            d="M62 8C30 4 9 34 10 68c1 36 20 58 44 56 27-2 39-34 37-64C89 30 74 6 47 10"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={booted ? { pathLength: 1 } : undefined}
            transition={{ duration: 1.2, ease: EASE_OUT_QUART, delay: 0.55 }}
          />
        </svg>
      </span>
      <span className="inline-block overflow-hidden pb-[0.08em]">
        <motion.span className="inline-block" initial={{ y: "110%", opacity: 0 }} animate={show} transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.22 }}>
          4
        </motion.span>
      </span>
    </div>
  );
}

export function SearchSiteButton() {
  const isMac = useIsMac();
  return (
    <Button size="lg" variant="outline" onClick={openCommandMenu}>
      <SearchIcon data-icon="inline-start" />
      Search the site
      <KbdGroup className="ml-1 hidden sm:inline-flex">
        <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </Button>
  );
}
