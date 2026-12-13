import { cn } from "@/lib/utils";

/**
 * India's tricolour as three slanted bands: saffron, white, green.
 * Size it by height (e.g. `h-[3px]`); the width follows. The white band carries a hairline
 * so it still reads on paper.
 */
export function Tricolor({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="-0.5 -0.5 123.352 5.886"
      className={cn("inline-block h-[3px] w-auto shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d="M0,0H35.176l3.176,4.886H2.646Z" fill="#f93" />
      <path
        d="M42,0H77.176l3.176,4.886H44.646Z"
        fill="#fff"
        stroke="oklch(0.55 0 0 / 0.35)"
        strokeWidth={0.6}
        vectorEffect="non-scaling-stroke"
      />
      <path d="M84,0H119.176l3.176,4.886H86.646Z" fill="#138808" />
    </svg>
  );
}
