"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowRightIcon, DownloadIcon, ListIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { highlight } from "@/components/resume/metrics";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { formatDuration, formatRange } from "@/lib/format";
import type { ResumeWork } from "@/lib/resume";
import { site } from "@/lib/site";

/** Vertical timeline whose spine draws in as you read down it. */
export function ExperienceTimeline({ work }: { work: ResumeWork[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const job = openIndex === null ? null : work[openIndex];

  return (
    <>
      <ol ref={ref} className="relative flex flex-col gap-14 pl-8 md:pl-0">
        <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-px bg-rule md:left-[calc(12rem+2.5rem+5px)]" />
        <motion.span
          aria-hidden
          className="absolute top-2 bottom-2 left-[5px] w-px origin-top bg-vermilion md:left-[calc(12rem+2.5rem+5px)]"
          style={{ scaleY }}
        />
        {work.map((job) => (
          <motion.li
            key={`${job.company}-${job.start}`}
            className="relative grid gap-3 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-16"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          >
            <span
              aria-hidden
              className="absolute top-2 -left-8 size-[11px] rounded-full border border-rule bg-background md:left-[calc(12rem+2.5rem)]"
            >
              <motion.span
                className="absolute inset-[2px] rounded-full bg-vermilion"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "0px 0px -30% 0px" }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.2 }}
              />
            </span>
            <div className="flex flex-col gap-1 text-sm md:pt-1">
              <span className="numerals">{formatRange(job.start, job.end)}</span>
              <span className="text-muted-foreground">
                {formatDuration(job.start, job.end)} · {job.type}
              </span>
            </div>
            <div className="flex flex-col gap-3 md:pl-6">
              <h3 className="font-serif text-[1.625rem] leading-tight tracking-tight">
                {job.role} <span className="text-muted-foreground italic">at</span> {job.company}
              </h3>
              <p className="max-w-[60ch] text-muted-foreground">{job.summary}</p>
              <ul className="mt-1 flex flex-col gap-2">
                {job.highlights.slice(0, 3).map((h) => (
                  <li key={h} className="relative max-w-[62ch] pl-5 leading-relaxed">
                    <span aria-hidden className="absolute top-[0.8em] left-0 h-px w-2.5 bg-vermilion" />
                    {highlight(h)}
                  </li>
                ))}
              </ul>
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Stack">
                {job.stack.map((s) => (
                  <li key={s} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                    {s}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setOpenIndex(work.indexOf(job))}
                className="group/more mt-1 inline-flex w-fit items-center gap-1.5 text-sm text-foreground outline-none hover:text-vermilion focus-visible:underline"
              >
                <ListIcon className="size-4 text-muted-foreground transition-colors group-hover/more:text-vermilion" aria-hidden />
                {job.highlights.length > 3 ? `All ${job.highlights.length} highlights` : "Full details"}
                <ArrowRightIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/more:translate-x-0.5" aria-hidden />
              </button>
            </div>
          </motion.li>
        ))}
      </ol>

      <PaperSheet
        open={job !== null}
        onOpenChange={(o) => !o && setOpenIndex(null)}
        size="lg"
        eyebrow={job ? `${formatRange(job.start, job.end)} · ${formatDuration(job.start, job.end)}` : ""}
        title={
          job && (
            <>
              {job.role} <span className="text-muted-foreground italic">at</span> {job.company}
            </>
          )
        }
        description={job ? `${job.location} · ${job.type}` : undefined}
        footer={
          <>
            <Link href="/resume#experience" onClick={() => setOpenIndex(null)} className="link-ink text-sm">
              See it in the résumé
            </Link>
            <Button asChild>
              <a href={site.resumePdf} download>
                <DownloadIcon data-icon="inline-start" />
                Download PDF
              </a>
            </Button>
          </>
        }
      >
        {job && (
          <div className="flex flex-col gap-8">
            <SheetItem>
              <p className="max-w-[52ch] font-serif text-[1.375rem] leading-[1.5]">{job.summary}</p>
            </SheetItem>
            <SheetItem>
              <p className="eyebrow mb-4">Highlights</p>
              <ol className="flex flex-col gap-4">
                {job.highlights.map((h, i) => (
                  <li key={h} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 border-b border-rule pb-4 last:border-b-0">
                    <span className="font-serif text-sm text-vermilion italic numerals">{String(i + 1).padStart(2, "0")}</span>
                    <span className="leading-relaxed text-muted-foreground">{highlight(h)}</span>
                  </li>
                ))}
              </ol>
            </SheetItem>
            <SheetItem>
              <p className="eyebrow mb-3">Stack</p>
              <ul className="flex flex-wrap gap-1.5">
                {job.stack.map((s) => (
                  <li key={s} className="rounded-full bg-paper-shade px-3 py-1 text-sm ring-1 ring-foreground/[0.06]">
                    {s}
                  </li>
                ))}
              </ul>
            </SheetItem>
          </div>
        )}
      </PaperSheet>
    </>
  );
}
