"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowLeftIcon, ListTreeIcon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { useScrollSpy } from "@/hooks/use-client";
import { cn } from "@/lib/utils";

type Section = { id: string; title: string };
type OtherChapter = { slug: string; title: string; number: number };

/**
 * A pill that surfaces once you are reading (on small screens; large ones have the outline
 * beside the text), opening a left-hand sheet of the essay's sections and the other essays.
 */
export function ChapterContents({
  number,
  sections,
  chapters,
}: {
  number: number;
  sections: Section[];
  chapters: OtherChapter[];
}) {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const { scrollY } = useScroll();
  const ids = useMemo(() => sections.map((s) => s.id), [sections]);
  const active = useScrollSpy(ids);

  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 520;
    if (next !== visible) setVisible(next);
  });

  const jump = (id: string) => {
    setOpen(false);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 380);
  };

  const current = sections.findIndex((s) => s.id === active);

  return (
    <>
      <AnimatePresence>
        {visible && !open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="fixed bottom-5 left-5 z-40 inline-flex lg:hidden items-center gap-2.5 rounded-full bg-card/90 py-2 pr-4 pl-3 text-sm shadow-lift ring-1 ring-foreground/[0.08] backdrop-blur-md transition-colors outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50 print:hidden"
          >
            <ListTreeIcon className="size-4 text-vermilion" aria-hidden />
            <span>Contents</span>
            {current >= 0 && (
              <span className="text-xs text-muted-foreground numerals">
                {current + 1}/{sections.length}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      <PaperSheet
        open={open}
        onOpenChange={setOpen}
        side="left"
        size="sm"
        eyebrow={`Essay ${String(number).padStart(2, "0")}`}
        title="In this essay"
        footer={
          <Link href="/blog" onClick={() => setOpen(false)} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeftIcon className="size-3.5" aria-hidden />
            All writing
          </Link>
        }
      >
        <div className="flex flex-col gap-10">
          <SheetItem>
            <ol className="flex flex-col">
              {sections.map((s, i) => {
                const here = s.id === active;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => jump(s.id)}
                      aria-current={here ? "location" : undefined}
                      className="group/sec relative flex w-full items-baseline gap-4 border-b border-rule py-3.5 text-left outline-none focus-visible:bg-muted"
                    >
                      <span className={cn("w-6 font-serif text-sm italic numerals", here ? "text-vermilion" : "text-muted-foreground")}>{String(i + 1).padStart(2, "0")}</span>
                      <span
                        className={cn(
                          "font-serif text-xl leading-snug transition-colors",
                          here ? "text-foreground" : "text-foreground/75 group-hover/sec:text-foreground"
                        )}
                      >
                        {s.title}
                      </span>
                      {here && <span aria-hidden className="ml-auto size-1.5 shrink-0 self-center rounded-full bg-vermilion" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </SheetItem>

          {chapters.length > 0 && (
            <SheetItem>
              <p className="eyebrow mb-3">More essays</p>
              <ul className="flex flex-col gap-3">
                {chapters.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/blog/${c.slug}`} onClick={() => setOpen(false)} className="group/oc flex items-baseline gap-3">
                      <span className="w-8 font-serif text-sm text-muted-foreground italic numerals">{String(c.number).padStart(2, "0")}</span>
                      <span className="font-serif text-lg leading-snug transition-colors group-hover/oc:text-vermilion">{c.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </SheetItem>
          )}
        </div>
      </PaperSheet>
    </>
  );
}
