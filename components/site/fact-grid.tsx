import type { ReactNode } from "react";
import { CountUp } from "@/components/motion/count-up";
import { Tile, TileHeader } from "@/components/home/tile";
import { cn } from "@/lib/utils";

export type Fact = {
  label: string;
  /** Numbers count up; strings render as set. */
  value: number | string;
  pad?: number;
  suffix?: string;
  caption?: ReactNode;
  /** Render as the single ink tile in the grid. */
  ink?: boolean;
};

/** A 2×2 cluster of small bento tiles carrying real facts; used beside page headers. */
export function FactGrid({ facts, className }: { facts: Fact[]; className?: string }) {
  return (
    <div className={cn("grid w-full grid-cols-2 gap-3 lg:w-[26rem]", className)}>
      {facts.map((fact, i) => (
        <Tile
          key={fact.label}
          order={i + 2}
          className={cn("min-h-36 justify-between gap-4 p-4 sm:p-5", fact.ink && "bg-ink-surface text-ink-surface-foreground ring-0")}
        >
          <TileHeader
            label={<span className={fact.ink ? "text-[oklch(0.92_0_0/0.65)]" : undefined}>{fact.label}</span>}
            folio={i + 1}
          />
          <div className="flex flex-col gap-1.5">
            <p className="font-serif text-[2.25rem] leading-none tracking-tight numerals">
              {typeof fact.value === "number" ? <CountUp value={fact.value} pad={fact.pad} delay={0.4 + i * 0.1} /> : fact.value}
              {fact.suffix && <span className="text-vermilion">{fact.suffix}</span>}
            </p>
            {fact.caption && (
              <p className={cn("text-xs leading-snug", fact.ink ? "text-[oklch(0.92_0_0/0.65)]" : "text-muted-foreground")}>
                {fact.caption}
              </p>
            )}
          </div>
        </Tile>
      ))}
    </div>
  );
}
