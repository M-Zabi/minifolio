import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactLink } from "@/components/contact/contact-sheet";
import { SplitText } from "@/components/motion/split-text";
import { Tile } from "@/components/home/tile";
import { StatusDot } from "@/components/site/primitives";
import { site } from "@/lib/site";

type InkCtaProps = {
  title: string;
  body: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  watermark?: string;
};

/** The ink call-to-action that closes inner pages; the same voice as the home contact tile. */
export function InkCta({ title, body, primary, secondary, watermark = "Hello." }: InkCtaProps) {
  return (
    <Tile
      aria-label="Get in touch"
      className="mt-24 overflow-hidden bg-ink-surface p-7 text-ink-surface-foreground ring-0 sm:p-10 md:mt-32 lg:p-14"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-4 -bottom-[0.3em] font-serif text-[clamp(7rem,4rem+11vw,15rem)] leading-none tracking-[-0.04em] text-[oklch(1_0_0/0.045)] italic select-none"
      >
        {watermark}
      </span>
      <div className="relative flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
        <div className="flex max-w-2xl flex-col gap-5">
          <p className="eyebrow flex items-center gap-2 text-[oklch(0.92_0_0/0.7)]">
            <StatusDot active={site.availability.open} />
            {site.availability.label}
          </p>
          <SplitText
            as="h2"
            immediate={false}
            text={title}
            className="max-w-[18ch] font-serif text-[clamp(2.25rem,1.4rem+3vw,4rem)] leading-[1.02] font-normal tracking-[-0.022em]"
          />
          <p className="max-w-[52ch] text-[oklch(0.92_0_0/0.7)]">{body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="lg" className="bg-vermilion text-vermilion-foreground hover:bg-vermilion/90">
            {primary.href === "/contact" ? (
              <ContactLink className="group/cta">
                {primary.label}
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-0.5"
                />
              </ContactLink>
            ) : (
              <Link href={primary.href} className="group/cta">
                {primary.label}
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-out-expo group-hover/cta:translate-x-0.5"
                />
              </Link>
            )}
          </Button>
          {secondary && (
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="text-inherit hover:bg-[oklch(1_0_0/0.1)] hover:text-inherit"
            >
              <Link href={secondary.href}>{secondary.label}</Link>
            </Button>
          )}
        </div>
      </div>
    </Tile>
  );
}
