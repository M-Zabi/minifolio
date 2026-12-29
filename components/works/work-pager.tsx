"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Tile } from "@/components/home/tile";
import { Button } from "@/components/ui/button";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { CoverMorph, lift, WORK_TRANSITION } from "@/components/works/work-morph";
import type { WorkCard, WorkItem } from "@/types/content";

/** The small arrows at the top of a project page. */
export function WorkPagerLink({ work, back = false }: { work: Pick<WorkItem, "slug" | "title">; back?: boolean }) {
  return (
    <Button asChild variant="outline" size="icon-sm" aria-label={`${back ? "Previous" : "Next"} project: ${work.title}`}>
      <Link href={`/works/${work.slug}`}>{back ? <ArrowLeftIcon /> : <ArrowRightIcon />}</Link>
    </Button>
  );
}

/** Where a project page leads on: the next picture grows into the page it opens. */
export function NextWork({ prev, next }: { prev: WorkCard; next: WorkCard }) {
  const [near, setNear] = useState(false);
  const go = { transitionTypes: WORK_TRANSITION, onClick: () => lift("next") };
  return (
    <nav id="more-work" aria-label="More projects" className="mt-24 grid gap-3 md:mt-32 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <Tile className="p-0">
        <Link href={`/works/${prev.slug}`} className="group/prev flex h-full flex-col justify-between gap-8 p-6 md:p-7">
          <span className="eyebrow flex items-center gap-2">
            <ArrowLeftIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/prev:-translate-x-0.5" />
            Previous project
          </span>
          <span className="font-serif text-title text-balance transition-colors group-hover/prev:text-vermilion">
            <WorkName work={prev} />
          </span>
        </Link>
      </Tile>
      <Tile className="p-0">
        <Link
          href={`/works/${next.slug}`}
          {...go}
          onPointerEnter={() => setNear(true)}
          onPointerLeave={() => setNear(false)}
          className="group/next grid h-full gap-6 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-center"
        >
          <span className="flex flex-col gap-3 p-3 sm:p-4">
            <span className="eyebrow flex items-center gap-2">
              Next project
              <ArrowRightIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/next:translate-x-0.5" />
            </span>
            <span className="font-serif text-title text-balance transition-colors group-hover/next:text-vermilion">
              <WorkName work={next} />
            </span>
            <span className="text-sm text-pretty text-muted-foreground">{next.description}</span>
          </span>
          <CoverMorph id="next" slug={next.slug}>
            <span className="block overflow-hidden rounded-xl">
              <WorkVisual work={next} still={!near} light mark={false} sizes="28rem" className="aspect-[16/10] transition-transform duration-700 ease-out-expo group-hover/next:scale-[1.02]" />
            </span>
          </CoverMorph>
        </Link>
      </Tile>
    </nav>
  );
}
