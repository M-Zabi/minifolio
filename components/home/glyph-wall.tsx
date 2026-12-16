import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Scripts carved into the home cards, surfacing faintly on hover. Most cards have their own:
 * Kannada beside Bengaluru's clock, ones and zeros from many numeral systems behind the career
 * (each row is a byte), Phoenician, where the letter A comes from, behind the "Aa". Letters are
 * outlines from the open-licensed Noto fonts; the Mesoamerican motifs and the starship alphabet
 * are original drawings. Credits are in each file.
 */
const WALLS = {
  egyptian: { file: "/hieroglyphs.svg", size: 300 },
  kannada: { file: "/glyphs/kannada.svg", size: 340 },
  devanagari: { file: "/glyphs/devanagari.svg", size: 340 },
  aztec: { file: "/glyphs/aztec.svg", size: 360 },
  binary: { file: "/glyphs/binary.svg", size: 320 },
  cuneiform: { file: "/glyphs/cuneiform.svg", size: 340 },
  arabic: { file: "/glyphs/arabic.svg", size: 400 },
  phoenician: { file: "/glyphs/phoenician.svg", size: 340 },
  starship: { file: "/glyphs/starship.svg", size: 340 },
} as const;

export type Script = keyof typeof WALLS;

/** Used as a mask, so the colour follows the theme. Render it on first hover: that's when the file loads. */
export function GlyphWall({ script, tone = "paper", className }: { script: Script; tone?: "paper" | "ink"; className?: string }) {
  const { file, size } = WALLS[script];
  const mask: CSSProperties = {
    maskImage: `url(${file})`,
    WebkitMaskImage: `url(${file})`,
    maskSize: `${size}px auto`,
    WebkitMaskSize: `${size}px auto`,
    maskRepeat: "repeat",
    WebkitMaskRepeat: "repeat",
  };
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] [mask-image:radial-gradient(130%_95%_at_75%_65%,black,transparent_80%)]", className)}
    >
      <span className={cn("absolute inset-0", tone === "ink" ? "bg-[oklch(0.8_0.12_60/0.13)]" : "bg-[oklch(0.5_0.09_70/0.17)] dark:bg-[oklch(0.75_0.15_50/0.11)]")} style={mask} />
    </span>
  );
}
