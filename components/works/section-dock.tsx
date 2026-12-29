"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PlayIcon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useScrollSpy } from "@/hooks/use-client";
import { cn } from "@/lib/utils";

export type DockSection = { id: string; label: string };

/**
 * The parts of a project page, within reach from anywhere on it. It surfaces once the picture at the top has scrolled
 * by, slides its marker to the part being read, and steps aside at the end, where the next project is offered.
 */
export function SectionDock({ sections, film, until }: { sections: DockSection[]; /** The first section is a film. */ film: boolean; /** Id of the element it makes way for. */ until: string }) {
  const ids = useMemo(() => sections.map((s) => s.id), [sections]);
  const active = useScrollSpy(ids);
  const [shown, setShown] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const first = ids[0];

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const top = document.getElementById(first)?.getBoundingClientRect();
      const end = document.getElementById(until)?.getBoundingClientRect();
      setShown(!!top && top.bottom < window.innerHeight * 0.5 && !(end && end.top < window.innerHeight * 0.8));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(read);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [first, until]);

  // On narrow screens the list scrolls sideways: keep the current part in the middle of it.
  useEffect(() => {
    const ol = list.current;
    const here = ol?.querySelector<HTMLElement>("[aria-current]");
    if (ol && here) ol.scrollTo({ left: here.offsetLeft - (ol.clientWidth - here.offsetWidth) / 2, behavior: "smooth" });
  }, [active, shown]);

  return (
    <AnimatePresence>
      {shown && (
        <motion.nav
          aria-label="Parts of this page"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 28 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+var(--consent-space,0px))] left-4 z-40 max-w-[calc(100vw-7.75rem)] transition-[bottom] duration-500 ease-out-expo sm:inset-x-0 sm:mx-auto sm:w-fit sm:max-w-[calc(100vw-13rem)] print:hidden"
        >
          <ol
            ref={list}
            className="relative flex items-center overflow-x-auto rounded-full bg-card/85 p-1.5 shadow-lift ring-1 ring-foreground/[0.08] backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {sections.map((s, i) => {
              const here = s.id === active;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={here ? "location" : undefined}
                    className={cn(
                      "relative flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm whitespace-nowrap transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      here ? "text-background" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {here && <motion.span layoutId="dock-here" aria-hidden className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                    {film && i === 0 && <PlayIcon className="relative size-3 fill-current" aria-hidden />}
                    <span className="relative">{s.label}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
