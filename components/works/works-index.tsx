"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRightIcon, EyeIcon, PlayIcon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { ShowMore, useArrivals, useMore } from "@/components/works/ledger";
import { ProjectSheet } from "@/components/works/project-sheet";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { CoverMorph, lift, WORK_TRANSITION } from "@/components/works/work-morph";
import { useIsDesktop, useMounted } from "@/hooks/use-client";
import { clock } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WorkCard, WorkField } from "@/types/content";

type Filter = WorkField | "all" | "film";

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
function Filters({ options, value, onChange }: { options: { id: Filter; label: string }[]; value: Filter; onChange: (id: Filter) => void }) {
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
          </button>
        );
      })}
    </div>
  );
}

/** A project in the list. It renders once: the pointer moving over the list, or the list growing, leaves it alone. */
const Row = memo(function Row({ work, wide, settled, onPoint, onLook, onLeave }: {
  work: WorkCard;
  wide: boolean;
  /** Seen before, so it is simply there. */
  settled: boolean;
  onPoint: (work: WorkCard) => void;
  onLook: (work: WorkCard) => void;
  onLeave: () => void;
}) {
  return (
    <li
      data-in={settled ? "settled" : undefined}
      onPointerEnter={() => onPoint(work)}
      className="ledger-row group/row grid gap-4 py-8 sm:grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_14rem_6.5rem] md:gap-6 md:py-9"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-vermilion transition-transform duration-700 ease-out-expo group-hover/row:scale-x-100 max-md:hidden" />
      <div className="flex min-w-0 flex-col gap-2">
        {!wide && (
          <CoverMorph id={`row-${work.slug}`} slug={work.slug}>
            <span className="ledger-line mb-3 block overflow-hidden rounded-xl">
              <WorkVisual work={work} still={!work.reel} light sizes="90vw" className="aspect-[16/10]" />
            </span>
          </CoverMorph>
        )}
        <span className="ledger-line flex items-center gap-2.5 text-xs text-muted-foreground">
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
        <h3 className="font-serif text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] leading-[1.02] tracking-[-0.025em]">
          {/* The link covers the whole row, so what moves is inside it: a moving parent would take the cover along. */}
          <Link
            href={`/works/${work.slug}`}
            transitionTypes={WORK_TRANSITION}
            onClick={() => {
              onLeave();
              lift(wide ? "glimpse" : `row-${work.slug}`);
            }}
            className="outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/60"
          >
            <span className="-my-[0.18em] block overflow-y-clip py-[0.18em]">
              <span className="ledger-title flex items-baseline gap-3 transition-[translate] duration-500 ease-out-expo group-hover/row:translate-x-2">
                <WorkName work={work} />
                <ArrowUpRightIcon aria-hidden className="size-6 shrink-0 -translate-x-2 text-vermilion opacity-0 transition-[translate,opacity] duration-500 ease-out-expo group-hover/row:translate-x-0 group-hover/row:opacity-100" />
              </span>
            </span>
          </Link>
        </h3>
        <p className="ledger-line max-w-[56ch] text-muted-foreground [--n:1]">{work.description}</p>
        <span className="ledger-line flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground [--n:2] md:hidden">
          <span>{work.role}</span>
          <span>{work.tags.join(" · ")}</span>
        </span>
      </div>
      <div className="ledger-line hidden flex-col items-end gap-1 pt-3 text-right text-sm [--n:2] md:flex">
        <span>{work.role}</span>
        <span className="text-muted-foreground">{work.tags.join(" · ")}</span>
      </div>
      <div className="ledger-line flex flex-col items-end gap-3 pt-3 text-right [--n:3] max-sm:hidden">
        <span className="text-sm text-muted-foreground numerals">{work.year}</span>
        <button
          type="button"
          onClick={() => onLook(work)}
          aria-label={`Quick look at ${work.title}`}
          className="relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs whitespace-nowrap text-muted-foreground ring-1 ring-border transition-all duration-300 outline-none hover:bg-foreground hover:text-background hover:ring-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:opacity-0 md:group-hover/row:opacity-100 md:focus-visible:opacity-100"
        >
          <EyeIcon className="size-3.5" aria-hidden />
          Quick look
        </button>
      </div>
    </li>
  );
});

/** Where the list was left for a project's page, so the way back finds it in place, with nothing arriving twice. */
const left: { filter: Filter; now: boolean } = { filter: "all", now: false };

export function WorksIndex({ works, fields }: { works: WorkCard[]; fields: { id: WorkField; label: string }[] }) {
  const { shown, more, reset } = useMore("works");
  const [filter, setFilter] = useState<Filter>(() => left.filter);
  const [settled, setSettled] = useState(() => (left.now ? shown : 0));
  const [active, setActive] = useState<WorkCard | null>(null);
  const [quick, setQuick] = useState<number | null>(null);
  const wide = useIsDesktop("(min-width: 48rem)");
  const list = useRef<HTMLOListElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 28, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 28, mass: 0.6 });

  useArrivals(list, `${filter} ${shown}`);
  useEffect(() => {
    left.now = false;
  }, []);

  const look = useCallback((work: WorkCard) => setQuick(works.indexOf(work)), [works]);
  const leave = useCallback(() => {
    left.now = true;
  }, []);

  if (!works.length) {
    return (
      <p className="border-t border-rule py-10 text-muted-foreground">
        Projects are being written up. In the meantime, the <Link href="/resume" className="link-ink">résumé</Link> covers
        the highlights.
      </p>
    );
  }

  const chosen = works.filter((w) => (filter === "all" ? true : filter === "film" ? w.reel : w.field === filter));
  const options = [
    { id: "all" as const, label: "Everything" },
    ...(works.some((w) => w.reel) ? [{ id: "film" as const, label: "On film" }] : []),
    ...fields.filter((f) => works.some((w) => w.field === f.id)),
  ];
  const choose = (to: Filter) => {
    if (to === filter) return;
    left.filter = to;
    setFilter(to);
    setSettled(0);
    setActive(null);
    reset();
  };

  return (
    <>
      <Filters options={options} value={filter} onChange={choose} />
      <div>
        <ol
          key={filter}
          ref={list}
          onPointerMove={(e) => {
            mx.set(e.clientX);
            my.set(e.clientY);
          }}
          onPointerLeave={() => setActive(null)}
          className="border-b border-rule"
        >
          {chosen.slice(0, shown).map((work, i) => (
            <Row key={work.slug} work={work} wide={wide} settled={i < settled} onPoint={setActive} onLook={look} onLeave={leave} />
          ))}
        </ol>
        <ShowMore list={list} next={chosen.slice(shown)} onMore={more} />
      </div>
      <HoverPreview work={quick === null ? active : null} x={x} y={y} />
      <ProjectSheet works={works} index={quick} onIndexChange={setQuick} />
    </>
  );
}
