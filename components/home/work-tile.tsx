"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { SheetLink, useHomeSheets } from "@/components/home/home-sheets";
import { Tile } from "@/components/home/tile";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

const AUTOPLAY_SECONDS = 6.5;
const onInk = "text-[oklch(0.92_0_0/0.78)]";

function hrefFor(work: WorkItem) {
  return `/works/${work.slug}`;
}

export function WorkTile({ works }: { works: WorkItem[] }) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, duration: 34 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const sheets = useHomeSheets();
  // The story waits while someone reads a sheet over it.
  const autoplay = !paused && !reduceMotion && !sheets?.stack.length && works.length > 1;

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  const prev = useCallback(() => embla?.scrollPrev(), [embla]);
  const next = useCallback(() => embla?.scrollNext(), [embla]);

  const current = works[index];
  if (!current) return null;
  const project = { kind: "project", slug: current.slug } as const;

  return (
    <Tile
      area="work"
      order={4}
      plain
      onOpen={() => sheets?.open(project)}
      aria-label="Selected work"
      className="min-h-[30rem] bg-ink-surface p-0 text-ink-surface-foreground ring-0 lg:min-h-0"
    >
      <div
        className="absolute inset-0"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next();
          if (e.key === "ArrowLeft") prev();
        }}
      >
        <div ref={emblaRef} className="h-full overflow-hidden">
          <div className="flex h-full touch-pan-y">
            {works.map((work, i) => (
              <div key={work.slug} className="relative h-full min-w-0 flex-[0_0_100%] overflow-hidden" aria-hidden={i !== index}>
                <motion.div
                  className="absolute inset-0"
                  initial={false}
                  animate={{ scale: i === index ? 1 : 1.1 }}
                  transition={{ duration: 1.8, ease: EASE_OUT_EXPO }}
                >
                  <WorkVisual
                    work={work}
                    still={i !== index}
                    mark={false}
                    priority={i === 0}
                    sizes="(min-width: 1280px) 44rem, (min-width: 1024px) 36rem, 100vw"
                    className="dark size-full"
                  />
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* Scrims for legible type on any photo */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,oklch(0.14_0_0/0.94),oklch(0.14_0_0/0.4)_42%,transparent_68%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(to_bottom,oklch(0.14_0_0/0.6),transparent)]"
        />

        {/* Story-style progress: one segment per project */}
        <div className="absolute inset-x-0 top-0 flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex gap-1.5" role="tablist" aria-label="Projects">
            {works.map((work, i) => (
              <button
                key={work.slug}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show ${work.title}`}
                onClick={() => embla?.scrollTo(i)}
                className="group/seg relative h-4 flex-1 cursor-pointer"
              >
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-[oklch(1_0_0/0.22)] transition-colors group-hover/seg:bg-[oklch(1_0_0/0.35)]">
                  {i < index && <span className="absolute inset-0 bg-[oklch(1_0_0/0.85)]" />}
                  {i === index &&
                    (autoplay ? (
                      <motion.span
                        key={`${index}-play`}
                        className="absolute inset-0 origin-left bg-vermilion"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: AUTOPLAY_SECONDS, ease: "linear" }}
                        onAnimationComplete={next}
                      />
                    ) : (
                      <span className="absolute inset-0 bg-vermilion" />
                    ))}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <p className={cn("eyebrow", onInk)}>Selected work</p>
            <SheetLink
              href="/works"
              view={{ kind: "works" }}
              className="group/all inline-flex items-center gap-1 rounded-full bg-[oklch(1_0_0/0.12)] px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors hover:bg-[oklch(1_0_0/0.2)]"
            >
              All work
              <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 group-hover/all:translate-x-px group-hover/all:-translate-y-px" />
            </SheetLink>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-6 p-5 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="flex flex-col gap-3"
            >
              <p className={cn("flex items-center gap-2 text-xs numerals", onInk)}>
                <span className="font-serif italic">{String(index + 1).padStart(2, "0")}</span>
                <span aria-hidden className="h-px w-6 bg-[oklch(1_0_0/0.3)]" />
                {current.category} · {current.year}
              </p>
              <SheetLink
                href={hrefFor(current)}
                view={project}
                className="group/title inline-flex w-fit items-baseline gap-2 font-serif text-[clamp(2rem,1.3rem+1.9vw,3.25rem)] leading-none tracking-[-0.02em]"
              >
                <WorkName work={current} />
                <ArrowUpRightIcon className="size-6 opacity-50 transition-all duration-300 ease-out-expo group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5 group-hover/title:text-vermilion group-hover/title:opacity-100" />
              </SheetLink>
              <p className={cn("max-w-[52ch] text-sm leading-relaxed", onInk)}>{current.description}</p>
              <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
                {current.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-[oklch(1_0_0/0.1)] px-2.5 py-1 text-[0.6875rem] ring-1 ring-[oklch(1_0_0/0.12)] backdrop-blur-md"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-4 border-t border-[oklch(1_0_0/0.14)] pt-4">
            <SheetLink
              href={hrefFor(current)}
              view={project}
              className="group/cta inline-flex items-center gap-2 text-sm font-medium"
            >
              Read the full story
              <ArrowRightIcon className="size-4 transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-1" />
            </SheetLink>
            <div className="flex items-center gap-3">
              <p className="font-serif text-sm italic numerals" aria-live="polite">
                {String(index + 1).padStart(2, "0")}
                <span className="text-[oklch(0.92_0_0/0.5)]"> / {String(works.length).padStart(2, "0")}</span>
              </p>
              <div className="flex gap-1.5">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={prev}
                  aria-label="Previous project"
                  className="rounded-full bg-[oklch(1_0_0/0.1)] text-inherit backdrop-blur-md hover:bg-[oklch(1_0_0/0.2)] hover:text-inherit"
                >
                  <ArrowLeftIcon />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={next}
                  aria-label="Next project"
                  className="rounded-full bg-[oklch(1_0_0/0.1)] text-inherit backdrop-blur-md hover:bg-[oklch(1_0_0/0.2)] hover:text-inherit"
                >
                  <ArrowRightIcon />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tile>
  );
}
