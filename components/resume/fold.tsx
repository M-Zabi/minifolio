"use client";

import { useId, useState, type ReactNode } from "react";
import { PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A résumé entry that shows only its heading until it's opened. Printed, every entry is open,
 * and the details stay in the page for search engines and screen readers either way.
 */
export function Fold({ title, aside, children }: { title: ReactNode; aside?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="break-inside-avoid">
      <h3>
        <button
          type="button"
          id={`${id}-head`}
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={() => setOpen((o) => !o)}
          className="group/fold flex w-full cursor-pointer items-start justify-between gap-x-6 gap-y-1 rounded-md py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring print:cursor-auto print:py-2"
        >
          <span className="min-w-0 flex-1">{title}</span>
          <span className="flex shrink-0 items-center gap-3 pt-0.5">
            {aside}
            <span
              aria-hidden
              className={cn(
                "grid size-7 place-items-center rounded-full text-muted-foreground ring-1 ring-rule transition-[transform,color,background-color] duration-500 ease-out-expo group-hover/fold:bg-muted group-hover/fold:text-vermilion print:hidden",
                open && "rotate-45 bg-muted text-vermilion"
              )}
            >
              <PlusIcon className="size-3.5" strokeWidth={2} />
            </span>
          </span>
        </button>
      </h3>
      <div
        id={`${id}-body`}
        role="region"
        aria-labelledby={`${id}-head`}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo motion-reduce:transition-none print:grid-rows-[1fr] print:opacity-100 print:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-6 print:pb-3">{children}</div>
        </div>
      </div>
    </div>
  );
}
