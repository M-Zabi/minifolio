"use client";

import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { preload } from "react-dom";
import { ArrowDownIcon } from "lucide-react";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";
import type { WorkCard } from "@/types/content";

/* A long list, opened a few rows at a time. How its rows arrive is in app/globals.css, under "The ledger". */

const FIRST = 10;
const MORE = 5;

/** How far each list was opened, so coming back to one finds it as it was left. */
const opened = new Map<string, number>();

export function useMore(list: string) {
  const [shown, setShown] = useState(() => opened.get(list) ?? FIRST);
  const show = (rows: number) => {
    opened.set(list, rows);
    setShown(rows);
  };
  return { shown, more: () => show(shown + MORE), reset: () => show(FIRST) };
}

/**
 * Lets each row in as it is scrolled into view. Rows that arrive together follow one another: --i is a row's place among
 * them. One observer writes it all to the page, so nothing renders again and the rest is left to the compositor.
 * `revision` changes whenever there are new rows.
 */
export function useArrivals(list: RefObject<HTMLElement | null>, revision: string) {
  const booted = useBooted();
  useEffect(() => {
    if (!booted || !list.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let i = 0;
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          // A row already scrolled past counts as seen.
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          const row = target as HTMLElement;
          row.style.setProperty("--i", String(isIntersecting ? i++ : 0));
          row.dataset.in = "";
          observer.unobserve(row);
        }
      },
      { rootMargin: "0px 0px -6% 0px" }
    );
    list.current.querySelectorAll(".ledger-row:not([data-in])").forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, [list, revision, booted]);
}

/** The line under a list that opens it further, naming what comes next. Gone once there is nothing left. */
export function ShowMore({ list, next, onMore, compact = false }: { list: RefObject<HTMLElement | null>; next: WorkCard[]; onMore: () => void; compact?: boolean }) {
  const from = useRef<number | null>(null);

  // Pressed from the keyboard, focus goes on to the first new row, as if the list had always been that long.
  useEffect(() => {
    if (from.current === null) return;
    list.current?.querySelectorAll<HTMLElement>(".ledger-row")[from.current]?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    from.current = null;
  });

  const open = (e: MouseEvent) => {
    if (e.detail === 0) from.current = list.current?.querySelectorAll(".ledger-row").length ?? null;
    onMore();
  };

  const coming = next.slice(0, MORE);
  /** The marks are fetched as the button is approached, so they come up with their names. */
  const warm = () => coming.forEach((work) => work.logo && preload(work.logo, { as: "image" }));

  if (!coming.length) return null;
  return (
    <button
      type="button"
      onClick={open}
      onPointerEnter={warm}
      onFocus={warm}
      className={cn(
        "group/more flex w-full cursor-pointer items-center gap-5 text-left outline-none focus-visible:rounded-lg focus-visible:ring-3 focus-visible:ring-ring/60",
        compact ? "py-5" : "border-b border-rule py-7 md:gap-8 md:py-8"
      )}
    >
      <span className={cn("shrink-0 font-serif leading-none tracking-tight transition-colors duration-300 group-hover/more:text-vermilion", compact ? "text-xl" : "text-[1.75rem] md:text-[2rem]")}>Show more</span>
      <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{coming.map((work) => work.title).join(", ")}</span>
      <span
        aria-hidden
        className={cn(
          "grid shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-border transition-[background-color,color,box-shadow] duration-300 group-hover/more:bg-foreground group-hover/more:text-background group-hover/more:ring-foreground",
          compact ? "size-9" : "size-12"
        )}
      >
        {/* The arrow leaves below as its twin comes in from above. */}
        <span className="grid [grid-template-areas:'arrow'] transition-transform duration-500 ease-out-expo group-hover/more:translate-y-6">
          <ArrowDownIcon className="size-4 -translate-y-6 [grid-area:arrow]" />
          <ArrowDownIcon className="size-4 [grid-area:arrow]" />
        </span>
      </span>
    </button>
  );
}
