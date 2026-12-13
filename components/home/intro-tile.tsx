"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRightIcon, FileTextIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { StatusDot } from "@/components/site/primitives";
import { EmberEye } from "@/components/home/ember-eye";
import { Tile } from "@/components/home/tile";
import { useNow } from "@/hooks/use-client";
import { site } from "@/lib/site";

const hourFormat = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: site.location.timeZone });

function greetingFor(date: Date | null) {
  if (!date) return "Hello";
  const hour = Number(hourFormat.format(date));
  if (hour < 5) return "Up late";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** The wall of hieroglyphs, used as a mask so its colour follows the theme. Fetched on first hover. */
const WALL: CSSProperties = {
  maskImage: "url(/hieroglyphs.svg)",
  WebkitMaskImage: "url(/hieroglyphs.svg)",
  maskSize: "300px auto",
  WebkitMaskSize: "300px auto",
  maskRepeat: "repeat",
  WebkitMaskRepeat: "repeat",
};

export function IntroTile({ years, company }: { years: number; company?: string }) {
  const [wall, setWall] = useState(false);
  const now = useNow(60_000);
  const greeting = greetingFor(now);

  return (
    <Tile area="intro" order={0} aria-label="Introduction" className="p-5 sm:p-6">
      {/* hieroglyphs carved into the tile, surfacing very faintly on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-1000 ease-out-expo [mask-image:radial-gradient(130%_95%_at_75%_65%,black,transparent_80%)] group-hover/tile:opacity-100"
      >
        {wall && <div className="absolute inset-0 bg-[oklch(0.5_0.09_70/0.17)] dark:bg-[oklch(0.75_0.15_50/0.11)]" style={WALL} />}
      </div>
      <div className="flex h-full flex-col justify-between gap-10" onPointerEnter={() => setWall(true)}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow flex items-center gap-2">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={greeting}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                >
                  {greeting}
                </motion.span>
              </AnimatePresence>
              <span aria-hidden>—</span>
              <span>from {site.location.city}</span>
            </p>
            <span aria-hidden className="font-serif text-xs text-muted-foreground/80 italic numerals">01</span>
          </div>
          <SplitText
            as="h1"
            text={`I’m ${site.name}, a software engineer shipping *the whole stack* for the AI era.`}
            delay={0.15}
            stagger={0.04}
            className="max-w-[17ch] font-serif text-[clamp(2.25rem,1.2rem+3.1vw,4.25rem)] leading-[1.02] font-normal tracking-[-0.025em] xl:text-[clamp(2.75rem,0.9rem+2.45vw,3.75rem)]"
          />
          <Reveal immediate delay={0.7} className="max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            Mobile apps, CRM platforms, APIs, AWS infrastructure, DevOps and CI: I build and run software end to
            end, with AI woven into how I work.{company && <> Currently a senior software engineer at {company.replace(/\.$/, "")}.</>}
          </Reveal>
          <Reveal immediate delay={0.85} className="flex flex-wrap items-center gap-2 pt-2">
            <Button asChild size="lg">
              <Link href="/resume">
                <FileTextIcon data-icon="inline-start" />
                Read the résumé
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/works" className="group/cta">
                Selected work
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-0.5"
                />
              </Link>
            </Button>
          </Reveal>
        </div>

        <Reveal immediate delay={1} className="flex flex-col gap-6">
          <div className="flex items-end justify-between gap-6">
            <figure className="hidden max-w-[40ch] xl:block">
              <blockquote className="relative pl-7 font-serif text-[1.375rem] leading-snug italic">
                <span aria-hidden className="absolute -top-2 left-0 font-serif text-[2.75rem] leading-none text-vermilion not-italic">
                  “
                </span>
                Make it work, make it right, make it fast. In that order.
              </blockquote>
              <figcaption className="mt-2 pl-7 text-xs text-muted-foreground">My working rule since the first commit</figcaption>
            </figure>
            <EmberEye className="-mb-2 ml-auto size-28 shrink-0 sm:size-32 xl:-mr-2 xl:size-40" />
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-5 text-sm">
            <div className="flex items-center gap-2">
              <StatusDot active={site.availability.open} />
              <dt className="sr-only">Availability</dt>
              <dd>{site.availability.label}</dd>
            </div>
            <div className="flex gap-1.5 text-muted-foreground">
              <dt>Experience</dt>
              <dd className="text-foreground numerals">{years}+ yrs</dd>
            </div>
            <div className="flex gap-1.5 text-muted-foreground">
              <dt>Zone</dt>
              <dd className="text-foreground">{site.location.timeZoneLabel}</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </Tile>
  );
}
