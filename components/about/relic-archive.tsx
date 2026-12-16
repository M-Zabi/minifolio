"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { aboutArchivePlates, type ArtifactCategory } from "@/lib/artifacts";
import { cn } from "@/lib/utils";

type Filter = "all" | ArtifactCategory;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All plates" },
  { id: "cavern", label: "Caverns" },
  { id: "citadel", label: "Citadels" },
  { id: "monolith", label: "Monoliths" },
  { id: "relic", label: "Relics" },
];

/**
 * Interactive archival folio viewer: one large museum plate paired with category filters
 * and a tactile specimen strip so visitors can inspect the lost-civilization archive inline.
 */
export function RelicArchive() {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = filter === "all" ? aboutArchivePlates : aboutArchivePlates.filter((p) => p.category === filter);
  const [selectedId, setSelectedId] = useState<string>(aboutArchivePlates[0].id);

  const activeIndex = Math.max(
    0,
    visible.findIndex((p) => p.id === selectedId)
  );
  const current = visible[activeIndex] ?? visible[0] ?? aboutArchivePlates[0];

  const handleFilter = (next: Filter) => {
    setFilter(next);
    const nextList = next === "all" ? aboutArchivePlates : aboutArchivePlates.filter((p) => p.category === next);
    if (!nextList.some((p) => p.id === selectedId) && nextList[0]) {
      setSelectedId(nextList[0].id);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter archive plates" className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => handleFilter(f.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-vermilion",
                  on
                    ? "bg-ink-surface text-ink-surface-foreground dark:bg-foreground dark:text-background"
                    : "bg-card text-muted-foreground ring-1 ring-foreground/[0.08] hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground numerals">
          Showing <span className="text-foreground">{visible.length}</span> archival plates
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-ink-surface text-ink-surface-foreground shadow-lift ring-1 ring-foreground/[0.08] dark:ring-white/[0.07]">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060607] sm:aspect-[16/9]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                className="absolute inset-0"
              >
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  quality={85}
                  sizes="(min-width: 1024px) 52rem, 100vw"
                  className={cn(current.orientation === "portrait" ? "object-contain p-3 sm:p-6" : "object-cover")}
                />
              </motion.div>
            </AnimatePresence>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_95%_at_50%_50%,transparent_58%,oklch(0.06_0_0/0.45)_100%)]"
            />
            <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-black/55 px-2.5 py-1 text-[0.625rem] font-medium tracking-[0.18em] text-[oklch(0.94_0_0)] uppercase ring-1 ring-white/12 backdrop-blur-xs">
              {current.plate}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-6 border-t border-white/10 p-6 sm:p-7 lg:border-t-0 lg:border-l">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.625rem] font-medium tracking-[0.18em] text-vermilion uppercase">
                  Field specimen
                </span>
                <span className="font-mono text-[0.6875rem] text-[oklch(0.92_0_0/0.5)] numerals">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
                </span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                  className="flex flex-col gap-3"
                >
                  <h3 className="font-serif text-[1.75rem] leading-tight text-balance">{current.title}</h3>
                  <p className="text-sm leading-relaxed text-pretty text-[oklch(0.92_0_0/0.78)]">{current.note}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <dl className="flex flex-col gap-3 border-t border-white/10 pt-5 text-xs">
              <div className="flex flex-col gap-1">
                <dt className="text-[0.625rem] tracking-[0.16em] text-[oklch(0.92_0_0/0.48)] uppercase">Composition</dt>
                <dd className="text-[oklch(0.92_0_0/0.86)]">{current.provenance}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[0.625rem] tracking-[0.16em] text-[oklch(0.92_0_0/0.48)] uppercase">Classification</dt>
                <dd className="font-serif text-sm italic text-[oklch(0.92_0_0/0.82)] capitalize">{current.category} plate</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" aria-label="Archive specimen plates">
        {visible.map((item) => {
          const active = item.id === current.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-pressed={active}
                className={cn(
                  "group/plate relative flex w-full flex-col gap-2 overflow-hidden rounded-xl bg-card p-2 text-left transition-all duration-300 ease-out-expo outline-none focus-visible:ring-2 focus-visible:ring-vermilion",
                  active
                    ? "shadow-paper ring-1 ring-vermilion/70"
                    : "ring-1 ring-foreground/[0.07] hover:ring-foreground/20"
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#060607]">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(min-width: 1024px) 12rem, 33vw"
                    className={cn(
                      "transition-transform duration-700 ease-out-expo group-hover/plate:scale-105",
                      item.orientation === "portrait" ? "object-contain p-1" : "object-cover"
                    )}
                  />
                </div>
                <div className="flex flex-col gap-0.5 px-0.5">
                  <span
                    className={cn(
                      "text-[0.625rem] font-medium tracking-[0.14em] uppercase",
                      active ? "text-vermilion" : "text-muted-foreground"
                    )}
                  >
                    {item.plate}
                  </span>
                  <span className="truncate font-serif text-sm leading-snug">{item.title}</span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
