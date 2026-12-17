"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import Image from "next/image";
import { Maximize2Icon } from "lucide-react";
import { useLightbox, type LightboxItem } from "@/components/site/lightbox";

type ProseLightboxApi = {
  indexBySrc: Map<string, number>;
  trigger: ReturnType<typeof useLightbox>["trigger"];
};

const ProseLightboxContext = createContext<ProseLightboxApi | null>(null);

/** Provides one shared zoomable lightbox for all inline figures inside a markdown essay. */
export function ProseLightboxProvider({ items, children }: { items: LightboxItem[]; children: ReactNode }) {
  const { trigger, lightbox } = useLightbox(items);
  const value = useMemo<ProseLightboxApi>(
    () => ({
      indexBySrc: new Map(items.map((item, i) => [item.src, i])),
      trigger,
    }),
    [items, trigger]
  );

  return (
    <ProseLightboxContext.Provider value={value}>
      {children}
      {lightbox}
    </ProseLightboxContext.Provider>
  );
}

/** Splits an optional markdown title like "Fig. 01 · Caption" into label + caption. */
function splitTitle(title?: string): { label?: string; caption?: string } {
  if (!title) return {};
  const idx = title.indexOf(" · ");
  if (idx === -1) return { caption: title };
  return { label: title.slice(0, idx), caption: title.slice(idx + 3) };
}

export function ProseFigure({
  src,
  alt,
  title,
  width,
  height,
}: {
  src: string;
  alt: string;
  title?: string;
  width: number;
  height: number;
}) {
  const ctx = useContext(ProseLightboxContext);
  const index = ctx?.indexBySrc.get(src);
  const { label, caption } = splitTitle(title);

  return (
    <figure className="prose-figure my-10 flex flex-col gap-3">
      <div className="group/fig relative overflow-hidden rounded-2xl bg-[#f8f5ee] shadow-paper ring-1 ring-foreground/[0.09] dark:ring-white/[0.1]">
        {ctx && index !== undefined && (
          <>
            <button
              type="button"
              {...ctx.trigger(index)}
              aria-label={`Inspect diagram: ${caption ?? alt}`}
              className="absolute inset-0 z-10 cursor-zoom-in rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[oklch(0.14_0_0/0.72)] px-2.5 py-1 text-[0.6875rem] font-medium text-[oklch(0.97_0_0)] opacity-0 ring-1 ring-white/15 backdrop-blur-md transition-[opacity,transform] duration-400 ease-out-expo group-hover/fig:opacity-100 max-md:opacity-90"
            >
              <Maximize2Icon className="size-3" />
              <span className="hidden sm:inline">Inspect</span>
            </span>
          </>
        )}
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          quality={85}
          sizes="(min-width: 1024px) 46rem, 100vw"
          className="h-auto w-full transition-transform duration-700 ease-out-expo group-hover/fig:scale-[1.012]"
        />
      </div>
      {(label || caption) && (
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-1 text-xs text-muted-foreground">
          {label && <span className="eyebrow text-vermilion">{label}</span>}
          {caption && <span className="font-serif text-sm leading-snug italic text-muted-foreground">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
