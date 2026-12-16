import Image from "next/image";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

/**
 * A project's real logo, when it has one. Always set beside the project's name, so it carries no alt text.
 * The hairline follows the logo's own outline, which keeps dark marks readable on dark paper and white tiles on light.
 */
export function WorkLogo({ work, className }: { work: Pick<WorkItem, "logo">; className?: string }) {
  if (!work.logo) return null;
  return (
    <Image
      src={work.logo}
      alt=""
      width={96}
      height={96}
      unoptimized
      loading="eager"
      draggable={false}
      className={cn("shrink-0 drop-shadow-[0_0_0.5px_oklch(0.5_0_0/0.6)] select-none dark:drop-shadow-[0_0_0.5px_oklch(1_0_0/0.55)]", className)}
    />
  );
}

/** The project's name, led by its logo when it has one. The logo scales with the type around it. */
export function WorkName({ work }: { work: Pick<WorkItem, "logo" | "title"> }) {
  if (!work.logo) return work.title;
  return (
    <span className="inline-flex items-baseline gap-[0.32em]">
      <WorkLogo work={work} className="size-[0.84em] self-center" />
      {work.title}
    </span>
  );
}
