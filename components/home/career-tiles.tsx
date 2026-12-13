"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRightIcon, BracesIcon, EyeIcon, PrinterIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { StatusDot } from "@/components/site/primitives";
import { Tile, TileHeader } from "@/components/home/tile";
import { cn } from "@/lib/utils";

export type CareerEntry = {
  role: string;
  company: string;
  range: string;
  current: boolean;
};

/* ----------------------------------------------------------------------------
 * Career: the résumé's spine, at a glance
 * ------------------------------------------------------------------------- */

export function CareerTile({
  entries,
  years,
  education,
}: {
  entries: CareerEntry[];
  years: number;
  education?: string;
}) {
  return (
    <Tile area="career" order={5} aria-label="Career" className="p-5 sm:p-6">
      <div className="flex h-full flex-col gap-6">
        <TileHeader label="Career" href="/resume#experience" hrefLabel="Experience in the résumé" />

        <div className="flex items-end gap-3 border-b border-rule pb-5">
          <p className="font-serif text-[3.5rem] leading-[0.85] tracking-tight numerals">
            {years}
            <span className="text-vermilion">+</span>
          </p>
          <p className="pb-1 text-sm leading-snug text-muted-foreground">
            years shipping
            <br />
            production software
          </p>
        </div>

        <ol className="relative flex flex-col gap-5">
          <span aria-hidden className="absolute top-1.5 bottom-1.5 left-[3.5px] w-px bg-rule" />
          <motion.span
            aria-hidden
            className="absolute top-1.5 bottom-1.5 left-[3.5px] w-px origin-top bg-vermilion/70"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay: 0.3 }}
          />
          {entries.map((entry, i) => (
            <motion.li
              key={`${entry.company}-${entry.range}`}
              className="relative pl-6"
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.35 + i * 0.12 }}
            >
              <span className="absolute top-1.5 left-0">
                {entry.current ? (
                  <StatusDot />
                ) : (
                  <span className="block size-2 rounded-full border border-muted-foreground/60 bg-card" />
                )}
              </span>
              <p className="text-xs text-muted-foreground numerals">{entry.range}</p>
              <p className={cn("mt-0.5 font-serif text-[1.0625rem] leading-snug", !entry.current && "text-foreground/85")}>
                {entry.role}
              </p>
              <p className="text-sm text-muted-foreground">{entry.company}</p>
            </motion.li>
          ))}
        </ol>

        {education && (
          <p className="mt-auto border-t border-rule pt-4 text-xs text-muted-foreground">
            <span className="text-foreground">Education</span> · {education}
          </p>
        )}
      </div>
    </Tile>
  );
}

/* ----------------------------------------------------------------------------
 * Résumé: a miniature of the printed sheet
 * ------------------------------------------------------------------------- */

const LINES = [92, 78, 86, 64, 0, 88, 72, 80, 0, 70, 84, 58];

function MiniSheet({ name, className }: { name: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 rounded-[3px] bg-card p-3 shadow-[0_1px_1px_oklch(0.3_0_0/0.08),0_14px_30px_-14px_oklch(0.3_0_0/0.35)] ring-1 ring-foreground/[0.06]",
        className
      )}
    >
      <p className="font-serif text-[0.8125rem] leading-none tracking-tight">
        {name}
        <span className="text-vermilion">.</span>
      </p>
      <span className="mt-1 block h-[2px] w-10 rounded-full bg-foreground/25" />
      <span className="mt-2.5 block h-px w-full bg-foreground/60" />
      <div className="mt-2.5 flex flex-col gap-[5px]">
        {LINES.map((w, i) =>
          w === 0 ? (
            <span key={i} className="mt-1 block h-px w-full bg-foreground/10" />
          ) : (
            <span key={i} className="flex items-center gap-1">
              {i % 3 === 1 && <span className="h-[2px] w-1.5 shrink-0 rounded-full bg-vermilion" />}
              <span className="block h-[2px] rounded-full bg-foreground/[0.14]" style={{ width: `${w}%` }} />
            </span>
          )
        )}
      </div>
      {/* crop marks */}
      <span className="absolute -top-1.5 -left-1.5 h-2 w-px bg-rule" />
      <span className="absolute -top-1.5 -left-1.5 h-px w-2 bg-rule" />
      <span className="absolute -right-1.5 -bottom-1.5 h-2 w-px bg-rule" />
      <span className="absolute -right-1.5 -bottom-1.5 h-px w-2 bg-rule" />
    </div>
  );
}

export function ResumeTile({
  name,
  updated,
  pages,
  preview,
}: {
  name: string;
  updated: string;
  pages: number;
  /** The real résumé sheet, rendered on the server and slid out in a sheet. */
  preview?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Tile area="resume" order={7} aria-label="Résumé" className="p-5 sm:p-6">
      <div className="group/resume flex h-full items-stretch gap-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Preview the résumé"
          className="relative w-24 shrink-0 cursor-zoom-in rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-28 2xl:w-32"
        >
          <div className="relative mt-1 aspect-[1/1.414] w-full">
            <MiniSheet
              name={name}
              className="translate-x-2 translate-y-1 rotate-[5deg] opacity-80 transition-transform duration-700 ease-out-expo group-hover/resume:translate-x-5 group-hover/resume:rotate-[9deg]"
            />
            <MiniSheet
              name={name}
              className="-rotate-[3deg] transition-transform duration-700 ease-out-expo group-hover/resume:-translate-y-1.5 group-hover/resume:rotate-0"
            />
          </div>
        </button>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <TileHeader label="Résumé" folio={7} />
            <p className="font-serif text-[1.375rem] leading-[1.15] tracking-tight">Typeset, printable, one click away.</p>
            <p className="text-xs text-muted-foreground numerals">
              Updated {updated} · {pages} pages · A4 &amp; Letter
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button onClick={() => setOpen(true)}>
              <EyeIcon data-icon="inline-start" />
              Preview
            </Button>
            <Button asChild variant="outline">
              <Link href="/resume?print=1">
                <PrinterIcon data-icon="inline-start" />
                PDF
              </Link>
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button asChild variant="ghost" size="icon">
                  <a href="/resume.json" aria-label="JSON Resume">
                    <BracesIcon />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>JSON Resume</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      <PaperSheet
        open={open}
        onOpenChange={setOpen}
        size="xl"
        eyebrow={`Résumé · updated ${updated}`}
        title={
          <>
            {name}
            <span className="text-vermilion">.</span> <span className="text-muted-foreground italic">on paper</span>
          </>
        }
        description={`${pages} pages, typeset for A4 and US Letter.`}
        footer={
          <>
            <Link href="/resume" onClick={() => setOpen(false)} className="link-ink inline-flex items-center gap-1 text-sm">
              Open the full page
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
            <div className="flex items-center gap-1.5">
              <Button asChild variant="ghost" size="icon" aria-label="JSON Resume">
                <a href="/resume.json">
                  <BracesIcon />
                </a>
              </Button>
              <Button asChild>
                <Link href="/resume?print=1" onClick={() => setOpen(false)}>
                  <PrinterIcon data-icon="inline-start" />
                  Download PDF
                </Link>
              </Button>
            </div>
          </>
        }
      >
        <SheetItem className="rounded-xl bg-paper-shade p-3 sm:p-6">{preview}</SheetItem>
      </PaperSheet>
    </Tile>
  );
}
