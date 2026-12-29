"use client";

import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import { ArrowRightIcon, ArrowUpRightIcon, KeyboardIcon, RotateCcwIcon, Settings2Icon, XIcon } from "lucide-react";
import { DropdownMenu as Menu } from "radix-ui";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { arm, type Quality } from "@/lib/reel-engine";
import { clock, pad } from "@/lib/format";
import type { Film } from "@/lib/reels";
import { CoverMorph, lift, WORK_TRANSITION } from "@/components/works/work-morph";
import { cn } from "@/lib/utils";

/** What the next film's invitation needs to know about it. */
export type NextFilm = Pick<Film, "slug" | "name" | "line" | "title" | "seconds">;

/* ----------------------------------------------------------------------------
 * Controls
 * ------------------------------------------------------------------------- */

/** A round control. Its name and shortcut appear above it; they stay inside the player, so they show in full screen too. */
export function Key({ label, hint, edge, className, children, ...props }: ComponentProps<"button"> & { label: string; hint?: string; edge?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "group/key relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-foreground/75 transition-colors duration-200 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted aria-expanded:text-foreground sm:size-9 [&_svg]:size-[1.125rem]",
        className
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute bottom-full z-30 mb-2 flex translate-y-1 items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs whitespace-nowrap text-background opacity-0 transition-[opacity,transform] duration-200 ease-out-expo group-aria-expanded/key:hidden [@media(hover:hover)]:group-hover/key:translate-y-0 [@media(hover:hover)]:group-hover/key:opacity-100 [@media(hover:hover)]:group-hover/key:delay-300 group-focus-visible/key:translate-y-0 group-focus-visible/key:opacity-100",
          edge ? "right-0" : "left-1/2 -translate-x-1/2"
        )}
      >
        {label}
        {hint && <span className="font-mono text-[0.6875rem] opacity-60">{hint}</span>}
      </span>
    </button>
  );
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const choice =
  "grid cursor-pointer place-items-center rounded-md py-1.5 text-sm numerals outline-none transition-colors focus:bg-accent data-[state=checked]:bg-foreground data-[state=checked]:text-background";

