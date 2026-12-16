"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRightIcon, EyeIcon } from "lucide-react";
import { EASE_OUT_EXPO, fadeUp, RevealGroup } from "@/components/motion/reveal";
import { ProjectSheet } from "@/components/works/project-sheet";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { useMounted } from "@/hooks/use-client";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

/** Cursor-following preview, portalled so page transforms never offset it. */
function HoverPreview({ work, x, y }: { work: WorkItem | null; x: ReturnType<typeof useSpring>; y: ReturnType<typeof useSpring> }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-40 hidden [@media(hover:hover)_and_(pointer:fine)]:block"
      style={{ x, y }}
    >
      <AnimatePresence>
        {work && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.9, rotate: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="relative -translate-x-1/2 -translate-y-[115%] overflow-hidden rounded-xl bg-muted shadow-lift ring-1 ring-foreground/10"
            style={{ width: 320, height: 200 }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={work.slug}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                <WorkVisual work={work} still mark={false} sizes="320px" className="size-full" />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
}

export function WorksIndex({ works }: { works: WorkItem[] }) {
  const [active, setActive] = useState<WorkItem | null>(null);
  const [quick, setQuick] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 28, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 28, mass: 0.6 });

  if (!works.length) {
    return (
      <p className="border-t border-rule py-10 text-muted-foreground">
        Projects are being written up. In the meantime, the <Link href="/resume" className="link-ink">résumé</Link> covers
        the highlights.
      </p>
    );
  }

  return (
    <>
      <RevealGroup
        className="border-b border-rule"
        stagger={0.08}
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
        onPointerLeave={() => setActive(null)}
      >
        <ol>
          {works.map((work, i) => {
            const stretched = "after:absolute after:inset-0 after:content-['']";
            const title = (
              <span className="flex items-baseline gap-3">
                <WorkName work={work} />
                <ArrowUpRightIcon className="size-6 shrink-0 -translate-x-2 text-vermilion opacity-0 transition-all duration-500 ease-out-expo group-hover/row:translate-x-0 group-hover/row:opacity-100" />
              </span>
            );
            return (
              <motion.li
                key={work.slug}
                variants={fadeUp}
                onPointerEnter={() => setActive(work)}
                className="group/row relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] gap-4 border-t border-rule py-8 md:grid-cols-[3rem_minmax(0,1fr)_14rem_6.5rem] md:gap-6 md:py-10"
              >
                <span className="pt-2 font-serif text-sm text-muted-foreground italic numerals transition-colors duration-300 group-hover/row:text-vermilion md:pt-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex min-w-0 flex-col gap-2">
                  <WorkVisual work={work} still sizes="90vw" className="mb-3 aspect-[16/10] rounded-xl md:hidden" />
                  <span className="text-xs text-muted-foreground">{work.category}</span>
                  <span className="font-serif text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] leading-[1.02] tracking-[-0.025em] transition-transform duration-500 ease-out-expo group-hover/row:translate-x-2">
                    <Link href={`/works/${work.slug}`} className={cn("outline-none", stretched)}>
                      {title}
                    </Link>
                  </span>
                  <span className="max-w-[56ch] text-muted-foreground">{work.description}</span>
                  <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground md:hidden">
                    <span>{work.role}</span>
                    <span>{work.tags.join(" · ")}</span>
                  </span>
                </span>
                <span className="hidden flex-col items-end gap-1 pt-3 text-right text-sm md:flex">
                  <span>{work.role}</span>
                  <span className="text-muted-foreground">{work.tags.join(" · ")}</span>
                </span>
                <span className="flex flex-col items-end gap-3 pt-3 text-right">
                  <span className="text-sm text-muted-foreground numerals">{work.year}</span>
                  <button
                    type="button"
                    onClick={() => setQuick(i)}
                    className="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-muted-foreground ring-1 ring-border transition-all duration-300 outline-none hover:bg-foreground hover:text-background hover:ring-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:opacity-0 md:group-hover/row:opacity-100 md:focus-visible:opacity-100"
                  >
                    <EyeIcon className="size-3.5" aria-hidden />
                    Quick look
                  </button>
                </span>
              </motion.li>
            );
          })}
        </ol>
      </RevealGroup>
      <HoverPreview work={quick === null ? active : null} x={x} y={y} />
      <ProjectSheet works={works} index={quick} onIndexChange={setQuick} />
    </>
  );
}
