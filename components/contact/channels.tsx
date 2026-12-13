"use client";

import { motion } from "motion/react";
import { ArrowUpRightIcon, MailIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Tile, TileHeader } from "@/components/home/tile";
import { CopyEmailButton } from "@/components/site/islands";
import { brandIcons } from "@/components/site/primitives";
import { useBooted } from "@/hooks/use-boot";
import { contact } from "@/lib/contact";
import { site, socialLinks } from "@/lib/site";

export function EmailTile() {
  return (
    <Tile aria-label="Email" className="gap-6 p-6 sm:p-7">
      <TileHeader label="Email" folio={1} aside={<span className="text-xs text-muted-foreground">Fastest way in</span>} />
      <a
        href={`mailto:${site.email}`}
        className="group/mail flex items-baseline gap-2 font-serif text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] leading-tight tracking-tight break-all"
      >
        <span className="link-ink">{site.email}</span>
        <ArrowUpRightIcon className="size-5 shrink-0 text-muted-foreground transition-all duration-300 ease-out-expo group-hover/mail:translate-x-0.5 group-hover/mail:-translate-y-0.5 group-hover/mail:text-vermilion" />
      </a>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild>
          <a href={`mailto:${site.email}?subject=${encodeURIComponent("Hello from your site")}`}>
            <MailIcon data-icon="inline-start" />
            Compose
          </a>
        </Button>
        <CopyEmailButton />
        <span className="text-xs text-muted-foreground">Replies within two working days</span>
      </div>
    </Tile>
  );
}

export function SocialTiles() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {socialLinks.map(({ key, label, href, handle }, i) => {
        const Icon = brandIcons[key];
        return (
          <Tile key={key} order={i + 1} className="p-0">
            <a href={href} target="_blank" rel="noopener noreferrer" className="group/s flex h-full min-h-32 flex-col justify-between gap-6 p-5">
              <span className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-paper-shade ring-1 ring-foreground/[0.06] transition-all duration-500 ease-out-expo group-hover/s:-rotate-6 group-hover/s:bg-vermilion group-hover/s:text-vermilion-foreground">
                  <Icon className="size-[1.15rem]" stroke={1.6} aria-hidden />
                </span>
                <ArrowUpRightIcon className="size-4 text-muted-foreground transition-all duration-300 ease-out-expo group-hover/s:translate-x-0.5 group-hover/s:-translate-y-0.5 group-hover/s:text-vermilion" />
              </span>
              <span className="flex flex-col">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="font-serif text-lg leading-tight">{handle}</span>
              </span>
            </a>
          </Tile>
        );
      })}
    </div>
  );
}

/** What happens after you hit send: three steps joined by a line that draws in. */
export function NextSteps() {
  const booted = useBooted();
  return (
    <Tile aria-label="What happens next" className="gap-6 p-6 sm:p-7">
      <TileHeader label="What happens next" folio={3} />
      <ol className="relative flex flex-col gap-6 pl-9">
        <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-rule" />
        <motion.span
          aria-hidden
          className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-vermilion"
          initial={{ scaleY: 0 }}
          whileInView={booted ? { scaleY: 1 } : undefined}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.3 }}
        />
        {contact.steps.map((step, i) => (
          <motion.li
            key={step.title}
            className="relative flex flex-col gap-0.5"
            initial={{ opacity: 0, x: -8 }}
            whileInView={booted ? { opacity: 1, x: 0 } : undefined}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.35 + i * 0.25 }}
          >
            <span className="absolute top-0 -left-9 grid size-[23px] place-items-center rounded-full bg-card font-serif text-xs text-vermilion italic ring-1 ring-rule numerals">
              {i + 1}
            </span>
            <span className="font-serif text-lg leading-tight">{step.title}</span>
            <span className="text-sm text-muted-foreground">{step.body}</span>
          </motion.li>
        ))}
      </ol>
    </Tile>
  );
}
