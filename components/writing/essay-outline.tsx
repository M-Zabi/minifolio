"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, type MotionValue } from "motion/react";
import { useScrollSpy } from "@/hooks/use-client";
import { cn } from "@/lib/utils";

type Section = { id: string; title: string };

/**
 * The essay and its margin: the text on the left; on large screens, "In this essay"
 * beside it with the section you are reading marked and a hairline that fills as you go.
 * Small screens use the contents sheet instead.
 */
export function EssayBody({ sections, aside, children }: { sections: Section[]; aside?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end 70%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
      <div ref={ref} className="min-w-0">
        {children}
      </div>
      <aside className="hidden flex-col gap-10 lg:sticky lg:top-28 lg:flex lg:self-start">
        <Outline sections={sections} progress={progress} />
        {aside}
      </aside>
    </div>
  );
}

function Outline({ sections, progress }: { sections: Section[]; progress: MotionValue<number> }) {
  const ids = useMemo(() => sections.map((s) => s.id), [sections]);
  const active = useScrollSpy(ids);
  if (sections.length === 0) return null;

  return (
    <nav aria-label="In this essay" className="flex flex-col gap-4">
      <p className="eyebrow">In this essay</p>
      <div className="relative">
        <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-rule" />
        <motion.span aria-hidden className="absolute inset-y-0 left-0 w-px origin-top bg-vermilion" style={{ scaleY: progress }} />
        <ol className="flex flex-col">
          {sections.map((s) => {
            const here = s.id === active;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={here ? "location" : undefined}
                  className={cn(
                    "relative block py-1.5 pl-4 text-sm leading-snug transition-colors duration-300",
                    here ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-[0.8em] left-[-2px] size-[5px] rounded-full bg-vermilion transition-transform duration-500 ease-out-expo",
                      here ? "scale-100" : "scale-0"
                    )}
                  />
                  {s.title}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
