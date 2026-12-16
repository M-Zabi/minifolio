"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRightIcon, ArrowUpRightIcon, TerminalIcon } from "lucide-react";
import { ContactLink, openContactSheet } from "@/components/contact/contact-sheet";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Marquee } from "@/components/motion/marquee";
import { SplitText } from "@/components/motion/split-text";
import { openCommandMenu } from "@/components/site/command-menu";
import { CopyEmailButton, LocalTime } from "@/components/site/islands";
import { brandIcons, StatusDot } from "@/components/site/primitives";
import { themeOptions } from "@/components/site/theme-toggle";
import { SheetLink, TileSheetLink, useHomeSheets } from "@/components/home/home-sheets";
import { Tile, TileHeader } from "@/components/home/tile";
import { useIsMac, useMounted } from "@/hooks/use-client";
import { useThemeTransition } from "@/hooks/use-theme-transition";
import { formatDate } from "@/lib/format";
import { site, socialLinks } from "@/lib/site";
import { stackGroups, stackItems, type StackItem } from "@/lib/stack";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/types/content";

/* ----------------------------------------------------------------------------
 * Stack
 * ------------------------------------------------------------------------- */

function StackChip({ item }: { item: StackItem }) {
  return (
    <span data-tech={item.id} className="group/chip inline-flex h-9 items-center gap-2 rounded-full bg-paper-shade pr-3.5 pl-2.5 text-[0.8125rem] whitespace-nowrap text-muted-foreground ring-1 ring-foreground/[0.06] transition-colors duration-300 hover:text-foreground">
      <item.Icon className="size-[1.05rem] transition-colors duration-300 group-hover/chip:text-vermilion" stroke={1.5} aria-hidden />
      {item.label}
    </span>
  );
}

