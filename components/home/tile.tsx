"use client";

import Link from "next/link";
import { useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUpRightIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { GlyphWall, type Script } from "@/components/home/glyph-wall";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";

const MotionCard = motion.create(Card);

type TileProps = {
  /** Grid area name inside the home bento; omit elsewhere. */
  area?: string;
  /** Entrance order; drives the stagger delay. */
  order?: number;
  className?: string;
  children: ReactNode;
  /** Disable the pointer-follow light and lift (e.g. photo or canvas tiles). */
  plain?: boolean;
  /** An old script that surfaces faintly behind the content on hover. */
  glyphs?: Script;
  /**
   * Makes the whole tile clickable, apart from the controls inside it. A convenience for pointers:
   * the tile must also hold a real link or button that does the same.
   */
  onOpen?: (e: MouseEvent<HTMLDivElement>) => void;
  "aria-label"?: string;
};

function isOnTile(e: MouseEvent<HTMLDivElement>) {
  const target = e.target as Element;
  // Not from a portal, not on a control, and not the end of selecting text.
  return e.currentTarget.contains(target) && !target.closest("a, button, input, [role=tab]") && !window.getSelection()?.toString();
}

function trackPointer(e: PointerEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export function Tile({ area, order = 0, className, children, plain = false, glyphs, onOpen, ...aria }: TileProps) {
  const booted = useBooted();
  const [hovered, setHovered] = useState(false);
  return (
    <MotionCard
      role={aria["aria-label"] ? "region" : undefined}
      {...aria}
      style={area ? { gridArea: area } : undefined}
      onPointerEnter={glyphs ? () => setHovered(true) : undefined}
      onPointerMove={plain ? undefined : trackPointer}
      initial={{ opacity: 0, y: 28 }}
      whileInView={booted ? { opacity: 1, y: 0 } : undefined}
      onClick={onOpen ? (e) => isOnTile(e) && onOpen(e) : undefined}
      whileHover={plain ? undefined : { y: -3 }}
      whileTap={onOpen ? { scale: 0.99 } : undefined}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.95, ease: EASE_OUT_EXPO, delay: 0.05 + order * 0.055 }}
      className={cn(
        "group/tile relative isolate gap-0 rounded-2xl py-0 shadow-paper ring-foreground/[0.07] transition-shadow duration-500 hover:shadow-lift",
        // Paper edge: a hairline highlight along the top of every sheet.
        "before:pointer-events-none before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/70 before:to-transparent dark:before:via-white/10",
        onOpen && "cursor-pointer",
        className
      )}
    >
      {!plain && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/tile:opacity-100"
          style={{
            background:
              "radial-gradient(440px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklch, var(--vermilion) 7%, transparent), transparent 65%)",
          }}
        />
      )}
      {glyphs && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-1000 ease-out-expo group-hover/tile:opacity-100"
        >
          {hovered && <GlyphWall script={glyphs} />}
        </span>
      )}
      {children}
    </MotionCard>
  );
}

export function TileLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("eyebrow", className)}>{children}</p>;
}

type TileHeaderProps = {
  label: ReactNode;
  /** Folio number shown on the right when there is no action. */
  folio?: number;
  href?: string;
  hrefLabel?: string;
  aside?: ReactNode;
  className?: string;
};

/** Consistent tile header: eyebrow label left, and an action, aside or folio number right. */
export function TileHeader({ label, folio, href, hrefLabel, aside, className }: TileHeaderProps) {
  return (
    <div className={cn("flex min-h-7 items-center justify-between gap-3", className)}>
      <TileLabel>{label}</TileLabel>
      {aside ??
        (href ? (
          <Link
            href={href}
            aria-label={hrefLabel}
            className="-mr-1.5 grid size-7 place-items-center rounded-full text-muted-foreground transition-all duration-300 ease-out-expo hover:bg-muted hover:text-vermilion group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5"
          >
            <ArrowUpRightIcon className="size-4" />
          </Link>
        ) : folio !== undefined ? (
          <span aria-hidden className="font-serif text-xs text-muted-foreground/80 italic numerals">
            {String(folio).padStart(2, "0")}
          </span>
        ) : null)}
    </div>
  );
}
