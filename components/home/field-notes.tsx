"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Maximize2Icon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useLightbox, type LightboxItem } from "@/components/site/lightbox";
import { SectionHeading } from "@/components/site/primitives";
import { getArtifact, type ArtifactItem } from "@/lib/artifacts";

/** Balanced 3-column masonry (3 portrait 864x1152 + 3 landscape 1344x756) from the generated archive. */
const PLATES: ArtifactItem[] = [
  getArtifact("city-library-ruins"),
  getArtifact("city-fjord-temple"),
  getArtifact("cavern-whispering-monolith"),
  getArtifact("cavern-celestial-orrery"),
  getArtifact("city-crimson-viaduct"),
  getArtifact("relic-chronicle-seal"),
];

const ITEMS: LightboxItem[] = PLATES.map((plate) => ({
  src: plate.src,
  alt: plate.alt,
  width: plate.width,
  height: plate.height,
  title: plate.title,
  caption: plate.note,
  meta: [
    { label: "Plate", value: plate.plate },
    { label: "Composition", value: plate.provenance },
  ],
}));

export function FieldNotes() {
  const { trigger, lightbox } = useLightbox(ITEMS);
  return (
    <section aria-labelledby="field-notes" className="mt-24 flex flex-col gap-10 md:mt-32">
      <SectionHeading
        id="field-notes"
        title="Field notes"
        description="Plates from an unmapped archive: ruined citadels, subterranean sanctuaries and recovered instruments."
      />
      <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {PLATES.map((plate, i) => (
          <motion.figure
            key={plate.id}
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: (i % 3) * 0.08 }}
            className="group/photo relative mb-3 break-inside-avoid overflow-hidden rounded-2xl bg-ink-surface ring-1 ring-foreground/[0.06] sm:mb-4"
          >
            <button
              type="button"
              {...trigger(i)}
              aria-label={`Inspect ${plate.plate}: ${plate.title}`}
              className="absolute inset-0 z-10 cursor-zoom-in rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-3 right-3 z-10 grid size-8 scale-90 place-items-center rounded-full bg-[oklch(0.14_0_0/0.45)] text-[oklch(0.97_0_0)] opacity-0 ring-1 ring-white/15 backdrop-blur-md transition-[opacity,transform] duration-500 ease-out-expo group-hover/photo:scale-100 group-hover/photo:opacity-100"
            >
              <Maximize2Icon className="size-3.5" />
            </span>
            <Image
              src={plate.src}
              alt={plate.alt}
              width={plate.width}
              height={plate.height}
              quality={90}
              sizes="(min-width: 1024px) 24rem, 50vw"
              className="h-auto w-full scale-[1.01] object-cover transition-transform duration-[1.4s] ease-out-expo group-hover/photo:scale-[1.045]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-[linear-gradient(to_top,oklch(0.1_0_0/0.78),transparent)] p-4 pt-12 text-[oklch(0.96_0_0)] opacity-0 transition-opacity duration-500 group-hover/photo:opacity-100 max-md:opacity-100">
              <span className="font-serif text-base italic">{plate.title}</span>
              <span className="text-[0.6875rem] tracking-[0.08em] uppercase opacity-80 numerals max-sm:hidden">{plate.plate}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
      {lightbox}
    </section>
  );
}
