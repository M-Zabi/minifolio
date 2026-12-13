"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRightIcon } from "lucide-react";
import { fadeUp, RevealGroup } from "@/components/motion/reveal";

export type Entry = {
  href: string;
  title: string;
  excerpt: string;
  date: string;
  meta: string;
};

/** Editorial index of articles: date column, serif title, excerpt, quiet meta. */
export function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <RevealGroup className="border-b border-rule" stagger={0.06}>
      <ol>
        {entries.map((entry) => (
          <motion.li key={entry.href} variants={fadeUp}>
            <Link
              href={entry.href}
              className="group/entry grid gap-3 border-t border-rule py-8 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:gap-8"
            >
              <span className="pt-1.5 text-sm text-muted-foreground numerals">{entry.date}</span>
              <span className="flex flex-col gap-2">
                <span className="font-serif text-[1.75rem] leading-[1.12] tracking-tight transition-colors duration-300 group-hover/entry:text-vermilion">
                  {entry.title}
                </span>
                <span className="max-w-[60ch] text-muted-foreground">{entry.excerpt}</span>
              </span>
              <span className="flex items-center gap-2 pt-1.5 text-sm text-muted-foreground md:items-start">
                {entry.meta}
                <ArrowUpRightIcon className="size-4 transition-all duration-300 ease-out-expo group-hover/entry:translate-x-0.5 group-hover/entry:-translate-y-0.5 group-hover/entry:text-vermilion" />
              </span>
            </Link>
          </motion.li>
        ))}
      </ol>
    </RevealGroup>
  );
}
