import type { CSSProperties } from "react";
import { MailIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { BrandMark } from "@/components/site/brand-mark";
import { CopyEmailButton } from "@/components/site/islands";
import { site } from "@/lib/site";
import { writing } from "@/lib/writing";
import { cn } from "@/lib/utils";

/** The MZ mark in a pressed seal: the signature of the writing pages. */
export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-16 shrink-0 place-items-center rounded-full font-serif text-2xl italic ring-1 ring-foreground/15 transition-transform duration-700 ease-out-expo hover:-rotate-6",
        className
      )}
    >
      <span className="absolute inset-[5px] rounded-full border border-dashed border-foreground/15" />
      <BrandMark className="h-auto w-[52%]" />
      <span className="absolute right-[16%] bottom-[18%] size-1 rounded-full bg-vermilion" />
    </span>
  );
}

/*
 * The ruled sheet. Every block is a whole number of lines tall and starts on a line, so text in
 * the body size sits on the rules by construction. Bigger type (the salutation, the signature)
 * would sit higher in its line box; `onTheLine` drops its baseline to the body's.
 *
 *   --line      the ruling pitch, and the line height of every line of text
 *   --baseline  how far below the top of a line box the body text's baseline falls
 *   --ascent    how far a baseline moves per unit of font size, for this serif
 */
const SHEET = {
  "--line": "2.25rem",
  "--baseline": "1.52rem",
  "--ascent": "0.28",
} as CSSProperties;

/** Sits a line of larger (or smaller) type on the same baseline as the 1.25rem body text. */
const onTheLine: CSSProperties = { position: "relative", top: "calc(var(--ascent) * (1.25rem - 1em))" };

/** "To whoever finds this": a ruled letter that asks to be answered. */
export function Letter({ subject }: { subject?: string }) {
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject ?? "A letter about your writing")}`;
  return (
    <Reveal>
      <article
        aria-label="A letter to the reader"
        className="relative overflow-hidden rounded-2xl bg-card px-6 pt-[var(--pad)] pb-[var(--line)] shadow-paper ring-1 ring-foreground/[0.07] [--pad:var(--line)] sm:px-12 sm:[--pad:calc(var(--line)*2)] lg:px-16"
        style={{
          ...SHEET,
          // One rule per line, drawn just under where the body text's baseline falls.
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0 calc(var(--line) - 1px), color-mix(in oklch, var(--rule) 55%, transparent) calc(var(--line) - 1px) var(--line))",
          backgroundPosition: "0 calc(var(--pad) + var(--baseline) + 2px)",
        }}
      >
        {/* the ruled sheet's margin line */}
        <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-vermilion/25 sm:left-8" />
        <div className="relative flex flex-col pl-4 font-serif sm:pl-6">
          <p className="text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] leading-[var(--line)] italic" style={onTheLine}>
            {writing.letter.salutation}
          </p>
          {writing.letter.body.map((p) => (
            <p key={p} className="mt-[var(--line)] max-w-[56ch] text-[1.25rem] leading-[var(--line)] text-pretty text-foreground/90">
              {p}
            </p>
          ))}
          <p className="mt-[var(--line)] text-lg leading-[var(--line)] text-muted-foreground italic" style={onTheLine}>
            {writing.letter.signoff}
          </p>
          <div className="flex h-[calc(var(--line)*2)] items-end justify-between gap-8">
            <p className="text-[2.75rem] leading-[var(--line)] tracking-tight italic" style={onTheLine}>
              {site.name}
            </p>
            <Monogram className="-mb-3" />
          </div>
          {/* Each part takes two lines and stands on the lower rule, whether they share a row or wrap. */}
          <div className="mt-[var(--line)] flex flex-wrap gap-x-4 font-sans">
            <div className="flex h-[calc(var(--line)*2)] items-end">
              <Button asChild size="lg" className="mb-[calc(var(--line)-var(--baseline)-2px)]">
                <a href={mailto}>
                  <MailIcon data-icon="inline-start" />
                  Write back
                </a>
              </Button>
            </div>
            <div className="flex h-[calc(var(--line)*2)] items-end">
              <p className="text-sm leading-[var(--line)] text-muted-foreground [&>button]:ml-1 [&>button]:align-middle" style={onTheLine}>
                {site.email}
                <CopyEmailButton />
              </p>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
