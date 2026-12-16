import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/motion/marquee";
import { SplitText } from "@/components/motion/split-text";
import { Tile, TileHeader } from "@/components/home/tile";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkLogo } from "@/components/works/work-logo";
import type { WorkItem } from "@/types/content";

/** The lead project, set like a magazine opener: image left, typeset caption right. */
export function FeaturedWork({ work }: { work: WorkItem }) {
  return (
    <Tile aria-label={`Featured: ${work.title}`} plain className="overflow-hidden p-0">
      <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="group/img relative p-3 lg:p-4">
          <WorkVisual
            work={work}
            priority
            sizes="(min-width: 1024px) 50rem, 100vw"
            className="aspect-[16/11] rounded-xl lg:aspect-auto lg:h-full lg:min-h-[28rem]"
            imgClassName="group-hover/img:scale-[1.03]"
          />
        </div>
        <div className="flex flex-col justify-between gap-10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-5">
            <TileHeader label="Featured project" folio={1} />
            <WorkLogo work={work} className="size-14 self-start sm:size-16" />
            <p className="text-sm text-muted-foreground numerals">
              {work.category} · {work.year} · {work.role}
            </p>
            <SplitText
              as="h2"
              immediate={false}
              underline={false}
              text={work.title}
              className="font-serif text-[clamp(2.5rem,1.6rem+3vw,4.25rem)] leading-[0.98] font-normal tracking-[-0.025em]"
            />
            <p className="max-w-[44ch] text-lead text-muted-foreground">{work.description}</p>
            <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
              {work.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-paper-shade px-3 py-1 text-xs text-muted-foreground ring-1 ring-foreground/[0.06]">
                  {tag}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-rule pt-5">
            <Button asChild size="lg">
              <Link href={`/works/${work.slug}`} className="group/cta">
                Read the full story
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-0.5"
                />
              </Link>
            </Button>
            <span className="font-serif text-sm text-muted-foreground italic numerals">01</span>
          </div>
        </div>
      </div>
    </Tile>
  );
}

/** A running band of everything shipped across the stack. */
export function DisciplineBand({ items }: { items: readonly string[] }) {
  return (
    <div className="border-y border-rule py-6">
      <Marquee duration={48} trackClassName="gap-8 pr-8">
        {items.map((item) => (
          <span key={item} className="flex items-center gap-8 font-serif text-[clamp(1.75rem,1.2rem+2vw,3rem)] leading-none whitespace-nowrap italic">
            {item}
            <span aria-hidden className="size-2 rounded-full bg-vermilion not-italic" />
          </span>
        ))}
      </Marquee>
    </div>
  );
}
