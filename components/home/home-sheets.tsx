"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlogPost, WorkItem } from "@/types/content";

/** Everything the landing page can open in place. */
export type View =
  | { kind: "resume" }
  | { kind: "works" }
  | { kind: "project"; slug: string }
  | { kind: "career" }
  | { kind: "stack" }
  | { kind: "tech"; id: string }
  | { kind: "writing" }
  | { kind: "essay"; slug: string };

export type PostSummary = Pick<BlogPost, "slug" | "title" | "date" | "excerpt" | "readingMinutes" | "series" | "part">;

export type SheetData = { works: WorkItem[]; posts: PostSummary[]; name: string; updated: string; pages: number; resume: ReactNode };

export type SheetNav = {
  /** The views open in the sheet, the visible one last. */
  stack: readonly View[];
  /** Which way the last step went: 1 deeper or onwards, -1 back, 0 just opened. */
  direction: number;
  /** Where the visible view had been scrolled to, when coming back to it. */
  scroll: number;
  open: (view: View) => void;
  /** Swap the visible view for a sibling, e.g. the next project. */
  swap: (view: View, direction?: 1 | -1) => void;
  back: () => void;
  close: (then?: () => void) => void;
  /** Close, then go to a full page. */
  leave: (href: string) => void;
};

type Level = { view: View; scroll: number };

/** The sheet's scrolling body is the parent of its `data-home-view` wrapper. */
export const homeScroller = () => document.querySelector("[data-home-view]")?.parentElement ?? null;

const Nav = createContext<SheetNav | null>(null);
export const useHomeSheets = () => useContext(Nav);

const loadSheet = () => import("./home-sheet");
const HomeSheet = dynamic(loadSheet, { ssr: false });

const isPlainClick = (e: MouseEvent) => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/**
 * Lets every card on the landing page open in a sheet, so nobody has to leave to look inside.
 *
 * One sheet holds a stack of views: a list opens a project, the toolbelt opens a tool. Each level
 * is a browser history entry, so the phone's Back button steps out of the sheet, not off the page.
 */
export function HomeSheets({ data, children }: { data: SheetData; children: ReactNode }) {
  const router = useRouter();
  const [{ levels, direction }, setState] = useState<{ levels: readonly Level[]; direction: number }>({ levels: [], direction: 0 });
  const depth = useRef(0);
  const afterClose = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      const level = Number((event.state as { homeSheet?: number } | null)?.homeSheet ?? 0);
      if (level >= depth.current) return;
      depth.current = level;
      setState((now) => ({ levels: now.levels.slice(0, level), direction: -1 }));
      if (level === 0 && afterClose.current) {
        // Let the sheet leave first.
        window.setTimeout(afterClose.current, 320);
        afterClose.current = null;
      }
    };
    window.addEventListener("popstate", onPop);
    // The sheet's code is small but not free: fetch it once the page is idle, or on first touch.
    const idle = window.setTimeout(() => void loadSheet(), 2500);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.clearTimeout(idle);
    };
  }, []);

  const open = useCallback((view: View) => {
    depth.current += 1;
    window.history.pushState({ homeSheet: depth.current }, "");
    const scroll = homeScroller()?.scrollTop ?? 0;
    setState(({ levels: now }) => ({
      // The level being covered remembers how far it was read.
      levels: [...now.map((level, i) => (i === now.length - 1 ? { ...level, scroll } : level)), { view, scroll: 0 }],
      direction: now.length ? 1 : 0,
    }));
  }, []);
  const swap = useCallback(
    (view: View, to: 1 | -1 = 1) => setState(({ levels: now }) => ({ levels: [...now.slice(0, -1), { view, scroll: 0 }], direction: to })),
    []
  );
  const back = useCallback(() => window.history.back(), []);
  const close = useCallback((then?: () => void) => {
    if (!depth.current) return;
    afterClose.current = then ?? null;
    window.history.go(-depth.current);
  }, []);
  const leave = useCallback((href: string) => close(() => router.push(href)), [close, router]);

  const nav = useMemo(
    () => ({ stack: levels.map((level) => level.view), scroll: levels.at(-1)?.scroll ?? 0, direction, open, swap, back, close, leave }),
    [levels, direction, open, swap, back, close, leave]
  );

  return (
    <Nav.Provider value={nav}>
      <div className="contents" onPointerEnter={() => void loadSheet()} onPointerDown={() => void loadSheet()}>
        {children}
      </div>
      <HomeSheet data={data} nav={nav} />
    </Nav.Provider>
  );
}

/** A real link (new tab, middle click and no-JS all work) that opens its sheet on a plain click. */
export function SheetLink({ view, onClick, ...props }: ComponentProps<typeof Link> & { view: View }) {
  const nav = useHomeSheets();
  return (
    <Link
      data-no-progress={nav ? "" : undefined}
      aria-haspopup={nav ? "dialog" : undefined}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!nav || !isPlainClick(e)) return;
        e.preventDefault();
        nav.open(view);
      }}
    />
  );
}

/** The arrow in a tile's header. The whole tile opens the sheet; this is its keyboard and screen-reader way in. */
export function TileSheetLink({ className, ...props }: Omit<ComponentProps<typeof SheetLink>, "children">) {
  return (
    <SheetLink
      className={cn(
        "-mr-1.5 grid size-9 place-items-center rounded-full text-muted-foreground transition-all duration-300 ease-out-expo group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 hover:bg-muted hover:text-vermilion sm:size-7",
        className
      )}
      {...props}
    >
      <ArrowUpRightIcon className="size-4" />
    </SheetLink>
  );
}

/** A link out of the sheet to the full page. It closes the sheet first, so Back returns to a clean landing page. */
export function FullPageLink({ nav, href, children, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { nav: SheetNav; href: string }) {
  return (
    <Link
      data-no-progress
      {...props}
      href={href}
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        nav.leave(href);
      }}
    >
      {children}
    </Link>
  );
}
