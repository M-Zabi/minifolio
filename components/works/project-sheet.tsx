"use client";

import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon, MailIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { openContactSheet } from "@/components/contact/contact-sheet";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { WorkVisual } from "@/components/works/work-cover";
import type { WorkItem } from "@/types/content";

type ProjectSheetProps = {
  works: WorkItem[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
};

/** Quick look at a project without leaving the index; arrows page through the rest. */
export function ProjectSheet({ works, index, onIndexChange }: ProjectSheetProps) {
  const work = index === null ? null : works[index];
  const move = (dir: 1 | -1) => index !== null && onIndexChange((index + dir + works.length) % works.length);

  return (
    <PaperSheet
      open={work !== null && work !== undefined}
      onOpenChange={(o) => !o && onIndexChange(null)}
      size="lg"
      eyebrow={work ? `Project ${String((index ?? 0) + 1).padStart(2, "0")} of ${String(works.length).padStart(2, "0")}` : ""}
      title={work?.title ?? ""}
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
          <motion.div
            key={work.slug}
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
            <SheetItem>
              <WorkVisual work={work} sizes="(min-width: 640px) 40rem, 100vw" className="aspect-[16/10] rounded-xl" />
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
                  <dt className="text-xs text-muted-foreground">Built at</dt>
                  <dd>{work.company}</dd>
                </div>
              </dl>
            </SheetItem>
            <SheetItem className="flex flex-col gap-3">
              <p className="eyebrow">{work.category}</p>
              <p className="max-w-[52ch] font-serif text-[1.375rem] leading-[1.5]">{work.description}</p>
              <p className="max-w-[56ch] text-pretty text-muted-foreground">{work.outcome}</p>
            </SheetItem>
            <SheetItem className="flex flex-wrap gap-1.5">
              {work.tags.map((t) => (
                <span key={t} className="rounded-full bg-paper-shade px-3 py-1 text-xs text-muted-foreground ring-1 ring-foreground/[0.06]">
                  {t}
                </span>
              ))}
            </SheetItem>
          </motion.div>
        </AnimatePresence>
      )}
    </PaperSheet>
  );
}
