"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Maximize2Icon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { useLightbox } from "@/components/site/lightbox";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

/** Real screens of a product. Each opens full size. */
export function WorkShots({ name, shots, className }: { name: string; shots: NonNullable<WorkItem["shots"]>; className?: string }) {
  const items = useMemo(() => shots.map((shot) => ({ ...shot, title: name })), [shots, name]);
  const { trigger, lightbox } = useLightbox(items);
  return (
    <div className={cn("flex flex-col gap-10", className)}>
      {shots.map((shot, i) => (
        <Reveal key={shot.src} y={24}>
          <figure className="flex flex-col gap-4">
            <div className="group/shot relative rounded-[1.5rem] p-2 shadow-paper ring-1 ring-foreground/[0.07] md:p-3">
              <button
                type="button"
                {...trigger(i)}
                aria-label={`Enlarge: ${shot.caption}`}
                className="relative block w-full cursor-zoom-in overflow-hidden rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} quality={85} sizes="(min-width: 1280px) 76rem, 94vw" className="h-auto w-full" />
              </button>
              <span
                aria-hidden
                className="pointer-events-none absolute top-5 left-5 grid size-9 scale-90 place-items-center rounded-full bg-[oklch(0.14_0_0/0.6)] text-[oklch(0.97_0_0)] opacity-0 backdrop-blur-md transition-[opacity,transform] duration-500 ease-out-expo group-focus-within/shot:scale-100 group-focus-within/shot:opacity-100 group-hover/shot:scale-100 group-hover/shot:opacity-100 max-md:hidden md:top-6 md:left-6"
              >
                <Maximize2Icon className="size-4" />
              </span>
            </div>
            <figcaption className="max-w-[60ch] text-sm text-pretty text-muted-foreground">{shot.caption}</figcaption>
          </figure>
        </Reveal>
      ))}
      {lightbox}
    </div>
  );
}
