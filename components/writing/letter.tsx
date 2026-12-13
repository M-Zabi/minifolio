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

/** "Dear reader": a ruled letter that asks to be answered. */
export function Letter({ subject }: { subject?: string }) {
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject ?? "A letter about your writing")}`;
  return (
    <Reveal>
      <article
        aria-label="A letter to the reader"
        className="relative overflow-hidden rounded-2xl bg-card px-6 py-10 shadow-paper ring-1 ring-foreground/[0.07] sm:px-12 sm:py-14 lg:px-16"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0 2.15rem, color-mix(in oklch, var(--rule) 45%, transparent) 2.15rem calc(2.15rem + 1px))",
          backgroundPosition: "0 3.4rem",
        }}
      >
        {/* the ruled sheet's margin line */}
        <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-vermilion/25 sm:left-8" />
        <div className="relative flex flex-col gap-6 pl-4 sm:pl-6">
          <p className="font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] leading-tight italic">{writing.letter.salutation}</p>
          {writing.letter.body.map((p) => (
            <p key={p} className="max-w-[56ch] font-serif text-[1.25rem] leading-[2.15rem] text-foreground/90">
              {p}
            </p>
          ))}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-8">
            <div className="flex flex-col gap-1">
              <p className="font-serif text-lg text-muted-foreground italic">{writing.letter.signoff}</p>
              <p className="font-serif text-[2.75rem] leading-none tracking-tight italic">{site.name}</p>
            </div>
            <Monogram />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
            <Button asChild size="lg">
              <a href={mailto}>
                <MailIcon data-icon="inline-start" />
                Write back
              </a>
            </Button>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              {site.email}
              <CopyEmailButton />
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
