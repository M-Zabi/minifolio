"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { clock, spokenClock } from "@/lib/format";
import type { Film } from "@/lib/reels";
import type { Chapter } from "@/types/content";

/** Pixels around the start of a chapter that count as the start itself. */
const SNAP = 6;
const PREVIEW = { w: 208, h: 117, columns: 10 };

export function chapterAt(chapters: Chapter[], t: number) {
  let found = 0;
  for (let i = 1; i < chapters.length && chapters[i].at <= t + 0.02; i++) found = i;
  return found;
}

/** The soundtrack's loudness as a mask: one stroke a bar, with a breath between chapters. */
function waveMask(film: Film, step: number) {
  const bars = film.wave.length / step;
  const cuts = film.chapters.slice(1).map((c) => (c.at / film.seconds) * bars);
  let path = "";
  for (let i = 0; i < bars; i++) {
    const x = i + 0.5;
    if (cuts.some((c) => Math.abs(c - x) < 0.5)) continue;
    let loud = 0;
    for (let n = 0; n < step; n++) loud = Math.max(loud, parseInt(film.wave[i * step + n], 36) / 35);
    path += `M${x} 97V${Math.round(97 - 6 - loud * 86)}`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${bars} 100' preserveAspectRatio='none'><path d='${path}' stroke='#000' stroke-width='2' stroke-linecap='round' vector-effect='non-scaling-stroke'/></svg>`;
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  return { maskImage: url, WebkitMaskImage: url, maskSize: "100% 100%", WebkitMaskSize: "100% 100%", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" } as const;
}

type Props = {
  film: Film;
  time: MotionValue<number>;
  /** How far the film is loaded, 0 to 1. */
  buffered: MotionValue<number>;
  onSeek: (t: number) => void;
  /** Called while the playhead is dragged. */
  onScrub: (t: number) => void;
  onHold: (held: boolean) => void;
};

/**
 * The film's length, drawn as its own soundtrack. Hovering shows the picture at that moment and the chapter it
 * belongs to; dragging scrubs, and settles on the start of a chapter when let go near one.
 */
export function ReelTimeline({ film, time, buffered, onSeek, onScrub, onHold }: Props) {
  const { seconds, chapters, frames, base } = film;
  const track = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [point, setPoint] = useState<{ t: number; x: number; w: number } | null>(null);
  const masks = useMemo(() => ({ fine: waveMask(film, 1), coarse: waveMask(film, 2) }), [film]);

  const played = useTransform(time, (t) => Math.min(1, t / seconds));
  const head = useTransform(played, (p) => `${p * 100}%`);

  // Once a second is often enough for a screen reader, and needs no render.
  useMotionValueEvent(time, "change", (t) => {
    const el = track.current;
    if (!el || el.getAttribute("aria-valuenow") === String(Math.floor(t))) return;
    el.setAttribute("aria-valuenow", String(Math.floor(t)));
    el.setAttribute("aria-valuetext", spokenValue(film, t));
  });

  const read = (e: PointerEvent) => {
    const box = track.current!.getBoundingClientRect();
    const x = Math.min(box.width, Math.max(0, e.clientX - box.left));
    const near = chapters.find((c) => Math.abs((c.at / seconds) * box.width - x) <= SNAP);
    const t = near ? near.at : (x / box.width) * seconds;
    return { t: Math.min(t, seconds - 0.05), x, w: box.width };
  };

  const hovered = point && chapterAt(chapters, point.t);
  const from = hovered === null ? 0 : chapters[hovered].at / seconds;
  const to = hovered === null ? 0 : (chapters[hovered + 1]?.at ?? seconds) / seconds;
  const cell = point && Math.min(frames - 1, Math.floor(point.t));

  const ink = (
    <>
      <span className="absolute inset-0 bg-foreground/20" />
      <motion.span className="absolute inset-0 origin-left bg-foreground/25" style={{ scaleX: buffered }} />
      {hovered !== null && <span className="absolute inset-y-0 bg-foreground/50" style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} />}
      <motion.span className="absolute inset-0 origin-left bg-vermilion" style={{ scaleX: played }} />
    </>
  );

  return (
    <div
      ref={track}
      role="slider"
      tabIndex={0}
      aria-label="Place in the film"
      aria-valuemin={0}
      aria-valuemax={Math.floor(seconds)}
      aria-valuenow={0}
      aria-valuetext={spokenValue(film, 0)}
      className="group/line relative h-11 cursor-pointer touch-pan-y rounded-md outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        held.current = true;
        onHold(true);
        const p = read(e);
        setPoint(p);
        time.set(p.t);
        onScrub(p.t);
      }}
      onPointerMove={(e) => {
        const p = read(e);
        if (held.current) {
          time.set(p.t);
          onScrub(p.t);
        } else if (e.pointerType !== "mouse") return;
        setPoint(p);
      }}
      onPointerUp={(e) => {
        if (!held.current) return;
        held.current = false;
        onHold(false);
        onSeek(read(e).t);
        if (e.pointerType !== "mouse") setPoint(null);
      }}
      onPointerCancel={() => {
        held.current = false;
        onHold(false);
        setPoint(null);
      }}
      onPointerLeave={() => !held.current && setPoint(null)}
    >
      <span aria-hidden className="absolute inset-0 max-sm:hidden" style={masks.fine}>
        {ink}
      </span>
      <span aria-hidden className="absolute inset-0 sm:hidden" style={masks.coarse}>
        {ink}
      </span>
      {/* The playhead rides the left edge of a full-width carrier, so it moves by transform alone. */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 -inset-y-1 [overflow-x:clip]">
        <motion.span className="absolute inset-0" style={{ x: head }}>
          <span className="absolute inset-y-0 left-0 w-0.5 rounded-full bg-vermilion" />
          <span className="absolute top-0 left-0 size-2 origin-left scale-0 rounded-full bg-vermilion transition-transform duration-300 ease-out-expo group-hover/line:scale-100 group-focus-visible/line:scale-100" />
        </motion.span>
      </span>
      {point && cell !== null && hovered !== null && (
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 flex animate-in flex-col items-center gap-1.5 fade-in-0 duration-150"
          style={{ width: PREVIEW.w, transform: `translateX(${Math.min(Math.max(0, point.x - PREVIEW.w / 2), Math.max(0, point.w - PREVIEW.w))}px)` }}
        >
          <span
            className="block rounded-lg bg-ink-surface shadow-lift ring-2 ring-card"
            style={{
              width: PREVIEW.w,
              height: PREVIEW.h,
              backgroundImage: `url(${base}/frames.webp)`,
              backgroundSize: `${PREVIEW.columns * PREVIEW.w}px auto`,
              backgroundPosition: `-${(cell % PREVIEW.columns) * PREVIEW.w}px -${Math.floor(cell / PREVIEW.columns) * PREVIEW.h}px`,
            }}
          />
          <span className="max-w-full truncate rounded-md bg-foreground px-2 py-1 text-xs text-background">
            <span className="numerals opacity-70">{clock(point.t)}</span> {chapters[hovered].title}
          </span>
        </div>
      )}
    </div>
  );
}

const spokenValue = (film: Film, t: number) => `${spokenClock(t)} of ${spokenClock(film.seconds)}. ${film.chapters[chapterAt(film.chapters, t)].title}`;
