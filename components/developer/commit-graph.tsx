"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { motion, useInView } from "motion/react";
import { CountUp } from "@/components/motion/count-up";
import { useBooted } from "@/hooks/use-boot";
import type { CommitDay, CommitYear } from "@/lib/commit-year";
import { cn } from "@/lib/utils";

const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const shortFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
/** The calendar shows how busy a day was, not a count, so the labels don't invent one. */
const LEVELS = ["No contributions", "A light day", "A steady day", "A busy day", "One of the busiest days"];

/** Ink pressed harder as the day gets busier: the same red pen in both themes. */
const INK = [
  "bg-[color-mix(in_oklch,var(--foreground)_6%,var(--card))]",
  "bg-[color-mix(in_oklch,var(--vermilion)_26%,var(--card))]",
  "bg-[color-mix(in_oklch,var(--vermilion)_50%,var(--card))]",
  "bg-[color-mix(in_oklch,var(--vermilion)_76%,var(--card))]",
  "bg-vermilion",
] as const;
const CELL = "rounded-[22%] shadow-[inset_0_1px_0_oklch(1_0_0/0.22),inset_0_-1px_0_oklch(0_0_0/0.10)] dark:shadow-[inset_0_1px_0_oklch(1_0_0/0.10)]";

type Span = { from: string; to: string };
const within = (day: CommitDay, span: Span | null) => !span || (day.date >= span.from && day.date <= span.to);

/** How far a press on one cell is felt by its neighbours. */
const REACH = 2.6;

