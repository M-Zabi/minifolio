"use client";

import { useSyncExternalStore, ViewTransition, type ReactNode } from "react";

/**
 * Carries a work's picture from wherever it was clicked to the top of the work's own page.
 *
 * Only two pictures may share a name, and the same work can be on a page more than once, so a cover stays nameless
 * until its link is followed. Browsers without view transitions simply change pages.
 */
let lifted: string | null = null;
const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

/** Call when a link to a work is followed, with the id of the cover it was followed from. */
export function lift(id: string) {
  lifted = id;
  listeners.forEach((notify) => notify());
}

/** For links to a work: the page fades and the picture travels. */
export const WORK_TRANSITION = ["work"];

const nameOf = (slug: string) => `work-${slug}`;

/** A cover that can travel. `id` tells apart covers of the same work. */
export function CoverMorph({ id, slug, children }: { id: string; slug: string; children: ReactNode }) {
  const chosen = useSyncExternalStore(
    subscribe,
    () => lifted === id,
    () => false
  );
  return (
    <ViewTransition name={chosen ? nameOf(slug) : undefined} share="cover" default="none">
      {children}
    </ViewTransition>
  );
}

/** Where the picture lands. One to a page. */
export function StageMorph({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={nameOf(slug)} share="cover" default="none">
      {children}
    </ViewTransition>
  );
}
