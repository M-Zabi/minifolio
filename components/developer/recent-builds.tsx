"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { WorkVisual } from "@/components/works/work-cover";
import { CoverMorph, lift, WORK_TRANSITION } from "@/components/works/work-morph";
import { useIsDesktop } from "@/hooks/use-client";
import type { WorkCard } from "@/types/content";

export type Build = WorkCard & { /** What it is built with, by name. */ tools: string[] };

/** Recent products as engineering: what each is, and what it is made of. A reel runs under the pointer, or in view on touch. */
export function RecentBuilds({ builds }: { builds: Build[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {builds.map((build, i) => (
        <li key={build.slug}>
          <Reveal y={20} delay={(i % 3) * 0.07} className="h-full">
            <BuildCard build={build} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

function BuildCard({ build }: { build: Build }) {
  const [near, setNear] = useState(false);
  const touch = useIsDesktop("(hover: none)");
  const id = `build-${build.slug}`;
  return (
    <Link
      href={`/works/${build.slug}`}
      transitionTypes={WORK_TRANSITION}
      onClick={() => lift(id)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)}
      onPointerLeave={() => setNear(false)}
      onFocus={() => setNear(true)}
      onBlur={() => setNear(false)}
      className="group/build flex h-full flex-col gap-4 outline-none"
    >
      <CoverMorph id={id} slug={build.slug}>
        <span className="block overflow-hidden rounded-2xl shadow-paper ring-1 ring-foreground/[0.07] transition-shadow duration-500 group-hover/build:shadow-lift group-focus-visible/build:ring-3 group-focus-visible/build:ring-ring/60">
          <WorkVisual work={build} still={!near && !touch} light mark={false} sizes="(min-width: 1024px) 26rem, (min-width: 640px) 46vw, 92vw" className="aspect-[3/2]" />
        </span>
      </CoverMorph>
      <span className="flex flex-col gap-1.5">
        <span className="flex items-baseline justify-between gap-4">
          <span className="font-serif text-[1.625rem] leading-tight tracking-[-0.015em] transition-colors duration-300 group-hover/build:text-vermilion">{build.title}</span>
          <ArrowUpRightIcon className="size-4 shrink-0 self-center text-muted-foreground transition-[transform,color] duration-300 ease-out-expo group-hover/build:translate-x-0.5 group-hover/build:-translate-y-0.5 group-hover/build:text-vermilion" aria-hidden />
        </span>
        <span className="text-sm leading-relaxed text-pretty text-muted-foreground">{build.description}</span>
      </span>
      <span className="mt-auto border-t border-rule pt-3 text-xs leading-relaxed text-muted-foreground">{build.tools.join(" · ")}</span>
    </Link>
  );
}
