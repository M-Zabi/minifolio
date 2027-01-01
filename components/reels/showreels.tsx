"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { PlayIcon } from "lucide-react";
import { ReelPlayer } from "@/components/reels/reel-player";
import { ReelPoster } from "@/components/reels/reel-parts";
import { clock } from "@/lib/format";
import { arm } from "@/lib/reel-engine";
import type { ShowreelFilm } from "@/lib/reels";
import { cn } from "@/lib/utils";

/** The showreels on one screen: choosing one below puts it on and starts it. */
export function Showreels({ films }: { films: ShowreelFilm[] }) {
  const [on, setOn] = useState({ index: 0, run: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const film = films[on.index];
  if (!film) return null;

  const play = (index: number) => {
    arm(films[index].slug);
    setOn(({ run }) => ({ index, run: run + 1 }));
    stage.current?.scrollIntoView({ block: "center", behavior: reduce ? "instant" : "smooth" });
  };

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <div ref={stage}>
        <ReelPlayer key={`${film.slug}-${on.run}`} film={film} />
      </div>
      {films.length > 1 && (
        <ul className="grid gap-x-10 border-t border-rule md:grid-cols-2">
          {films.map((f, i) => {
            const here = i === on.index;
            return (
              <li key={f.slug} className="relative flex max-md:border-b max-md:border-rule">
                <button
                  type="button"
                  onClick={() => play(i)}
                  aria-current={here}
                  aria-label={`Play ${f.name}, ${clock(f.seconds)}`}
                  className="group/film grid w-full cursor-pointer grid-cols-[7.5rem_minmax(0,1fr)] content-start gap-x-5 py-6 text-left outline-none sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-6"
                >
                  <span aria-hidden className={cn("absolute inset-x-0 -top-px h-px origin-left bg-vermilion transition-transform duration-700 ease-out-expo", here ? "scale-x-100" : "scale-x-0")} />
                  <span className="relative self-start overflow-hidden rounded-xl bg-ink-surface ring-1 ring-foreground/10 group-focus-visible/film:ring-3 group-focus-visible/film:ring-ring/60">
                    <ReelPoster from={f.title} sizes="11rem" className="aspect-video w-full transition-transform duration-700 ease-out-expo group-hover/film:scale-[1.04]" />
                    <span aria-hidden className="absolute bottom-2 left-2 grid size-8 place-items-center rounded-full bg-[oklch(0.985_0.005_78)] text-[oklch(0.2_0.012_55)] transition-colors duration-300 group-hover/film:bg-vermilion group-hover/film:text-vermilion-foreground">
                      <PlayIcon className="size-3.5 translate-x-px fill-current" strokeWidth={1.5} />
                    </span>
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className={cn("font-serif text-[1.375rem] leading-tight transition-colors duration-300 group-hover/film:text-vermilion", here && "text-foreground")}>{f.name}</span>
                      <span className="text-xs text-muted-foreground numerals">{clock(f.seconds)}</span>
                    </span>
                    <span className="text-sm leading-relaxed text-pretty text-muted-foreground max-sm:hidden">{f.about}</span>
                  </span>
                  <span className="col-span-full pt-4 text-sm leading-relaxed text-pretty text-muted-foreground sm:hidden">{f.about}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="-mt-2 max-w-[80ch] text-xs leading-relaxed text-pretty text-muted-foreground">
        {film.note} {film.credit}
      </p>
    </div>
  );
}
