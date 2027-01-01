"use client";

import { useMemo, type ReactNode } from "react";
import Image from "next/image";
import { Maximize2Icon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { useLightbox } from "@/components/site/lightbox";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

type Shots = NonNullable<WorkItem["shots"]>;

/** On a phone a group of screens is one row to swipe through, out to the edges; from there up it is a grid. */
const ROW = "max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:overflow-x-auto max-md:-my-4 max-md:px-5 max-md:py-4 max-md:[scrollbar-width:none] gap-x-5 gap-y-10 md:grid";

/** Real screens of a product: the first across the page, wide ones in pairs under it, upright ones in threes. Each opens full size. */
export function WorkShots({ name, shots, className }: { name: string; shots: Shots; className?: string }) {
  const items = useMemo(() => shots.map((shot) => ({ ...shot, title: name })), [shots, name]);
  const { trigger, lightbox } = useLightbox(items);

  const shown = shots.map((shot, i) => ({ shot, i }));
  const [lead, ...rest] = shown;
  const wide = rest.filter(({ shot }) => shot.width >= shot.height);
  const upright = rest.filter(({ shot }) => shot.width < shot.height);
  const figure = ({ shot, i }: (typeof shown)[number], sizes: string, place?: string) => (
    <Screen key={shot.src} shot={shot} className={place}>
      <button
        type="button"
        {...trigger(i)}
        aria-label={`Enlarge: ${shot.caption}`}
        className="relative block w-full cursor-zoom-in overflow-hidden rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} quality={85} sizes={sizes} className="h-auto w-full" />
      </button>
    </Screen>
  );

  return (
    <div className={cn("flex flex-col gap-10", className)}>
      <Reveal y={24}>{figure(lead, "(min-width: 1280px) 76rem, 94vw")}</Reveal>
      {wide.length > 0 && (
        <Reveal y={24} className={cn(ROW, "md:grid-cols-2")}>
          {wide.map((w) => figure(w, "(min-width: 1280px) 38rem, (min-width: 768px) 46vw, 84vw", "max-md:w-[84%] max-md:shrink-0 max-md:snap-start"))}
        </Reveal>
      )}
      {upright.length > 0 && (
        <Reveal y={24} className={cn(ROW, "md:grid-cols-3")}>
          {upright.map((u) => figure(u, "(min-width: 1280px) 25rem, (min-width: 768px) 30vw, 62vw", "max-md:w-[62%] max-md:shrink-0 max-md:snap-start"))}
        </Reveal>
      )}
      {lightbox}
    </div>
  );
}

function Screen({ shot, className, children }: { shot: Shots[number]; className?: string; children: ReactNode }) {
  return (
    <figure className={cn("flex flex-col gap-4", className)}>
      <div className="group/shot relative rounded-[1.5rem] p-2 shadow-paper ring-1 ring-foreground/[0.07] md:p-3">
        {children}
        <span
          aria-hidden
          className="pointer-events-none absolute top-5 left-5 grid size-9 scale-90 place-items-center rounded-full bg-[oklch(0.14_0_0/0.6)] text-[oklch(0.97_0_0)] opacity-0 backdrop-blur-md transition-[opacity,transform] duration-500 ease-out-expo group-focus-within/shot:scale-100 group-focus-within/shot:opacity-100 group-hover/shot:scale-100 group-hover/shot:opacity-100 max-md:hidden md:top-6 md:left-6"
        >
          <Maximize2Icon className="size-4" />
        </span>
      </div>
      <figcaption className="max-w-[60ch] text-sm text-pretty text-muted-foreground">{shot.caption}</figcaption>
    </figure>
  );
}
