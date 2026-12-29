"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import { animate, AnimatePresence, motion, useInView, useMotionValue, type MotionValue } from "motion/react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, PauseIcon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { SheetLink, useHomeSheets } from "@/components/home/home-sheets";
import { Tile } from "@/components/home/tile";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { CoverMorph, lift, WORK_TRANSITION } from "@/components/works/work-morph";
import { loadReel, useMayRoll, WorkReel } from "@/components/works/work-reel";
import { useBooted } from "@/hooks/use-boot";
import { clock } from "@/lib/format";
import { arm } from "@/lib/reel-engine";
import { cn } from "@/lib/utils";
import type { WorkCard } from "@/types/content";

/** How long a drawn cover stays. A reel stays for its own eight seconds. */
const COVER_SECONDS = 6.5;
/** A reel that hasn't started by then is on a slow line: its still takes a cover's turn instead. */
const PATIENCE_MS = 3500;
const SIZES = "(min-width: 1280px) 44rem, (min-width: 1024px) 36rem, 100vw";
const onInk = "text-[oklch(0.92_0_0/0.78)]";
const round = "rounded-full bg-[oklch(1_0_0/0.1)] text-inherit backdrop-blur-md hover:bg-[oklch(1_0_0/0.2)] hover:text-inherit";

const hrefFor = (work: WorkCard) => `/works/${work.slug}`;

type SlideProps = { work: WorkCard; active: boolean; run: boolean; hold: boolean; priority: boolean; progress: MotionValue<number>; isShown: () => boolean; onDone: () => void };

/** A product's quick reel. The bar above follows the clip itself, and the next work comes when it ends. */
function ReelSlide({ work, active, run, hold, priority, progress, isShown, onDone }: SlideProps) {
  const [state, setState] = useState<"waiting" | "rolling" | "still">("waiting");
  const play = active && run;

  useEffect(() => {
    if (!play || state !== "waiting") return;
    const id = window.setTimeout(() => setState("still"), PATIENCE_MS);
    return () => window.clearTimeout(id);
  }, [play, state]);

  useCoverClock(play && !hold && state === "still", progress, onDone);

  return (
    <CoverMorph id="landing" slug={work.slug}>
      <WorkReel
        reel={work.reel!}
        play={play}
        rewind={!active}
        priority={priority}
        sizes={SIZES}
        className="absolute! inset-x-0 top-0 h-[66%] max-sm:aspect-[4/3] max-sm:h-auto [mask-image:linear-gradient(to_bottom,black_58%,transparent)]"
        onStart={() => setState("rolling")}
        onTrouble={() => setState("still")}
        // A clip that has just ended reports once more before it stops. By then the bar is the next work's.
        onProgress={(at) => isShown() && progress.set(at)}
        onEnd={() => {
          // While someone is looking, it runs again.
          if (!hold) onDone();
          return hold;
        }}
      />
    </CoverMorph>
  );
}

/** Counts a cover's turn, and picks up where it left off after a pause. */
function useCoverClock(run: boolean, progress: MotionValue<number>, onDone: () => void) {
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (!run) return;
    const turn = animate(progress, 1, { duration: COVER_SECONDS * (1 - progress.get()), ease: "linear", onComplete: done });
    return () => turn.stop();
  }, [run, progress]);
}

function CoverSlide({ work, active, run, hold, priority, progress, onDone }: SlideProps) {
  useCoverClock(active && run && !hold, progress, onDone);
  return <WorkVisual work={work} still={!active} mark={false} priority={priority} sizes={SIZES} className="dark size-full" />;
}

