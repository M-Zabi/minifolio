"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, MailIcon, PlayIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { openContactSheet } from "@/components/contact/contact-sheet";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { clock, madeBy } from "@/lib/format";
import { arm } from "@/lib/reel-engine";
import { PlainChip } from "@/components/stack/tech-sheet";
import { splitAlso, stackItems } from "@/lib/stack";
import type { WorkCard } from "@/types/content";

type ProjectSheetProps = {
  works: WorkCard[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
};

/** Quick look at a project without leaving the index; arrows page through the rest. */
export function ProjectSheet({ works, index, onIndexChange }: ProjectSheetProps) {
  const work = index === null ? null : works[index];
  const router = useRouter();
  const leave = (href: string) => {
    onIndexChange(null);
    router.push(href);
  };
  const move = (dir: 1 | -1) => index !== null && onIndexChange((index + dir + works.length) % works.length);

  return (
    <PaperSheet
      open={work !== null && work !== undefined}
      onOpenChange={(o) => !o && onIndexChange(null)}
      size="lg"
      eyebrow="Quick look"
      title={work ? <WorkName work={work} /> : ""}
      description={work?.description}
      footer={
        work && (
          <>
            <div className="flex gap-1.5">
              <Button variant="outline" size="icon" onClick={() => move(-1)} aria-label="Previous project">
                <ArrowLeftIcon />
              </Button>
              <Button variant="outline" size="icon" onClick={() => move(1)} aria-label="Next project">
                <ArrowRightIcon />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                variant="ghost"
                onClick={() => {
                  onIndexChange(null);
                  window.setTimeout(openContactSheet, 320);
                }}
              >
                <MailIcon data-icon="inline-start" />
                Ask about it
              </Button>
              <Button asChild>
                <Link href={`/works/${work.slug}`} onClick={() => onIndexChange(null)}>
                  Read the full story
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          </>
        )
      }
    >
      {work && (
        <AnimatePresence mode="wait" initial={false}>
          <ProjectBody key={work.slug} work={work} onLeave={leave} />
        </AnimatePresence>
      )}
    </PaperSheet>
  );
}

/**
 * A project in a sheet. With `onTech` it tells the longer story, and its stack opens tool by tool.
 * `onLeave` closes the sheet on the way to the project's film.
 */
export function ProjectBody({ work, onTech, onLeave }: { work: WorkCard; onTech?: (id: string) => void; onLeave?: (href: string) => void }) {
  const made = madeBy(work.company);
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: 24 },
        show: {
          opacity: 1,
          x: 0,
          transition: { duration: 0.45, ease: EASE_OUT_EXPO, staggerChildren: 0.06, delayChildren: 0.05 },
        },
      }}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, x: -24, transition: { duration: 0.25 } }}
      className="flex flex-col gap-8"
    >
      <SheetItem className="relative">
        <WorkVisual work={work} sizes="(min-width: 640px) 40rem, 100vw" className="aspect-[16/10] rounded-xl" />
        {work.reel && (
          <Link
            href={`/works/${work.slug}`}
            data-full-page
            onClick={(e) => {
              arm(work.slug);
              if (!onLeave || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onLeave(`/works/${work.slug}`);
            }}
            className="group/film absolute right-3 bottom-3 inline-flex h-10 items-center gap-2.5 rounded-full bg-[oklch(0.985_0.005_78)] pr-4 pl-3.5 text-sm font-medium text-[oklch(0.2_0.012_55)] shadow-lift transition-colors duration-300 outline-none hover:bg-vermilion hover:text-vermilion-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            <PlayIcon className="size-3.5 fill-current" aria-hidden />
            Watch the film
            <span className="numerals opacity-60">{clock(work.reel.film)}</span>
          </Link>
        )}
      </SheetItem>
      <SheetItem>
        <dl className="grid grid-cols-3 gap-4 border-y border-rule py-4 text-sm">
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted-foreground">Year</dt>
            <dd className="font-serif text-xl numerals">{work.year}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted-foreground">Role</dt>
            <dd>{work.role}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted-foreground">{made.label}</dt>
            <dd>{made.value}</dd>
          </div>
        </dl>
      </SheetItem>
      <SheetItem className="flex flex-col gap-3">
        <p className="eyebrow">{work.category}</p>
        <p className="max-w-[52ch] font-serif text-[1.375rem] leading-[1.5]">{work.description}</p>
        <p className="max-w-[56ch] text-pretty text-muted-foreground">{work.outcome}</p>
      </SheetItem>
      <SheetItem className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <span className="flex flex-wrap gap-1.5">
          {work.tags.map((t) => (
            <span key={t} className="rounded-full bg-paper-shade px-3 py-1 text-xs text-muted-foreground ring-1 ring-foreground/[0.06]">
              {t}
            </span>
          ))}
        </span>
        {work.url && (
          <Button asChild variant="outline" size="sm">
            <a href={work.url} target="_blank" rel="noopener noreferrer">
              {work.urlLabel ?? "Visit the site"}
              <ArrowUpRightIcon data-icon="inline-end" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        )}
      </SheetItem>
      {onTech && (
        <>
          {work.shots?.map((shot) => (
            <SheetItem key={shot.src}>
              <figure className="flex flex-col gap-3">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  quality={85}
                  sizes="(min-width: 640px) 40rem, 100vw"
                  className="h-auto w-full rounded-xl ring-1 ring-foreground/10"
                />
                <figcaption className="text-sm text-muted-foreground">{shot.caption}</figcaption>
              </figure>
            </SheetItem>
          ))}
          <SheetItem className="flex flex-col gap-4">
            <p className="eyebrow">The brief</p>
            <ul className="flex flex-col gap-2.5">
              {work.brief.map((line) => (
                <li key={line} className="relative pl-5 leading-relaxed text-pretty">
                  <span aria-hidden className="absolute top-[0.8em] left-0 h-px w-2.5 bg-vermilion" />
                  {line}
                </li>
              ))}
            </ul>
          </SheetItem>
          <SheetItem className="flex flex-col gap-1">
            <p className="eyebrow mb-3">Decisions that mattered</p>
            {work.decisions.map((decision, i) => (
              <div key={decision.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-1 border-t border-rule py-4">
                <span className="pt-0.5 font-serif text-sm text-vermilion italic numerals">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-serif text-lg leading-snug">{decision.title}</h3>
                  <p className="max-w-[56ch] text-pretty text-muted-foreground">{decision.body}</p>
                </div>
              </div>
            ))}
          </SheetItem>
          <SheetItem className="flex flex-col gap-3">
            <p className="eyebrow">Built with</p>
            <ul className="flex flex-wrap gap-2">
              {splitAlso(work.also).base.map((name) => (
                <li key={name}>
                  <PlainChip name={name} className="h-10 pr-4 pl-3 text-sm sm:h-9" />
                </li>
              ))}
              {work.stack.map((id) => {
                const tool = stackItems.find((item) => item.id === id);
                return (
                  tool && (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onTech(id)}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-paper-shade pr-4 pl-3 text-sm ring-1 ring-foreground/[0.06] transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:h-9"
                      >
                        <tool.Icon className="size-4 text-muted-foreground" stroke={1.5} aria-hidden />
                        {tool.label}
                      </button>
                    </li>
                  )
                );
              })}
            </ul>
          </SheetItem>
        </>
      )}
    </motion.div>
  );
}
