"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "./reveal";

type RevealImageProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Image quality passed to next/image (must be listed in next.config.ts images.qualities). */
  quality?: number;
  /** Curtain-reveal when scrolled into view. */
  curtain?: boolean;
  delay?: number;
};

/**
 * Image with an honest loading state: a shimmering placeholder until the bytes arrive,
 * then the photo settles in from a slight zoom. Optionally revealed like a rising curtain.
 */
export function RevealImage({
  src,
  alt,
  sizes,
  className,
  imgClassName,
  priority = false,
  quality = 85,
  curtain = true,
  delay = 0,
}: RevealImageProps) {
  const [loaded, setLoaded] = useState(false);
  const booted = useBooted();

  return (
    <motion.div
      className={cn("relative overflow-hidden bg-muted", className)}
      initial={curtain ? { clipPath: "inset(100% 0% 0% 0%)" } : false}
      whileInView={curtain && booted ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay }}
      aria-busy={!loaded}
    >
      <span
        aria-hidden
        className={cn(
          "skeleton absolute inset-0 transition-opacity duration-700",
          loaded ? "opacity-0" : "opacity-100"
        )}
      />
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={priority}
        quality={quality}
        onLoad={() => setLoaded(true)}
        className={cn(
          "object-cover transition-[opacity,scale] duration-[1.2s] ease-out-expo",
          loaded ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
          imgClassName
        )}
      />
    </motion.div>
  );
}
