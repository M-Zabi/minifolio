"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDownUpIcon, SearchIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { Tile, TileHeader } from "@/components/home/tile";
import { useLightbox, type LightboxItem } from "@/components/site/lightbox";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------
 * Parallax mosaic
 * ------------------------------------------------------------------------- */

const MOSAIC = [
  [
    { src: "/designer/specimen.webp", h: "h-64 md:h-80" },
    { src: "/designer/components.webp", h: "h-44 md:h-56" },
  ],
  [
    { src: "/designer/dashboard.webp", h: "h-48 md:h-60" },
    { src: "/designer/editorial.webp", h: "h-64 md:h-80" },
  ],
  [
    { src: "/designer/motion.webp", h: "h-56 md:h-72" },
    { src: "/designer/spot.webp", h: "h-48 md:h-56" },
  ],
];

export function ParallaxMosaic() {
  const ref = useRef<HTMLDivElement>(null);
  const booted = useBooted();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y0 = useTransform(scrollYProgress, [0, 1], [40, -80]);
  const y1 = useTransform(scrollYProgress, [0, 1], [-20, 60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [60, -40]);
  const ys = [y0, y1, y2];

  return (
    <div ref={ref} aria-hidden className="grid grid-cols-3 gap-3 overflow-hidden py-10 md:gap-5">
      {MOSAIC.map((column, c) => (
        <motion.div key={c} style={{ y: ys[c] }} className={cn("flex flex-col gap-3 md:gap-5", c === 1 && "pt-12")}>
          {column.map((img, i) => (
            <motion.div
              key={img.src}
              className={cn("relative overflow-hidden rounded-2xl shadow-paper ring-1 ring-foreground/[0.06]", img.h)}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={booted ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.25 + (c * 2 + i) * 0.07 }}
            >
              <RevealImage
                src={img.src}
                alt=""
                curtain={false}
                priority={c === 0 && i === 0}
                quality={75}
                sizes="(min-width: 768px) 24rem, 33vw"
                className="absolute inset-0"
              />
            </motion.div>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Practice tiles: each discipline demonstrates itself
 * ------------------------------------------------------------------------- */

const LAYOUTS = [
  ["col-span-6 h-3", "col-span-4 h-12", "col-span-2 h-12", "col-span-3 h-6", "col-span-3 h-6"],
  ["col-span-2 row-span-3 h-full", "col-span-4 h-3", "col-span-4 h-10", "col-span-2 h-8", "col-span-2 h-8"],
  ["col-span-3 h-10", "col-span-3 h-10", "col-span-6 h-3", "col-span-2 h-8", "col-span-4 h-8"],
];

function WireframeDemo() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setStep((s) => (s + 1) % LAYOUTS.length), 2600);
    return () => window.clearInterval(id);
  }, []);
  const layout = LAYOUTS[step] ?? LAYOUTS[0];
  return (
    <div aria-hidden className="rounded-xl bg-paper-shade p-3 ring-1 ring-foreground/[0.06]">
      <div className="mb-2 flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 rounded-full bg-foreground/20" />
        ))}
      </div>
      <div className="grid h-24 grid-cols-6 content-start gap-1.5">
        {layout.map((cls, i) => (
          <motion.span
            key={i}
            layout
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className={cn("rounded-[4px]", i === 0 ? "bg-vermilion/80" : "bg-foreground/[0.12]", cls)}
          />
        ))}
      </div>
    </div>
  );
}

function TypeDemo() {
  return (
    <div aria-hidden className="flex items-end justify-between rounded-xl bg-paper-shade p-4 ring-1 ring-foreground/[0.06]">
      <span className="animate-weight font-serif text-[4.5rem] leading-[0.8] tracking-tight">Aa</span>
      <div className="flex flex-col items-end gap-1.5">
        {[1, 0.8, 0.64, 0.5, 0.4].map((w, i) => (
          <span key={i} className="h-1.5 rounded-full bg-foreground/[0.14]" style={{ width: `${w * 4.5}rem` }} />
        ))}
        <span className="mt-1 font-mono text-[0.625rem] text-muted-foreground">wght 300 ↔ 800</span>
      </div>
    </div>
  );
}

function MotionDemo() {
  return (
    <div aria-hidden className="flex items-center gap-4 rounded-xl bg-paper-shade p-4 ring-1 ring-foreground/[0.06]">
      <div className="relative h-24 w-40 shrink-0">
        <svg viewBox="0 0 160 96" className="absolute inset-0 size-full overflow-visible">
          <path d="M0 96 L160 96 M0 0 L0 96" className="stroke-foreground/15" strokeWidth="1" fill="none" />
          <path d="M0 96 C25.6 0, 48 0, 160 0" className="stroke-vermilion" strokeWidth="1.5" fill="none" />
        </svg>
        <span
          className="absolute top-0 left-0 size-2.5 -translate-1/2 animate-ease-dot rounded-full bg-foreground shadow-[0_0_0_3px_var(--paper-shade)]"
          style={{ offsetPath: "path('M0 96 C25.6 0, 48 0, 160 0')", offsetRotate: "0deg" }}
        />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[0.625rem] text-muted-foreground">cubic-bezier</span>
        <span className="font-mono text-xs">.16, 1, .3, 1</span>
        <span className="font-mono text-[0.625rem] text-muted-foreground">ease-out-expo</span>
      </div>
    </div>
  );
}

const PRACTICE = [
  {
    title: "Interface & systems",
    body: "Product flows, component libraries and the tokens underneath them. Designed in Figma, finished in code.",
    Demo: WireframeDemo,
  },
  {
    title: "Brand & typography",
    body: "Identity, type pairing and editorial layout. Choosing fonts is my favourite kind of procrastination.",
    Demo: TypeDemo,
  },
  {
    title: "Motion & craft",
    body: "Micro-interactions and transitions that explain state changes, then get out of the way.",
    Demo: MotionDemo,
  },
];

export function PracticeTiles() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {PRACTICE.map(({ title, body, Demo }, i) => (
        <Tile key={title} order={i} className="gap-6 p-5 md:p-6">
          <TileHeader label={`Practice ${String(i + 1).padStart(2, "0")}`} folio={i + 1} />
          <Demo />
          <div className="flex flex-col gap-2">
            <h3 className="font-serif text-2xl leading-tight">{title}</h3>
            <p className="max-w-[40ch] text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        </Tile>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Gallery with shared-element lightbox
 * ------------------------------------------------------------------------- */

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "ui", label: "Interface" },
  { id: "type", label: "Typography" },
  { id: "illustration", label: "Illustration" },
] as const;

type Category = (typeof CATEGORIES)[number]["id"];

type Item = {
  id: string;
  title: string;
  category: Exclude<Category, "all">;
  year: number;
  feature?: boolean;
  blurb: string;
  alt: string;
};

const ITEMS: Item[] = [
  {
    id: "dashboard",
    title: "Operations dashboard",
    category: "ui",
    year: 2026,
    feature: true,
    blurb: "A dense, calm control room for a logistics CRM: tables that scan, alerts that rank, keyboard-first.",
    alt: "Matte-obsidian tablet resting on warm stone paper beside a brass pen, displaying a Swiss-grid logistics operations control room UI with proportional gauges and a vermilion alert pill",
  },
  {
    id: "brand",
    title: "Brand system",
    category: "type",
    year: 2025,
    blurb: "Identity, type pairing and a token set that ships to web, mobile and print from one source.",
    alt: "Overhead flat-lay of embossed monogram letterpress stationery, fanned warm-cream to obsidian and vermilion colour swatches, a black cloth pocket notebook, and a brushed steel ruler",
  },
  {
    id: "icons",
    title: "Line icon set",
    category: "illustration",
    year: 2024,
    blurb: "Sixty icons on a 24 px grid with optical corrections for small sizes.",
    alt: "Macro view of a cream engineering graph-paper drafting sheet showing six geometric UI line icons constructed inside 24-unit keyline circles with vermilion alignment ticks beside a technical pen and brass dividers",
  },
  {
    id: "landing",
    title: "Product landing page",
    category: "ui",
    year: 2025,
    blurb: "Narrative scroll for a developer tool, with motion that explains the product instead of decorating it.",
    alt: "Matte-black laptop angled on pale limestone in window light, displaying a calm warm-paper developer-tool editorial homepage with serif display typography, structural line art, and a vermilion CTA pill",
  },
  {
    id: "specimen",
    title: "Type specimen",
    category: "type",
    year: 2023,
    blurb: "A printable specimen exploring a variable serif across weights and optical sizes.",
    alt: "Open fine-press variable-serif type specimen booklet on warm cotton paper featuring a sculptural black serif Aa with vermilion metric guides alongside weight stripes and numerals",
  },
  {
    id: "spot",
    title: "Spot illustrations",
    category: "illustration",
    year: 2023,
    blurb: "Empty states and onboarding scenes in a single-line style.",
    alt: "Archival flat-lay on textured cream rag paper showing four single-line obsidian-ink spot illustrations of a compass, hourglass, paper boat, and coffee cup each accented with a single vermilion dot",
  },
  {
    id: "components",
    title: "Component library",
    category: "ui",
    year: 2024,
    blurb: "Sixty-plus accessible components with documented states, built in Figma and React in lockstep.",
    alt: "Modular UI design-system specimen board on warm alabaster paper displaying tabs, toggles with one vermilion active state, inputs, checkboxes, elevation steps, and spacing scales on an 8pt grid",
  },
  {
    id: "motion",
    title: "Motion studies",
    category: "ui",
    year: 2026,
    blurb: "Easing, choreography and reduced-motion fallbacks for a mobile banking app.",
    alt: "Dark-ink charcoal studio study plotting a luminous vermilion cubic-bezier ease-out curve across warm-ivory hairlines with stepped translucent card silhouettes and brass timing ticks",
  },
  {
    id: "editorial",
    title: "Editorial layouts",
    category: "type",
    year: 2024,
    blurb: "Grids and rhythm for a long-form publication, from print to responsive web.",
    alt: "Open printed monograph book spread on warm sandstone illustrating a 12-column baseline grid, drop-cap serif layout, hand-drawn vermilion underline, and Van de Graaf page proportion canon",
  },
];

type Sort = "newest" | "oldest" | "az";
const SORTS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "az", label: "A to Z" },
];