/** Speed, picture and the list of keys. */
export function ReelMenu({
  host,
  rate,
  onRate,
  quality,
  onQuality,
  sizes,
  onHelp,
}: {
  host: HTMLElement | null;
  rate: number;
  onRate: (rate: number) => void;
  quality: Quality;
  onQuality: (quality: Quality) => void;
  /** Megabytes for each quality, or null when there is only one to choose. */
  sizes: { full: number; light: number } | null;
  onHelp: () => void;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Key label="Settings">
          <Settings2Icon />
        </Key>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={host} side="top" align="end" sideOffset={10} collisionPadding={12} className="w-60 rounded-xl p-2">
        <p id="reel-speed" className="eyebrow px-1.5 pt-1 pb-2">
          Speed
        </p>
        <Menu.RadioGroup value={String(rate)} onValueChange={(v) => onRate(Number(v))} aria-labelledby="reel-speed" className="grid grid-cols-3 gap-1">
          {SPEEDS.map((s) => (
            <Menu.RadioItem key={s} value={String(s)} className={choice} onSelect={(e) => e.preventDefault()}>
              {s}×
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
        {sizes && (
          <>
            <p id="reel-picture" className="eyebrow px-1.5 pt-4 pb-2">
              Picture
            </p>
            <Menu.RadioGroup value={quality} onValueChange={(v) => onQuality(v as Quality)} aria-labelledby="reel-picture" className="grid grid-cols-2 gap-1">
              {(
                [
                  ["full", "1440p, 60 fps"],
                  ["light", "720p, 30 fps"],
                ] as const
              ).map(([value, label]) => (
                <Menu.RadioItem key={value} value={value} className={cn(choice, "gap-0.5 py-2 text-[0.8125rem]")}>
                  {label}
                  <span className="text-xs opacity-60">{sizes[value]} MB</span>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </>
        )}
        <DropdownMenuSeparator className="my-2 max-sm:hidden" />
        <DropdownMenuItem onSelect={onHelp} className="cursor-pointer py-1.5 max-sm:hidden">
          <KeyboardIcon />
          Keyboard shortcuts
          <span className="ml-auto font-mono text-xs text-muted-foreground">?</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const KEYS: [string, string][] = [
  ["Space or K", "Play or pause"],
  ["← →", "Five seconds back or on"],
  ["Shift ← →", "Previous or next chapter"],
  ["0 to 9", "Jump by tenths"],
  [", .", "One frame back or on"],
  ["< >", "Slower or faster"],
  ["↑ ↓", "Volume"],
  ["M", "Mute"],
  ["F", "Full screen"],
  ["I", "Picture in picture"],
];

export function ReelKeys({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => e.stopPropagation()}
      className="dark absolute inset-0 z-10 flex cursor-default flex-col justify-center gap-5 overflow-y-auto bg-[oklch(0.12_0_0/0.92)] p-6 text-foreground md:p-10"
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-serif text-title">On the keyboard</h3>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close the list of shortcuts" autoFocus>
          <XIcon />
        </Button>
      </div>
      <dl className="grid gap-x-12 sm:grid-cols-2">
        {KEYS.map(([keys, what]) => (
          <div key={keys} className="flex items-baseline justify-between gap-4 border-t border-rule py-2 text-sm">
            <dt className="text-muted-foreground">{what}</dt>
            <dd className="font-mono text-xs">{keys}</dd>
          </div>
        ))}
      </dl>
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------
 * What the picture says when it isn't playing
 * ------------------------------------------------------------------------- */

/** After the last frame: again, or the next film. */
export function ReelEnd({ next, onReplay }: { next?: NextFilm | null; onReplay: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      onClick={(e) => e.stopPropagation()}
      className="dark absolute inset-0 z-10 flex cursor-default flex-col items-center justify-center gap-6 bg-[oklch(0.12_0_0/0.78)] p-6 text-foreground backdrop-blur-2xl"
    >
      {next && (
        <Link
          href={`/works/${next.slug}`}
          transitionTypes={WORK_TRANSITION}
          onClick={() => {
            arm(next.slug);
            lift("end");
          }}
          className="group/next flex w-full max-w-sm flex-col gap-3 outline-none sm:max-w-md"
        >
          <span className="eyebrow">Next film</span>
          <CoverMorph id="end" slug={next.slug}>
            <span className="relative overflow-hidden rounded-xl ring-1 ring-foreground/15 max-sm:hidden">
              <ReelPoster from={next.title} sizes="28rem" className="aspect-video w-full transition-transform duration-700 ease-out-expo group-hover/next:scale-[1.03]" />
              <span className="absolute right-3 bottom-3 rounded-full bg-[oklch(0.14_0_0/0.7)] px-2.5 py-1 text-xs numerals">{clock(next.seconds)}</span>
            </span>
          </CoverMorph>
          <span className="flex items-baseline justify-between gap-4 font-serif text-title transition-colors group-hover/next:text-vermilion">
            {next.name}
            <ArrowRightIcon className="size-5 shrink-0 self-center transition-transform duration-300 ease-out-expo group-hover/next:translate-x-1" />
          </span>
        </Link>
      )}
      <Button variant="outline" size="lg" onClick={onReplay}>
        <RotateCcwIcon data-icon="inline-start" />
        Watch again
      </Button>
    </motion.div>
  );
}

export function ReelTrouble({ title, body, action }: { title: string; body: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" onClick={(e) => e.stopPropagation()} className="dark absolute inset-0 z-10 grid cursor-default place-items-center bg-[oklch(0.12_0_0/0.86)] p-6 text-center text-foreground">
      <div className="flex max-w-sm flex-col items-center gap-3">
        <p className="font-serif text-title">{title}</p>
        <p className="text-sm text-muted-foreground">{body}</p>
        {action}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Chapters
 * ------------------------------------------------------------------------- */

/** The film's own lines, in order. The one on screen fills its rule as it plays. */
export function ReelChapters({
  film,
  time,
  chapter,
  onSeek,
  className,
}: {
  film: Film;
  time: MotionValue<number>;
  /** Index of the chapter on screen, or null before the film starts. */
  chapter: number | null;
  onSeek: (t: number) => void;
  className?: string;
}) {
  const { chapters, seconds } = film;
  /** Some chapters open a project. The others keep the arrow's place empty, so the times line up. */
  const opens = chapters.some((c) => c.work);
  const from = chapters[chapter ?? 0].at;
  const to = chapters[(chapter ?? 0) + 1]?.at ?? seconds;
  const filled = useTransform(time, (t) => Math.min(1, Math.max(0, (t - from) / (to - from))));

  return (
    <nav aria-label="Chapters" className={cn("flex min-w-0 flex-col gap-3", className)}>
      <p className="eyebrow">Chapters</p>
      <ol className="grid border-b border-rule sm:max-xl:grid-cols-2 sm:max-xl:gap-x-8">
        {chapters.map((c, i) => {
          const here = i === chapter;
          return (
            <li key={c.at} className="group/chapter relative flex items-stretch border-t border-rule">
              {here && <motion.span aria-hidden className="absolute inset-x-0 -top-px h-px origin-left bg-vermilion" style={{ scaleX: filled }} />}
              <button
                type="button"
                onClick={() => onSeek(c.at)}
                aria-current={here ? "true" : undefined}
                className={cn(
                  "grid min-w-0 flex-1 cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)_auto] items-baseline gap-1 rounded-sm py-2.5 text-left text-sm leading-snug transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 xl:py-2",
                  here ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className={cn("font-serif text-xs italic numerals", here && "text-vermilion")}>{pad(i + 1)}</span>
                <span>{c.title}</span>
                <span className="text-xs numerals opacity-70">{clock(c.at)}</span>
              </button>
              {opens && !c.work && <span aria-hidden className="ml-1 w-7" />}
              {c.work && (
                <Link
                  href={`/works/${c.work}`}
                  onClick={() => arm(c.work!)}
                  aria-label={`Open ${c.title} and watch its film`}
                  className="ml-1 grid w-7 place-items-center text-muted-foreground transition-colors duration-200 outline-none hover:text-vermilion focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ArrowUpRightIcon className="size-3.5" />
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ----------------------------------------------------------------------------
 * Posters
 * ------------------------------------------------------------------------- */

/** Shown where a phone held upright gets the upright film. */
export const UPRIGHT = "(max-width: 39.98rem) and (orientation: portrait)";

/** A film's title card. The files are already cut to size and compressed (scripts/reels.mjs), so nothing re-encodes them. */
export function ReelPoster({
  from,
  sizes,
  alt = "",
  tall = false,
  priority = false,
  className,
  ...props
}: Omit<ComponentProps<"img">, "src" | "srcSet"> & { from: string; /** Offer the upright card to phones. */ tall?: boolean; priority?: boolean }) {
  return (
    <picture className="contents">
      {tall && <source media={UPRIGHT} srcSet={`${from}/poster-tall-small.webp 720w, ${from}/poster-tall.webp 1080w`} sizes="90vw" />}
      <img
        src={`${from}/poster-small.webp`}
        srcSet={`${from}/poster-small.webp 960w, ${from}/poster.webp 1920w`}
        sizes={sizes}
        alt={alt}
        width={1920}
        height={1080}
        draggable={false}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={cn("object-cover select-none", className)}
        {...props}
      />
    </picture>
  );
}
