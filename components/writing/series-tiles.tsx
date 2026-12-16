import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Tile, TileHeader } from "@/components/home/tile";
import { formatDate, toRoman } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/types/content";

type SeriesPost = Pick<BlogPost, "slug" | "title" | "excerpt" | "date" | "readingMinutes" | "part" | "cover" | "coverAlt" | "plate">;

/** A series as a row of tiles, read left to right; the current essay can be marked. */
export function SeriesTiles({ posts, current }: { posts: SeriesPost[]; current?: string }) {
  return (
    <ol className="grid gap-3 md:grid-cols-3">
      {posts.map((p, i) => {
        const here = p.slug === current;
        return (
          <li key={p.slug} className="flex">
            <Tile order={i} className={cn("w-full gap-5 p-5 sm:p-6", here && "bg-paper-shade shadow-none")}>
              <TileHeader label={`Part ${toRoman(p.part ?? i + 1)}`} folio={i + 1} />
              {p.cover && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-ink-surface ring-1 ring-foreground/[0.08]">
                  <Image
                    src={p.cover}
                    alt={p.coverAlt ?? p.title}
                    fill
                    quality={85}
                    sizes="(min-width: 768px) 24rem, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover/tile:scale-[1.045]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,oklch(0.1_0_0/0.68),transparent_48%)]"
                  />
                  {p.plate && (
                    <span className="pointer-events-none absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2 text-[0.625rem] font-medium tracking-[0.16em] text-[oklch(0.95_0_0/0.9)] uppercase">
                      <span className="truncate">{p.plate}</span>
                    </span>
                  )}
                </div>
              )}
              <div aria-hidden className="flex items-center gap-1.5">
                {posts.map((_, j) => (
                  <span
                    key={j}
                    className={cn(
                      "h-1 rounded-full transition-[width,background-color] duration-700 ease-out-expo",
                      j === i ? "w-7 bg-vermilion" : j < i ? "w-3 bg-foreground/30" : "w-1.5 bg-rule",
                      j === i && "group-hover/tile:w-10"
                    )}
                  />
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="font-serif text-[1.75rem] leading-[1.1] text-balance">
                  {here ? (
                    p.title
                  ) : (
                    <Link
                      href={`/blog/${p.slug}`}
                      className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                    >
                      {p.title}
                    </Link>
                  )}
                </h3>
                <p className="text-pretty text-muted-foreground">{p.excerpt}</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-4 border-t border-rule pt-4 text-sm">
                <span className="text-muted-foreground numerals">
                  {formatDate(p.date)} · {p.readingMinutes} min
                </span>
                {here ? (
                  <span className="text-xs text-muted-foreground">You are here</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    Read
                    <ArrowRightIcon
                      aria-hidden
                      className="size-3.5 text-vermilion transition-transform duration-500 ease-out-expo group-hover/tile:translate-x-0.5"
                    />
                  </span>
                )}
              </div>
            </Tile>
          </li>
        );
      })}
    </ol>
  );
}
