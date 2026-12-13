import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: ReactNode;
  /** Seconds per loop. */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  className?: string;
  trackClassName?: string;
};

/**
 * CSS-driven infinite marquee (compositor-only transform). The duplicate copy is
 * inert so links are focusable and announced once. Stops under reduced motion.
 */
export function Marquee({
  children,
  duration = 40,
  reverse = false,
  pauseOnHover = true,
  className,
  trackClassName,
}: MarqueeProps) {
  const copy = cn("flex shrink-0 items-center gap-2.5 pr-2.5", trackClassName);
  return (
    <div className={cn("group/marquee mask-fade-x flex overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max animate-marquee motion-reduce:animate-none",
          reverse && "[animation-direction:reverse]",
          pauseOnHover && "group-hover/marquee:[animation-play-state:paused]"
        )}
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        <div className={copy}>{children}</div>
        <div className={copy} aria-hidden inert>
          {children}
        </div>
      </div>
    </div>
  );
}
