"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon, SearchIcon, XIcon } from "lucide-react";
import { EASE_OUT_EXPO, fadeUp } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";
import { toRoman } from "@/lib/format";
import { cn } from "@/lib/utils";

export type EssayRow = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readingMinutes: number;
  number: number;
  series?: string;
  part?: number;
  cover?: string;
  coverAlt?: string;
  plate?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Every essay, newest first; searchable, with each excerpt unfolding on hover or focus. */
export function EssayList({ essays }: { essays: EssayRow[] }) {
  const booted = useBooted();
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query).trim().toLowerCase();
  const results = useMemo(
    () => (q ? essays.filter((e) => `${e.title} ${e.excerpt} ${e.series ?? ""}`.toLowerCase().includes(q)) : essays),
    [essays, q]
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="relative flex h-11 w-full max-w-sm items-center rounded-full bg-card shadow-paper ring-1 ring-foreground/[0.07] transition-shadow focus-within:ring-2 focus-within:ring-ring/50">
          <SearchIcon aria-hidden className="pointer-events-none absolute left-4 size-4 text-muted-foreground" />
          <span className="sr-only">Search essays</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the essays"
            className="size-full rounded-full bg-transparent pr-10 pl-10 text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </label>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="text-foreground numerals">{results.length}</span> {results.length === 1 ? "essay" : "essays"}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {results.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className="flex flex-col items-start gap-3 border-y border-rule py-12"
            role="status"
          >
            <p className="font-serif text-3xl">
              Nothing on “{query.trim()}” <span className="italic">yet.</span>
            </p>
            <button type="button" onClick={() => setQuery("")} className="link-ink text-sm">
              Show every essay
            </button>
          </motion.div>
        ) : (
          <motion.ol
            key="list"
            initial="hidden"
            animate={booted ? "show" : undefined}
            exit={{ opacity: 0 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
            className="border-b border-rule"
          >
            {results.map((e) => (
              <motion.li key={e.slug} variants={fadeUp}>
                <Link
                  href={`/blog/${e.slug}`}
                  className="group/essay relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 border-t border-rule py-7 outline-none sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-x-6 md:py-9"
                >
                  <span
                    aria-hidden
                    className="absolute top-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-vermilion transition-transform duration-700 ease-out-expo group-hover/essay:scale-x-100 group-focus-visible/essay:scale-x-100"
                  />
                  <span aria-hidden className="pt-1.5 font-serif text-xl text-muted-foreground italic numerals transition-colors duration-300 group-hover/essay:text-vermilion">
                    {pad(e.number)}
                  </span>

                  <span className="flex min-w-0 flex-col gap-3">
                    <span className="flex items-baseline gap-4">
                      <span className="font-serif text-[clamp(1.625rem,1.2rem+1.6vw,2.75rem)] leading-[1.08] tracking-[-0.015em] text-balance transition-transform duration-700 ease-out-expo group-hover/essay:translate-x-1">
                        {e.title}
                      </span>
                      <span aria-hidden className="hidden flex-1 translate-y-[-0.3em] border-b border-dotted border-rule md:block" />
                      <span className="hidden shrink-0 text-sm text-muted-foreground numerals md:block">{e.date}</span>
                    </span>
                    <span className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-700 ease-out-expo md:grid-rows-[0fr] md:group-hover/essay:grid-rows-[1fr] md:group-focus-visible/essay:grid-rows-[1fr]">
                      <span className="overflow-hidden">
                        <span className={cn("grid gap-4 pt-2", e.cover && "sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:items-center")}>
                          {e.cover && (
                            <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg bg-ink-surface ring-1 ring-foreground/[0.08]">
                              <Image
                                src={e.cover}
                                alt={e.coverAlt ?? e.title}
                                fill
                                sizes="11rem"
                                className="object-cover transition-transform duration-700 ease-out-expo group-hover/essay:scale-105"
                              />
                            </span>
                          )}
                          <span className="flex max-w-[60ch] flex-col gap-3">
                            <span className="text-pretty text-muted-foreground">{e.excerpt}</span>
                            <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
                              Read the essay
                              <ArrowRightIcon className="size-3.5 text-vermilion transition-transform duration-500 ease-out-expo group-hover/essay:translate-x-0.5" />
                            </span>
                          </span>
                        </span>
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground numerals">
                      <span className="md:hidden">{e.date}</span>
                      <span>{e.readingMinutes} min read</span>
                      {e.plate && <span className="hidden text-muted-foreground/80 italic sm:inline">· {e.plate}</span>}
                      {e.series && (
                        <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-paper-shade px-2.5 py-0.5 ring-1 ring-foreground/[0.06]")}>
                          <span aria-hidden className="size-1 rounded-full bg-vermilion" />
                          {e.series}
                          {e.part ? ` · Part ${toRoman(e.part)}` : ""}
                        </span>
                      )}
                    </span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}
