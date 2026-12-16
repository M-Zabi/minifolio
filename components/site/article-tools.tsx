"use client";

import Image from "next/image";
import { motion, useScroll, useSpring } from "motion/react";
import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProofTick } from "@/components/motion/proof-mark";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";
import { useCopy } from "@/hooks/use-client";

/** Thin vermilion reading-progress rule pinned to the top of the viewport. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-vermilion print:hidden"
      style={{ scaleX }}
    />
  );
}

export function CopyLinkButton({ label = "Copy link" }: { label?: string }) {
  const { copied, copy } = useCopy();
  return (
    <Button variant="outline" onClick={() => void copy(window.location.href.split("#")[0] ?? "")} aria-live="polite">
      {copied ? <ProofTick /> : <LinkIcon data-icon="inline-start" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

/** Cover image that is revealed like a curtain rising, then settles from a slight zoom. */
export function CurtainImage({
  src,
  alt,
  preload = false,
  plate,
  caption,
}: {
  src: string;
  alt: string;
  preload?: boolean;
  plate?: string;
  caption?: string;
}) {
  const booted = useBooted();
  return (
    <figure className="flex flex-col gap-3">
      <motion.div
        className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-ink-surface shadow-paper ring-1 ring-foreground/[0.08] md:aspect-[16/8]"
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        animate={booted ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
        transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 0.35 }}
      >
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.12 }}
          animate={booted ? { scale: 1 } : undefined}
          transition={{ duration: 1.8, ease: EASE_OUT_EXPO, delay: 0.35 }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            preload={preload}
            quality={85}
            sizes="(min-width: 1152px) 72rem, 100vw"
            className="object-cover"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_58%,oklch(0.1_0_0/0.32)_100%)]"
          />
        </motion.div>
      </motion.div>
      {(plate || caption) && (
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1 text-xs text-muted-foreground">
          {plate && <span className="eyebrow text-vermilion">{plate}</span>}
          {caption && <span className="font-serif text-sm italic text-muted-foreground">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