const imageFor = (id: string) => `/designer/${id}.webp`;
const labelFor = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export function DesignGallery() {
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const q = useDeferredValue(query).trim().toLowerCase();

  const items = useMemo(() => {
    const list = ITEMS.filter(
      (item) => (category === "all" || item.category === category) && (!q || item.title.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) =>
      sort === "az" ? a.title.localeCompare(b.title) : sort === "oldest" ? a.year - b.year : b.year - a.year
    );
  }, [category, q, sort]);

  const photos = useMemo<LightboxItem[]>(
    () =>
      items.map((item) => ({
        src: imageFor(item.id),
        alt: item.alt,
        width: 1280,
        height: 960,
        title: item.title,
        caption: item.blurb,
        meta: [
          { label: "Discipline", value: labelFor(item.category) },
          { label: "Year", value: String(item.year) },
        ],
      })),
    [items]
  );
  const { trigger, lightbox } = useLightbox(photos);

  return (
    <>
      <Tabs value={category} onValueChange={(v) => setCategory(v as Category)} className="gap-8">
        <div className="flex flex-col gap-4 border-b border-rule pb-4 md:flex-row md:items-center md:justify-between">
          <TabsList variant="line" className="h-auto flex-wrap justify-start">
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c.id} value={c.id} className="px-3 text-sm">
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="flex items-center gap-2">
            <div className="relative w-full md:w-60">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search work"
                aria-label="Search design work"
                className="pr-8 pl-8"
              />
              {query && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  <XIcon />
                </Button>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" aria-label="Sort">
                  <ArrowDownUpIcon data-icon="inline-start" />
                  <span className="hidden sm:inline">{SORTS.find((s) => s.id === sort)?.label}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as Sort)}>
                  {SORTS.map((s) => (
                    <DropdownMenuRadioItem key={s.id} value={s.id}>
                      {s.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <TabsContent value={category} forceMount>
          <p className="sr-only" role="status">
            {items.length === 0 ? "No projects match" : `Showing ${items.map((item) => item.title).join(", ")}`}
          </p>
          {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-rule p-10"
            >
              <p className="font-serif text-2xl">No projects match “{query.trim()}”.</p>
              <p className="text-muted-foreground">Try another word, or look across every category.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                Reset filters
              </Button>
            </motion.div>
          ) : (
            <motion.ul layout className="grid auto-rows-[15rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map((item, i) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    className={cn(
                      "relative",
                      item.feature && category === "all" && !q && "sm:col-span-2 sm:row-span-2"
                    )}
                  >
                    <button
                      type="button"
                      {...trigger(i)}
                      aria-label={`Open ${item.title}`}
                      className="group/item relative block size-full overflow-hidden rounded-2xl text-left shadow-paper outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
                    >
                      <div className="absolute inset-0 overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/[0.06]">
                        <RevealImage
                          src={imageFor(item.id)}
                          alt={item.alt}
                          curtain={false}
                          quality={85}
                          sizes={
                            item.feature && category === "all" && !q
                              ? "(min-width: 1024px) 48rem, 100vw"
                              : "(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
                          }
                          className="absolute inset-0"
                          imgClassName="group-hover/item:scale-[1.05] duration-[1.2s]"
                        />
                      </div>
                      <span className="absolute inset-0 bg-[linear-gradient(to_top,oklch(0.11_0_0/0.82)_0%,oklch(0.11_0_0/0.35)_36%,transparent_64%)]" />
                      <span className="absolute top-4 right-4 translate-y-1 rounded-full bg-[oklch(1_0_0/0.16)] px-3 py-1 text-xs text-[oklch(0.97_0_0)] opacity-0 backdrop-blur-md transition-all duration-500 ease-out-expo group-hover/item:translate-y-0 group-hover/item:opacity-100">
                        View
                      </span>
                      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-[oklch(0.96_0_0)]">
                        <span className="flex flex-col gap-0.5">
                          <span className="text-xs opacity-75">{labelFor(item.category)}</span>
                          <span className="font-serif text-xl leading-tight">{item.title}</span>
                        </span>
                        <span className="text-xs opacity-75 numerals">{item.year}</span>
                      </span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </TabsContent>
      </Tabs>

      {lightbox}
    </>
  );
}
