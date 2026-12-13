import type { ReactNode } from "react";

/** Sets numbers and metrics ("3.8 s", "60+", "~3,000", "18") in full ink so outcomes scan first. */
export function emphasizeMetrics(text: string): ReactNode[] {
  const pattern = /(~?\d[\d,.]*(?:\s?(?:s|ms|%|k|x)\b)?\+?)/g;
  return text.split(pattern).map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-medium text-foreground numerals">
        {part}
      </strong>
    ) : (
      part
    )
  );
}
