"use client";

import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRightIcon, KeyboardIcon, PlayIcon, RotateCcwIcon, Settings2Icon, XIcon } from "lucide-react";
import { DropdownMenu as Menu } from "radix-ui";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { arm, type Quality } from "@/lib/reel-engine";
import { clock } from "@/lib/format";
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
  ["Shift ← →", "Ten seconds back or on"],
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
export function ReelEnd({ next, onNext, onReplay }: { next?: NextFilm | null; /** Puts the next film on here, instead of going to its page. */ onNext?: () => void; onReplay: () => void }) {
  const card = next && (
    <>
      <span className="eyebrow">Watch next</span>
      <CoverMorph id="end" slug={next.slug}>
        <span className="relative block overflow-hidden rounded-xl ring-1 ring-foreground/15 [@container(height<20rem)]:hidden">
          <ReelPoster from={next.title} sizes="28rem" className="aspect-video w-full transition-transform duration-700 ease-out-expo group-hover/next:scale-[1.03]" />
          <span aria-hidden className="absolute bottom-3 left-3 grid size-10 place-items-center rounded-full bg-[oklch(0.985_0.005_78)] text-[oklch(0.2_0.012_55)] transition-colors duration-300 group-hover/next:bg-vermilion group-hover/next:text-vermilion-foreground">
            <PlayIcon className="size-4 translate-x-px fill-current" strokeWidth={1.5} />
          </span>
          <span className="absolute right-3 bottom-3 rounded-full bg-[oklch(0.14_0_0/0.7)] px-2.5 py-1 text-xs numerals">{clock(next.seconds)}</span>
        </span>
      </CoverMorph>
      <span className="flex items-baseline justify-between gap-4 font-serif text-title transition-colors duration-300 group-hover/next:text-vermilion">
        {next.name}
        <ArrowRightIcon aria-hidden className="size-5 shrink-0 self-center transition-transform duration-300 ease-out-expo group-hover/next:translate-x-1" />
      </span>
    </>
  );
  /** As wide as leaves room for the words and the button, whatever the stage. */
  const shape = "group/next flex w-full max-w-[clamp(15rem,calc((100cqh-13rem)*16/9),28rem)] cursor-pointer flex-col gap-3 rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-8 focus-visible:ring-offset-transparent";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      onClick={(e) => e.stopPropagation()}
      className="dark absolute inset-0 z-10 flex cursor-default flex-col items-center justify-center gap-6 bg-[oklch(0.12_0_0/0.78)] p-6 text-foreground backdrop-blur-2xl [container-type:size]"
    >
      {next && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.12 }}
          className="flex w-full justify-center"
        >
          {onNext ? (
            <button
              type="button"
              aria-label={`Watch next: ${next.name}, ${clock(next.seconds)}`}
              onClick={() => {
                lift("end");
                onNext();
              }}
              className={shape}
            >
              {card}
            </button>
          ) : (
            <Link
              href={`/works/${next.slug}`}
              transitionTypes={WORK_TRANSITION}
              onClick={() => {
                arm(next.slug);
                lift("end");
              }}
              className={shape}
            >
              {card}
            </Link>
          )}
        </motion.div>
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
