"use client";

import { useId, useState } from "react";
import { PlusIcon } from "lucide-react";
import { pad } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

/**
 * The decisions behind a project: four titles to skim, one opened at a time. The text of the others stays in the page
 * for search engines, and all of them print.
 */
export function Decisions({ items }: { items: WorkItem["decisions"] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <ol className="border-b border-rule">
      {items.map((d, i) => {
        const here = open === i;
        return (
          <li key={d.title} className="border-t border-rule">
            <h3>
              <button
                type="button"
                id={`${id}-${i}-head`}
                aria-expanded={here}
                aria-controls={`${id}-${i}-body`}
                onClick={() => setOpen(here ? null : i)}
                className="group/decision grid w-full cursor-pointer grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline gap-x-2 rounded-md py-5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:grid-cols-[4.5rem_minmax(0,1fr)_auto] md:py-7"
              >
                <span className={cn("font-serif text-sm italic transition-colors duration-300 numerals", here ? "text-vermilion" : "text-muted-foreground group-hover/decision:text-vermilion")}>{pad(i + 1)}</span>
                <span
                  className={cn(
                    "font-serif text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-tight tracking-[-0.015em] text-balance transition-[color,transform] duration-500 ease-out-expo",
                    here ? "text-foreground" : "text-foreground/65 group-hover/decision:translate-x-1 group-hover/decision:text-foreground"
                  )}
                >
                  {d.title}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 place-items-center self-center rounded-full text-muted-foreground ring-1 ring-rule transition-[transform,color,background-color] duration-500 ease-out-expo group-hover/decision:bg-muted group-hover/decision:text-foreground print:hidden",
                    here && "rotate-45 bg-muted text-foreground"
                  )}
                >
                  <PlusIcon className="size-4" />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-${i}-body`}
              role="region"
              aria-labelledby={`${id}-${i}-head`}
              inert={!here}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-600 ease-out-expo motion-reduce:transition-none print:grid-rows-[1fr] print:opacity-100",
                here ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-[62ch] pb-7 pl-[2.75rem] text-lead text-pretty text-muted-foreground md:pb-9 md:pl-[5rem]">{d.body}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
