"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** True after hydration. Avoids setState-in-effect "mounted" patterns. */
export function useMounted() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

/** Platform check for keyboard hints (⌘ vs Ctrl). False during SSR. */
export function useIsMac() {
  return useSyncExternalStore(
    noopSubscribe,
    () => /mac|iphone|ipad|ipod/i.test(navigator.userAgent),
    () => false
  );
}

/** The visitor's IANA time zone (e.g. "Europe/London"). Null during SSR. Never leaves the browser. */
export function useVisitorTimeZone() {
  return useSyncExternalStore<string | null>(
    noopSubscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone ?? null,
    () => null
  );
}

/**
 * Current time, ticking at `interval` ms. Returns null on the server and during
 * hydration so time-dependent markup never mismatches.
 */
export function useNow(interval = 1000) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const id = window.setInterval(notify, interval);
      return () => window.clearInterval(id);
    },
    [interval]
  );
  const getSnapshot = useCallback(() => Math.floor(Date.now() / interval) * interval, [interval]);
  const value = useSyncExternalStore<number | null>(subscribe, getSnapshot, () => null);
  return value === null ? null : new Date(value);
}

/** Clipboard copy with a transient "copied" flag. */
export function useCopy(resetAfter = 1800) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), resetAfter);
        return true;
      } catch {
        return false;
      }
    },
    [resetAfter]
  );

  return { copied, copy };
}

/**
 * Tracks which section is being read: the last one whose top has passed a reading line
 * (`line` of the way down the viewport), or the final one once the page bottoms out.
 * Measured per frame on scroll, so fast scrolls and jumps never skip a section.
 */
export function useScrollSpy(ids: readonly string[], line = 0.4) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const key = ids.join("|");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (!list.length) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.innerHeight * line;
      let current = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= y) current = id;
      }
      const last = document.getElementById(list[list.length - 1]);
      const bottomed = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (bottomed && last && last.getBoundingClientRect().top < window.innerHeight) current = list[list.length - 1];
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key, line]);

  return active;
}

/** True at the `sm` breakpoint and up. Defaults to desktop during SSR. */
export function useIsDesktop(query = "(min-width: 40rem)") {
  const subscribe = useCallback(
    (notify: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => true);
}
