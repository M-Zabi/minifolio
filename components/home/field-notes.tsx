"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Maximize2Icon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useLightbox, type LightboxItem } from "@/components/site/lightbox";
import { SectionHeading } from "@/components/site/primitives";

const PHOTOS = [
  { seed: "fn-light", w: 900, h: 1200, caption: "Morning light", meta: "f/2.0 · 1/500" },
  { seed: "fn-street", w: 1200, h: 900, caption: "Street, after rain", meta: "f/4.0 · 1/250" },
  { seed: "fn-stair", w: 900, h: 1150, caption: "Stairwell study", meta: "f/2.8 · 1/125" },
  { seed: "fn-market", w: 1200, h: 820, caption: "Market colours", meta: "f/5.6 · 1/320" },
  { seed: "fn-hills", w: 1200, h: 900, caption: "Western Ghats", meta: "f/8.0 · 1/640" },
  { seed: "fn-window", w: 900, h: 1200, caption: "Window, late", meta: "f/1.8 · 1/60" },
];

const src = (p: (typeof PHOTOS)[number]) => `https://picsum.photos/seed/${p.seed}/${p.w}/${p.h}`;

const ITEMS: LightboxItem[] = PHOTOS.map((p) => {
  const [aperture, shutter] = p.meta.split(" · ");
  return {
    src: src(p),
    alt: p.caption,
    width: p.w,
    height: p.h,
    title: p.caption,
    caption: "Field notes: photographs from walks between projects.",
    meta: [
      { label: "Aperture", value: aperture },
      { label: "Shutter", value: shutter },
    ],
  };
});

export function FieldNotes() {
  const { trigger, lightbox } = useLightbox(ITEMS);
  return (
    <section aria-labelledby="field-notes" className="mt-24 flex flex-col gap-10 md:mt-32">
      <SectionHeading
        id="field-notes"
        title="Field notes"
        description="Photographs from walks between projects. Mostly light, sometimes people."
      />
      <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {PHOTOS.map((photo, i) => (
          <motion.figure
            key={photo.seed}
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: (i % 3) * 0.08 }}
            className="group/photo relative mb-3 break-inside-avoid overflow-hidden rounded-2xl bg-muted sm:mb-4"
          >
            <button
              type="button"
              {...trigger(i)}
              aria-label={`View photo: ${photo.caption}`}
              className="absolute inset-0 z-10 cursor-zoom-in rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full bg-[oklch(0.14_0_0/0.45)] text-[oklch(0.97_0_0)] opacity-0 ring-1 ring-white/15 backdrop-blur-md transition-[opacity,transform] duration-500 ease-out-expo group-hover/photo:opacity-100 group-hover/photo:scale-100 scale-90"
            >
              <Maximize2Icon className="size-3.5" />
            </span>
            <Image
              src={src(photo)}
              alt={photo.caption}
              width={photo.w}
              height={photo.h}
              sizes="(min-width: 1024px) 24rem, 50vw"
              className="h-auto w-full scale-[1.01] object-cover transition-transform duration-[1.4s] ease-out-expo group-hover/photo:scale-[1.045]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-[linear-gradient(to_top,oklch(0.14_0_0/0.7),transparent)] p-4 pt-12 text-[oklch(0.96_0_0)] opacity-0 transition-opacity duration-500 group-hover/photo:opacity-100 max-md:opacity-100">
              <span className="font-serif text-base italic">{photo.caption}</span>
              <span className="text-[0.6875rem] opacity-75 numerals max-sm:hidden">{photo.meta}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
      {lightbox}
    </section>
  );
}
