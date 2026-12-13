import { cn } from "@/lib/utils";

/**
 * Oversized numerals printed slightly out of register: an ink layer over a
 * vermilion plate that drifts, like a misaligned press run.
 */
export function Misprint({ text, className }: { text: string; className?: string }) {
  return (
    <p
      aria-hidden
      className={cn(
        "relative font-serif leading-[0.8] tracking-[-0.05em] select-none numerals",
        "text-[clamp(7rem,4rem+14vw,17rem)]",
        className
      )}
    >
      <span className="absolute inset-0 animate-misprint text-vermilion/80 mix-blend-multiply dark:mix-blend-screen">
        {text}
      </span>
      <span className="relative text-foreground/90 mix-blend-multiply dark:mix-blend-normal">{text}</span>
    </p>
  );
}