export function CommitGraph({ year }: { year: CommitYear }) {
  const { days, total, weekdays, activeWeekdays, weeks, activeWeeks, longestRun } = year;
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLSpanElement | null)[]>([]);
  const lifted = useRef<number[]>([]);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const inked = useBooted() && inView;
  /** The day under the pointer, and where its square is inside the card. */
  const [hover, setHover] = useState<{ index: number; x: number; y: number } | null>(null);
  const [focus, setFocus] = useState<Span | null>(null);

  const months = useMemo(() => {
    const labels: { week: number; label: string }[] = [];
    for (let week = 0; week < weeks; week++) {
      const first = days[week * 7];
      const label = monthFormat.format(utc(first.date));
      if (utc(first.date).getUTCDate() <= 7 && labels.at(-1)?.label !== label) labels.push({ week, label });
    }
    return labels;
  }, [days, weeks]);

  // On narrow screens the year scrolls sideways; start at its end.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const settle = () => {
    for (const i of lifted.current) cells.current[i]?.style.removeProperty("transform");
    lifted.current = [];
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * weeks - 0.5;
    const y = ((e.clientY - box.top) / box.height) * 7 - 0.5;
    const at = Math.round(x) * 7 + Math.round(y);
    const square = Math.round(y) >= 0 && Math.round(y) < 7 ? cells.current[at]?.parentElement : null;
    const card = ref.current?.getBoundingClientRect();
    if (square && card) {
      const spot = square.getBoundingClientRect();
      setHover({ index: at, x: spot.left + spot.width / 2 - card.left, y: spot.top - card.top });
    } else setHover(null);
    settle();
    if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let week = Math.floor(x - REACH); week <= x + REACH + 1; week++) {
      for (let day = 0; day < 7; day++) {
        const i = week * 7 + day;
        const near = 1 - Math.hypot(week - x, day - y) / REACH;
        const cell = week >= 0 ? cells.current[i] : null;
        if (!cell || near <= 0) continue;
        cell.style.transform = `scale(${1 + 0.42 * near * near})`;
        lifted.current.push(i);
      }
    }
  };
  const onLeave = () => {
    settle();
    setHover(null);
  };

  const day = hover && days[hover.index];

  const facts = [
    { label: "Weekdays with commits", value: `${activeWeekdays} of ${weekdays}`, detail: `${Math.round((activeWeekdays / weekdays) * 100)}% of the working year`, span: null },
    { label: "Longest run", value: `${longestRun.weekdays} weekdays`, detail: `${shortFormat.format(utc(longestRun.from))} to ${shortFormat.format(utc(longestRun.to))}, no gaps`, span: longestRun },
    { label: "Weeks with commits", value: `${activeWeeks} of ${weeks}`, detail: "All year round", span: null },
  ];

  return (
    <div ref={ref} className="relative flex flex-col gap-8 rounded-2xl bg-card p-6 shadow-paper ring-1 ring-foreground/[0.07] md:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <p className="flex items-end gap-3">
          <span className="font-serif text-[4rem] leading-[0.82] tracking-tight numerals">
            <CountUp value={total} grouped />
          </span>
          <span className="pb-0.5 text-sm leading-snug text-muted-foreground">
            contributions
            <br />
            in one year
          </span>
        </p>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3">
          {facts.map(({ label, value, detail, span }) => (
            <div key={label} className="flex flex-col gap-0.5" onPointerEnter={() => setFocus(span)} onPointerLeave={() => setFocus(null)}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-serif text-xl leading-tight numerals">{value}</dd>
              <dd className="text-xs text-muted-foreground numerals">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        ref={scroller}
        role="img"
        aria-label={`Contribution calendar, ${dayFormat.format(utc(days[0].date))} to ${dayFormat.format(utc(days[days.length - 1].date))}: ${total.toLocaleString("en-GB")} contributions, on ${activeWeekdays} of ${weekdays} weekdays.`}
        onScroll={onLeave}
        className="-mx-6 -mb-3 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:-mx-8 md:px-8"
      >
        <div className="grid min-w-[46rem] grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2" aria-hidden>
          <span />
          <div className="relative h-4 text-[0.6875rem] text-muted-foreground">
            {months.map(({ week, label }) => (
              <span key={`${label}-${week}`} className="absolute" style={{ left: `${(week / weeks) * 100}%` }}>
                {label}
              </span>
            ))}
          </div>
          <div className="grid grid-rows-7 text-[0.6875rem] leading-none text-muted-foreground">
            {["", "Mon", "", "Wed", "", "Fri", ""].map((label, i) => (
              <span key={i} className="flex items-center">
                {label}
              </span>
            ))}
          </div>
          <div className="relative" onPointerMove={onMove} onPointerLeave={onLeave}>
            <div className="grid grid-flow-col grid-rows-7" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
              {days.map((d, i) => (
                <motion.span
                  key={d.date}
                  className="aspect-square p-[9%]"
                  initial={{ opacity: 0, scale: 0.2 }}
                  animate={inked ? { opacity: within(d, focus) ? 1 : 0.22, scale: 1 } : undefined}
                  transition={focus || !inked ? { duration: 0.2 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: Math.floor(i / 7) * 0.014 + (i % 7) * 0.022 }}
                >
                  <span
                    ref={(el) => {
                      cells.current[i] = el;
                    }}
                    className={cn("relative block size-full transition-transform duration-200 ease-out-quart", CELL, INK[d.level], hover?.index === i && "z-10 outline-1 outline-offset-1 outline-foreground/70")}
                  />
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Outside the scrolling area, which would cut it off above the top row. */}
      {hover && day && (
        <p
          aria-hidden
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-md bg-foreground px-2.5 py-1.5 text-xs whitespace-nowrap text-background shadow-lift"
          style={{ left: `clamp(7.5rem, ${hover.x}px, calc(100% - 7.5rem))`, top: hover.y - 8 }}
        >
          <span className="font-medium">{LEVELS[day.level]}</span>
          <span className="opacity-70 numerals"> · {dayFormat.format(utc(day.date))}</span>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-rule pt-5 text-xs text-muted-foreground">
        <p>The stronger the red, the busier the day.</p>
        <span className="flex items-center gap-1.5" aria-hidden>
          Quiet
          {INK.map((ink) => (
            <span key={ink} className={cn("size-3", CELL, ink)} />
          ))}
          Busy
        </span>
      </div>
    </div>
  );
}