export function StackTile() {
  const sheets = useHomeSheets();
  const third = Math.ceil(stackItems.length / 3);
  const rows = [stackItems.slice(0, third), stackItems.slice(third, third * 2), stackItems.slice(third * 2)];

  return (
    <Tile
      area="stack"
      order={8}
      glyphs="aztec"
      // Catch a tool as it scrolls by to open that one; anywhere else opens them all.
      onOpen={(e) => {
        const id = (e.target as Element).closest<HTMLElement>("[data-tech]")?.dataset.tech;
        sheets?.open(id ? { kind: "tech", id } : { kind: "stack" });
      }}
      aria-label="Tech stack"
      className="justify-between gap-5 py-5 sm:py-6"
    >
      <div className="flex flex-col gap-3 px-5 sm:px-6">
        <TileHeader label="Stack" aside={<TileSheetLink href="/developer#stack" view={{ kind: "stack" }} aria-label="Open the toolbelt" />} />
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p className="font-serif text-[1.375rem] leading-tight">
            <span className="numerals">{stackItems.length}</span> tools, used daily
          </p>
          <ul className="flex gap-3 text-xs text-muted-foreground">
            {stackGroups.map((g) => (
              <li key={g.id}>
                {g.label.split(" ")[0]} <span className="text-foreground numerals">{g.items.length}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {rows.map((row, i) => (
          <Marquee key={i} duration={44 + i * 6} reverse={i % 2 === 1}>
            {row.map((item) => (
              <StackChip key={item.id} item={item} />
            ))}
          </Marquee>
        ))}
      </div>
    </Tile>
  );
}

/* ----------------------------------------------------------------------------
 * Writing
 * ------------------------------------------------------------------------- */

export function WritingTile({ post, total }: { post: Omit<BlogPost, "content"> | null; total: number }) {
  return (
    <Tile area="writing" order={9} glyphs="arabic" aria-label="Latest writing" className="overflow-hidden p-5 sm:p-6">
      {/* Folded corner */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 size-9 rounded-bl-lg bg-[linear-gradient(225deg,var(--background)_50%,var(--paper-shade)_50%)] shadow-[-2px_2px_4px_-2px_oklch(0.3_0_0/0.18)] transition-all duration-500 ease-out-expo group-hover/tile:size-11"
      />
      {post ? (
        <SheetLink href={`/blog/${post.slug}`} view={{ kind: "essay", slug: post.slug }} className="group/post flex h-full flex-col justify-between gap-5">
          <div className="flex flex-col gap-3 pr-8">
            <p className="eyebrow flex items-center gap-2">
              Latest writing
              <span className="rounded-full bg-vermilion-soft px-1.5 py-px text-[0.625rem] tracking-[0.08em] text-vermilion">
                New
              </span>
            </p>
            <h3 className="line-clamp-2 font-serif text-[1.5rem] leading-[1.15] tracking-tight transition-colors duration-300 group-hover/post:text-vermilion">
              {post.title}
            </h3>
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-rule pt-4 text-xs text-muted-foreground">
            <span className="numerals">
              {formatDate(post.date)} · {post.readingMinutes} min read
            </span>
            <span className="inline-flex items-center gap-1 text-foreground">
              {total > 1 ? `All ${total} essays` : "Read"}
              <ArrowUpRightIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/post:translate-x-0.5 group-hover/post:-translate-y-0.5" />
            </span>
          </div>
        </SheetLink>
      ) : (
        <div className="flex h-full flex-col justify-between gap-4">
          <TileHeader label="Writing" />
          <p className="text-sm text-muted-foreground">The first essay is in the works.</p>
        </div>
      )}
    </Tile>
  );
}

/* ----------------------------------------------------------------------------
 * Contact (the one ink tile on the paper)
 * ------------------------------------------------------------------------- */

export function ContactTile() {
  return (
    <Tile
      area="contact"
      order={10}
      onOpen={openContactSheet}
      aria-label="Contact"
      className="overflow-hidden bg-ink-surface p-5 sm:p-6 text-ink-surface-foreground ring-0"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-6 -bottom-[0.32em] font-serif text-[clamp(7rem,4rem+9vw,13rem)] leading-none tracking-[-0.04em] text-[oklch(1_0_0/0.045)] italic select-none"
      >
        Hello.
      </span>
      <div className="relative flex h-full flex-col justify-between gap-10 lg:flex-row lg:items-end">
        <div className="flex flex-col gap-4">
          <p className="eyebrow flex items-center gap-2 text-[oklch(0.92_0_0/0.7)]">
            <StatusDot active={site.availability.open} />
            {site.availability.note}
          </p>
          <SplitText
            as="h2"
            immediate={false}
            text="Have something *worth building?*"
            className="max-w-[16ch] font-serif text-[clamp(2.125rem,1.4rem+2.4vw,3.5rem)] leading-[1.03] font-normal tracking-[-0.02em]"
          />
          <p className="text-sm text-[oklch(0.92_0_0/0.65)]">
            Replies within two working days · it’s <LocalTime className="text-[oklch(0.96_0_0)]" /> in{" "}
            {site.location.city}
          </p>
        </div>
        <div className="flex flex-col gap-5 lg:items-end">
          <div className="flex items-center gap-1">
            <a
              href={`mailto:${site.email}`}
              className="font-serif text-lg underline decoration-[oklch(1_0_0/0.25)] underline-offset-4 transition-colors hover:decoration-vermilion md:text-xl"
            >
              {site.email}
            </a>
            <CopyEmailButton className="text-inherit hover:bg-[oklch(1_0_0/0.1)] hover:text-inherit" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="lg" className="bg-vermilion text-vermilion-foreground hover:bg-vermilion/90">
              <ContactLink className="group/cta">
                Start a conversation
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-0.5"
                />
              </ContactLink>
            </Button>
            <ul className="flex items-center">
              {socialLinks.map(({ key, label, href }) => {
                const Icon = brandIcons[key];
                return (
                  <li key={key}>
                    <Button
                      variant="ghost"
                      size="icon-lg"
                      asChild
                      className="text-[oklch(0.92_0_0/0.75)] hover:bg-[oklch(1_0_0/0.1)] hover:text-inherit"
                    >
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                        <Icon className="size-[1.1rem]" stroke={1.6} />
                      </a>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </Tile>
  );
}

/* ----------------------------------------------------------------------------
 * Appearance
 * ------------------------------------------------------------------------- */

const SWATCHES = [
  { name: "Paper", className: "bg-[oklch(0.972_0_0)]" },
  { name: "Ink", className: "bg-[oklch(0.215_0_0)]" },
  { name: "Vermilion", className: "bg-[oklch(0.575_0.19_33)]" },
];

export function ThemeTile() {
  const mounted = useMounted();
  const isMac = useIsMac();
  const { theme, changeTheme } = useThemeTransition();
  const active = mounted ? theme : null;

  return (
    <Tile area="theme" order={11} glyphs="phoenician" aria-label="Appearance" className="p-5 sm:p-6">
      <div className="flex h-full flex-col justify-between gap-5">
        <TileHeader label="Appearance" aside={<span aria-hidden className="font-serif text-3xl leading-none italic">Aa</span>} />

        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
          {themeOptions.map(({ value, label, icon: Icon }) => {
            const selected = active === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  changeTheme(value, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
                }}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="theme-tile-indicator"
                    className="absolute inset-0 rounded-lg bg-card shadow-paper ring-1 ring-foreground/[0.06]"
                    transition={{ type: "spring", stiffness: 480, damping: 38 }}
                  />
                )}
                <Icon className="relative size-4" aria-hidden />
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>

        <ul className="flex items-center gap-3 text-[0.6875rem] text-muted-foreground" aria-label="Palette">
          {SWATCHES.map((s) => (
            <li key={s.name} className="inline-flex items-center gap-1.5">
              <span className={cn("size-3 rounded-full ring-1 ring-foreground/15", s.className)} aria-hidden />
              {s.name}
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-2 border-t border-rule pt-3 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={openCommandMenu}
            className="inline-flex items-center gap-1.5 rounded-md transition-colors hover:text-foreground"
          >
            <KbdGroup>
              <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
            to jump
          </button>
          <Link href="/intermini" className="inline-flex items-center gap-1 transition-colors hover:text-foreground">
            <TerminalIcon className="size-3.5" aria-hidden />
            Terminal
          </Link>
        </div>
      </div>
    </Tile>
  );
}
