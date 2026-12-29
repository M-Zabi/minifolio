"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRightIcon, EyeIcon, PlayIcon } from "lucide-react";
import { EASE_OUT_EXPO, Reveal } from "@/components/motion/reveal";
import { ProjectSheet } from "@/components/works/project-sheet";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { CoverMorph, lift, WORK_TRANSITION } from "@/components/works/work-morph";
import { useIsDesktop, useMounted } from "@/hooks/use-client";
import { clock } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WorkCard, WorkField } from "@/types/content";

/** Cursor-following preview, portalled so page transforms never offset it. */
function HoverPreview({ work, x, y }: { work: WorkCard | null; x: ReturnType<typeof useSpring>; y: ReturnType<typeof useSpring> }) {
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
            style={{ width: 360, height: 225 }}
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
                <CoverMorph id="glimpse" slug={work.slug}>
                  <span className="block size-full overflow-hidden">
                    <WorkVisual work={work} still={!work.reel} light mark={false} sizes="360px" className="size-full" />
                  </span>
                </CoverMorph>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
}

/** The fields, as a row of filters. The marker slides to the one chosen. */
function Filters({ options, value, onChange }: { options: { id: WorkField | "all" | "film"; label: string; count: number }[]; value: string; onChange: (id: WorkField | "all" | "film") => void }) {
  return (
    <div role="group" aria-label="Filter the projects" className="-mx-5 flex gap-1 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
      {options.map((o) => {
        const here = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={here}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              here ? "text-background" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {here && <motion.span layoutId="works-filter" aria-hidden className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
            {o.id === "film" && <PlayIcon className="relative size-3 fill-current" aria-hidden />}
            <span className="relative">{o.label}</span>
            <span className="relative text-xs opacity-60 numerals">{o.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export function WorksIndex({ works, fields }: { works: WorkCard[]; fields: { id: WorkField; label: string }[] }) {
  const [filter, setFilter] = useState<WorkField | "all" | "film">("all");
  const [active, setActive] = useState<WorkCard | null>(null);
  const [quick, setQuick] = useState<number | null>(null);
  const wide = useIsDesktop("(min-width: 48rem)");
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

  const shown = works.filter((w) => (filter === "all" ? true : filter === "film" ? w.reel : w.field === filter));
  const options = [
    { id: "all" as const, label: "Everything", count: works.length },
    { id: "film" as const, label: "On film", count: works.filter((w) => w.reel).length },
    ...fields.map((f) => ({ ...f, count: works.filter((w) => w.field === f.id).length })),
  ].filter((o) => o.count > 0);

  return (
    <>
      <Filters options={options} value={filter} onChange={setFilter} />
      <Reveal
        y={12}
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
        onPointerLeave={() => setActive(null)}
      >
        <ol className="border-b border-rule">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((work, i) => (
              <motion.li
                key={work.slug}
                layout="position"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO, layout: { duration: 0.6, ease: EASE_OUT_EXPO } }}
                onPointerEnter={() => setActive(work)}
                className="group/row relative grid gap-4 border-t sm:grid-cols-[2.25rem_minmax(0,1fr)_auto] border-rule py-8 md:grid-cols-[3rem_minmax(0,1fr)_14rem_6.5rem] md:gap-6 md:py-9"
              >
                <span className="pt-2 font-serif text-sm text-muted-foreground italic numerals transition-colors duration-300 group-hover/row:text-vermilion max-sm:hidden md:pt-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex min-w-0 flex-col gap-2">
                  {!wide && (
                    <CoverMorph id={`row-${work.slug}`} slug={work.slug}>
                      <span className="mb-3 block overflow-hidden rounded-xl">
                        <WorkVisual work={work} still={!work.reel} light sizes="90vw" className="aspect-[16/10]" />
                      </span>
                    </CoverMorph>
                  )}
                  <span className="flex items-center gap-2.5 text-xs text-muted-foreground">
                    <span className="font-serif text-sm text-vermilion italic numerals sm:hidden">{String(i + 1).padStart(2, "0")}</span>
                    {work.category}
                    {work.reel && (
                      <span className="inline-flex items-center gap-1 text-foreground/80 numerals">
                        <PlayIcon className="size-2.5 fill-vermilion text-vermilion" aria-hidden />
                        <span className="sr-only">Film, </span>
                        {clock(work.reel.film)}
                      </span>
                    )}
                    <span className="ml-auto numerals sm:hidden">{work.year}</span>
                  </span>
                  <span className="font-serif text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] leading-[1.02] tracking-[-0.025em] transition-transform duration-500 ease-out-expo group-hover/row:translate-x-2">
                    <Link
                      href={`/works/${work.slug}`}
                      transitionTypes={WORK_TRANSITION}
                      onClick={() => lift(wide ? "glimpse" : `row-${work.slug}`)}
                      className="outline-none after:absolute after:inset-0 after:content-['']"
                    >
                      <span className="flex items-baseline gap-3">
                        <WorkName work={work} />
                        <ArrowUpRightIcon className="size-6 shrink-0 -translate-x-2 text-vermilion opacity-0 transition-all duration-500 ease-out-expo group-hover/row:translate-x-0 group-hover/row:opacity-100" />
                      </span>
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
                <span className="flex flex-col items-end gap-3 pt-3 text-right max-sm:hidden">
                  <span className="text-sm text-muted-foreground numerals">{work.year}</span>
                  <button
                    type="button"
                    onClick={() => setQuick(works.indexOf(work))}
                    className="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs whitespace-nowrap text-muted-foreground ring-1 ring-border transition-all duration-300 outline-none hover:bg-foreground hover:text-background hover:ring-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:opacity-0 md:group-hover/row:opacity-100 md:focus-visible:opacity-100"
                  >
                    <EyeIcon className="size-3.5" aria-hidden />
                    Quick look
                  </button>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </Reveal>
      <HoverPreview work={quick === null ? active : null} x={x} y={y} />
      <ProjectSheet works={works} index={quick} onIndexChange={setQuick} />
    </>
  );
}
