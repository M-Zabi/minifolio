import Image from "next/image";
import { Tile } from "@/components/home/tile";
import { getArtifact, type ArtifactId } from "@/lib/artifacts";
import { cn } from "@/lib/utils";

type Quest = {
  title: string;
  full: string;
  studio: string;
  year: number;
  tag: string;
  relicId: ArtifactId;
  lesson: string;
  body: string;
  playing?: boolean;
};

/** The RPGs that taught something about the long game, each paired with an archival relic specimen. */
const QUESTS: Quest[] = [
  {
    title: "Skyrim",
    full: "The Elder Scrolls V",
    studio: "Bethesda Game Studios",
    year: 2011,
    tag: "Open world",
    relicId: "relic-vegvisir-compass",
    lesson: "Freedom needs a plan",
    body: "An open world rewards the player who decides what they are building, then levels it on purpose. So does a career.",
  },
  {
    title: "The Witcher",
    full: "Wild Hunt",
    studio: "CD Projekt Red",
    year: 2015,
    tag: "Monster hunting",
    relicId: "relic-sovereign-helm",
    lesson: "Prepare before the fight",
    body: "Read the bestiary, brew the potions, oil the blade. Most fights are won before the first swing, and most launches before the first deploy.",
  },
  {
    title: "Oblivion",
    full: "The Elder Scrolls IV",
    studio: "Bethesda Game Studios",
    year: 2006,
    tag: "Classic",
    relicId: "relic-yantra-compass",
    lesson: "Learn the systems",
    body: "Understand how the mechanics really work and the whole world opens up. The same is true of a codebase, a cloud bill or a team.",
  },
  {
    title: "The Blood of Dawnwalker",
    full: "Narrative sandbox",
    studio: "Rebel Wolves",
    year: 2026,
    tag: "Now playing",
    relicId: "relic-horizon-astrolabe",
    lesson: "Time is the resource",
    body: "Every night spent on one quest is a night not spent on another. Choose the moves that matter, then make each one count.",
    playing: true,
  },
];

const MUTED = "text-[oklch(0.92_0_0/0.62)]";
const HUD = "text-[0.625rem] font-medium tracking-[0.18em] uppercase";

export function SideQuests() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {QUESTS.map((q, i) => {
        const relic = getArtifact(q.relicId);
        return (
          <li key={q.title} className="flex">
            <Tile
              order={i}
              className="w-full gap-6 overflow-hidden bg-ink-surface p-6 text-ink-surface-foreground ring-0 dark:ring-1 dark:ring-white/[0.06]"
            >
              {/* faint scanlines, as on the player card */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
                style={{
                  backgroundImage: "repeating-linear-gradient(to bottom, oklch(1 0 0 / 0.025) 0 1px, transparent 1px 3px)",
                }}
              />
              <div className="flex items-center justify-between gap-3">
                <span className={cn(HUD, MUTED, "numerals")}>Save {String(i + 1).padStart(2, "0")}</span>
                <span
                  className={cn(
                    HUD,
                    "inline-flex items-center gap-1.5 rounded-full px-2 py-1 ring-1",
                    q.playing ? "text-vermilion ring-vermilion/40" : cn(MUTED, "ring-white/12")
                  )}
                >
                  {q.playing && (
                    <span aria-hidden className="relative flex size-1.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-vermilion opacity-70 motion-reduce:hidden" />
                      <span className="relative size-1.5 rounded-full bg-vermilion" />
                    </span>
                  )}
                  {q.tag}
                </span>
              </div>

              <div className="relative overflow-hidden rounded-xl bg-[#050506] ring-1 ring-white/[0.08]">
                <div className="relative aspect-[4/4.2] w-full">
                  <Image
                    src={relic.src}
                    alt={relic.alt}
                    fill
                    quality={90}
                    sizes="(min-width: 1280px) 18rem, (min-width: 640px) 45vw, 90vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover/tile:scale-[1.05]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_95%_at_50%_45%,transparent_52%,oklch(0.06_0_0/0.7)_100%)]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-black/50 px-3 py-2">
                  <span className={cn(HUD, "text-[oklch(0.84_0.08_70)]")}>{relic.plate}</span>
                  <span className={cn("truncate font-serif text-xs italic", MUTED)}>{relic.title}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-serif text-[1.625rem] leading-tight text-balance">{q.title}</h3>
                <p className={cn("text-xs", MUTED)}>
                  {q.full} · {q.studio} · <span className="numerals">{q.year}</span>
                </p>
              </div>

              <div className="mt-auto flex flex-col gap-2 border-t border-white/10 pt-5">
                <p className={cn(HUD, "text-vermilion")}>Lesson · {q.lesson}</p>
                <p className="text-sm leading-relaxed text-pretty text-[oklch(0.92_0_0/0.82)]">{q.body}</p>
              </div>
            </Tile>
          </li>
        );
      })}
    </ol>
  );
}
