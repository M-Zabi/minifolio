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

/** "Label: what was done", with the label in bold and any figures in full ink. Plain text otherwise. */
export function highlight(text: string): ReactNode {
  const match = text.match(/^([^:]{2,44}):\s+([\s\S]+)$/);
  if (!match || match[1].split(/\s+/).length > 5) return emphasizeMetrics(text);
  return (
    <>
      <strong className="font-medium text-foreground">{match[1]}:</strong> {emphasizeMetrics(match[2])}
    </>
  );
}
