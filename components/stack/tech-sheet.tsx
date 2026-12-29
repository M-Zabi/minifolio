"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { foundations, stackItems } from "@/lib/stack";
import { techEntry, type TechEntry } from "@/lib/tech";
import { cn } from "@/lib/utils";

const OpenTech = createContext<(id: string) => void>(() => {});

type BuiltWith = Record<string, { name: string; href: string }[]>;

/** Owns the one tech sheet on a page; any TechChip inside can open it. `builtWith` comes from lib/works. */
export function TechSheetProvider({ children, builtWith }: { children: ReactNode; builtWith?: BuiltWith }) {
  const [id, setId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const openTech = useCallback((next: string) => {
    setId(next);
    setOpen(true);
  }, []);

  const entry = useMemo(() => (id ? techEntry(id, builtWith ? (builtWith[id] ?? []) : undefined) : undefined), [id, builtWith]);
  const index = entry ? stackItems.findIndex((i) => i.id === entry.id) : -1;
  const move = (dir: 1 | -1) => setId(stackItems[(index + dir + stackItems.length) % stackItems.length].id);
  const onDeveloper = usePathname() === "/developer";

  return (
    <OpenTech.Provider value={openTech}>
      {children}
      <PaperSheet
        open={open && !!entry}
        onOpenChange={setOpen}
        size="md"
        eyebrow={
          entry && (
            <>
              {entry.group.label} · <span className="numerals">{String(index + 1).padStart(2, "0")}</span> of{" "}
              <span className="numerals">{stackItems.length}</span>
            </>
          )
        }
        title={entry?.label ?? ""}
        description={entry?.note?.role}
        footer={
          entry && (
            <>
              <div className="flex gap-1.5">
                <Button variant="outline" size="icon" onClick={() => move(-1)} aria-label="Previous tool">
                  <ArrowLeftIcon />
                </Button>
                <Button variant="outline" size="icon" onClick={() => move(1)} aria-label="Next tool">
                  <ArrowRightIcon />
                </Button>
              </div>
              {!onDeveloper && (
                <Button asChild variant="ghost">
                  <Link href="/developer#stack" onClick={() => setOpen(false)}>
                    The full toolbelt
                    <ArrowRightIcon data-icon="inline-end" />
                  </Link>
                </Button>
              )}
            </>
          )
        }
      >
        {entry && (
          <AnimatePresence mode="wait" initial={false}>
            <TechBody key={entry.id} entry={entry} onPick={setId} />
          </AnimatePresence>
        )}
      </PaperSheet>
    </OpenTech.Provider>
  );
}

export function TechBody({ entry, onPick }: { entry: TechEntry; onPick: (id: string) => void }) {
  const { Icon, note } = entry;
  const kin = entry.group.items.filter((i) => i.id !== entry.id);

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: 20 },
        show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE_OUT_EXPO, staggerChildren: 0.06, delayChildren: 0.04 } },
      }}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, x: -20, transition: { duration: 0.22 } }}
      className="flex flex-col gap-9"
    >
      <SheetItem className="flex items-start gap-5">
        <span className="relative grid size-16 shrink-0 place-items-center rounded-2xl bg-paper-shade ring-1 ring-foreground/[0.07]">
          <Icon className="size-8" stroke={1.3} aria-hidden />
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-2xl ring-1 ring-vermilion"
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 1.35 }}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay: 0.25 }}
          />
        </span>
        <div className="flex flex-col gap-1.5 pt-1">
          <p className="eyebrow">How it helped</p>
          <p className="max-w-[52ch] font-serif text-[1.25rem] leading-[1.55] text-pretty">
            {note?.story ?? `${entry.label} is part of the ${entry.group.label.toLowerCase()} kit: ${entry.group.note.toLowerCase()}`}
          </p>
        </div>
      </SheetItem>

      {note && note.wins.length > 0 && (
        <SheetItem className="flex flex-col gap-3">
          <p className="eyebrow">What it made possible</p>
          <ul className="flex flex-col divide-y divide-rule border-y border-rule">
            {note.wins.map((w, i) => (
              <li key={w} className="flex items-baseline gap-4 py-3">
                <span className="font-serif text-sm text-vermilion italic numerals">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-pretty">{w}</span>
              </li>
            ))}
          </ul>
        </SheetItem>
      )}

      <SheetItem className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <p className="eyebrow">Where it shipped</p>
          {entry.roles.length > 0 ? (
            <ul className="flex flex-col gap-2 text-sm">
              {entry.roles.map((r) => (
                <li key={r.company} className="flex items-baseline justify-between gap-3">
                  <span>{r.company}</span>
                  <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground numerals">{r.when}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Study, side projects and internal tools.</p>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <p className="eyebrow">Built with it</p>
          {entry.projects.length > 0 ? (
            <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
              {entry.projects.map((p) => (
                <li key={p.name}>
                  {p.href ? (
                    <Link href={p.href} className="link-ink text-sm">
                      {p.name}
                    </Link>
                  ) : (
                    <span className="text-sm">{p.name}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Client work not listed here, and side projects.</p>
          )}
        </div>
      </SheetItem>

      {kin.length > 0 && (
        <SheetItem className="flex flex-col gap-3">
          <p className="eyebrow">Kept company with</p>
          <ul className="flex flex-wrap gap-1.5">
            {kin.map((k) => (
              <li key={k.id}>
                <button
                  type="button"
                  onClick={() => onPick(k.id)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-paper-shade pr-3 pl-2 text-xs ring-1 ring-foreground/[0.06] transition-colors duration-300 hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <k.Icon className="size-3.5 text-muted-foreground" stroke={1.5} aria-hidden />
                  {k.label}
                </button>
              </li>
            ))}
          </ul>
        </SheetItem>
      )}
    </motion.div>
  );
}

/** A chip for what a project is built on, when that has no sheet of its own. */
export function PlainChip({ name, className }: { name: string; className?: string }) {
  const Icon = foundations[name];
  return (
    <span className={cn("inline-flex h-9 items-center gap-2 rounded-full pr-3.5 pl-2.5 text-[0.8125rem] ring-1 ring-foreground/[0.1]", className)}>
      <Icon className="size-[1.05rem] text-muted-foreground" stroke={1.5} aria-hidden />
      {name}
    </span>
  );
}

/** A stack chip that opens the tool's sheet. */
export function TechChip({ id, className, size = "md" }: { id: string; className?: string; size?: "sm" | "md" }) {
  const openTech = useContext(OpenTech);
  const item = stackItems.find((i) => i.id === id);
  if (!item) return null;
  const { Icon, label } = item;
  return (
    <button
      type="button"
      onClick={() => openTech(id)}
      aria-haspopup="dialog"
      className={cn(
        "group/chip inline-flex items-center gap-2 rounded-full bg-paper-shade text-[0.8125rem] ring-1 ring-foreground/[0.06] transition-[background-color,box-shadow,transform] duration-300 ease-out-expo hover:-translate-y-px hover:bg-card hover:shadow-paper hover:ring-foreground/[0.12] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:translate-y-0",
        size === "md" ? "h-9 pr-3.5 pl-2.5" : "h-8 pr-3 pl-2 text-xs",
        className
      )}
    >
      <Icon
        className={cn("text-muted-foreground transition-colors duration-300 group-hover/chip:text-vermilion", size === "md" ? "size-[1.05rem]" : "size-3.5")}
        stroke={1.5}
        aria-hidden
      />
      {label}
    </button>
  );
}