export function WorkTile({ works }: { works: WorkCard[] }) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, duration: 34 });
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  /** The visitor's own choice; until they make one, the card moves if their settings allow it. */
  const [choice, setChoice] = useState<boolean | null>(null);
  const card = useRef<HTMLDivElement>(null);
  /** The same as `index`, but true at once: a slide's last frame can arrive before React has drawn the next. */
  const shown = useRef(0);
  const inView = useInView(card, { amount: 0.35 });
  const booted = useBooted();
  const mayRoll = useMayRoll();
  const sheets = useHomeSheets();
  const progress = useMotionValue(0);
  const moving = choice ?? mayRoll;
  // The story waits while someone reads a sheet over it.
  const run = moving && inView && booted && !sheets?.stack.length;

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => {
      shown.current = embla.selectedScrollSnap();
      progress.jump(0);
      setIndex(shown.current);
    };
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla, progress]);

  const prev = useCallback(() => embla?.scrollPrev(), [embla]);
  const next = useCallback(() => embla?.scrollNext(), [embla]);

  // The next reel is ready before its turn.
  const upcoming = works[(index + 1) % works.length]?.reel;
  useEffect(() => {
    if (!run || !upcoming) return;
    const id = window.setTimeout(() => void loadReel(upcoming).catch(() => {}), 2500);
    return () => window.clearTimeout(id);
  }, [run, upcoming]);

  // So is the page behind the work on show: its picture can only travel there if there is somewhere to land.
  const current = works[index];
  const router = useRouter();
  const href = current && hrefFor(current);
  useEffect(() => {
    if (inView && href) router.prefetch(href);
  }, [inView, href, router]);

  if (!current) return null;
  const project = { kind: "project", slug: current.slug } as const;

  return (
    <Tile
      area="work"
      order={4}
      plain
      onOpen={() => sheets?.open(project)}
      aria-label="Selected work"
      className="min-h-[36rem] bg-ink-surface sm:min-h-[34rem] p-0 text-ink-surface-foreground ring-0 lg:min-h-0"
    >
      <div
        ref={card}
        className="absolute inset-0"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocusCapture={(e) => setHeld(e.target.matches(":focus-visible"))}
        onBlurCapture={() => setHeld(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next();
          if (e.key === "ArrowLeft") prev();
        }}
      >
        <div ref={emblaRef} className="h-full overflow-hidden">
          <div className="flex h-full touch-pan-y">
            {works.map((work, i) => {
              const Slide = work.reel ? ReelSlide : CoverSlide;
              return (
                <div key={work.slug} className="relative h-full min-w-0 flex-[0_0_100%] overflow-hidden" aria-hidden={i !== index}>
                  <motion.div
                    className="absolute inset-0"
                    initial={false}
                    animate={{ scale: i === index ? 1 : 1.1 }}
                    transition={{ duration: 1.8, ease: EASE_OUT_EXPO }}
                  >
                    <Slide work={work} active={i === index} run={run} hold={held} priority={i === 0} progress={progress} isShown={() => shown.current === i} onDone={next} />
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scrims for legible type on any picture */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,oklch(0.14_0_0/0.96),oklch(0.14_0_0/0.72)_34%,oklch(0.14_0_0/0.2)_52%,transparent_64%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(to_bottom,oklch(0.14_0_0/0.88),oklch(0.14_0_0/0.62)_45%,transparent)]"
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
                  {i === index && <motion.span className="absolute inset-0 origin-left bg-vermilion" style={{ scaleX: moving ? progress : 1 }} />}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <p className={cn("eyebrow", onInk)}>Selected work</p>
            <SheetLink
              href="/works"
              view={{ kind: "works" }}
              className="group/all inline-flex items-center gap-1 rounded-full bg-[oklch(0.14_0_0/0.45)] px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors hover:bg-[oklch(0.14_0_0/0.7)]"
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
              <p className={cn("line-clamp-3 max-w-[52ch] text-sm leading-relaxed", onInk)}>{current.description}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {current.reel && (
                  <Link
                    href={hrefFor(current)}
                    transitionTypes={WORK_TRANSITION}
                    onClick={() => {
                      arm(current.slug);
                      lift("landing");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[oklch(0.985_0.005_78)] py-1 pr-3 pl-2.5 text-xs font-medium text-[oklch(0.2_0.012_55)] transition-colors duration-300 outline-none hover:bg-vermilion hover:text-vermilion-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
                  >
                    <PlayIcon className="size-3 fill-current" aria-hidden />
                    Watch the film
                    <span className="numerals opacity-60">{clock(current.reel.film)}</span>
                  </Link>
                )}
                <ul className="flex flex-wrap gap-1.5" aria-label="Topics">
                  {current.tags.map((tag) => (
                    <li
                      key={tag}
                      className={cn("rounded-full bg-[oklch(1_0_0/0.1)] px-2.5 py-1 text-[0.6875rem] ring-1 ring-[oklch(1_0_0/0.12)] backdrop-blur-md", current.reel && "max-sm:hidden")}
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between gap-4 border-t border-[oklch(1_0_0/0.14)] pt-4">
            <SheetLink
              href={hrefFor(current)}
              view={project}
              className="group/cta inline-flex items-center gap-2 text-sm font-medium"
            >
              <span className="whitespace-nowrap">Read the full story</span>
              <ArrowRightIcon className="size-4 transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-1" />
            </SheetLink>
            <div className="flex items-center gap-3">
              <p className="font-serif text-sm whitespace-nowrap italic numerals max-sm:sr-only" aria-live={held ? "polite" : "off"}>
                {String(index + 1).padStart(2, "0")}
                <span className="text-[oklch(0.92_0_0/0.5)]"> / {String(works.length).padStart(2, "0")}</span>
              </p>
              <div className="flex gap-1.5">
                <Button size="icon" variant="ghost" onClick={() => setChoice(!moving)} aria-label={moving ? "Pause the reel" : "Play the reel"} className={round}>
                  {moving ? <PauseIcon className="fill-current" strokeWidth={1.5} /> : <PlayIcon className="translate-x-px fill-current" strokeWidth={1.5} />}
                </Button>
                <Button size="icon" variant="ghost" onClick={prev} aria-label="Previous project" className={cn(round, "max-[22rem]:hidden")}>
                  <ArrowLeftIcon />
                </Button>
                <Button size="icon" variant="ghost" onClick={next} aria-label="Next project" className={round}>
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
