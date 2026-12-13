import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandX,
  type TablerIcon,
} from "@tabler/icons-react";
import { BrandMark } from "@/components/site/brand-mark";
import type { SocialKey } from "@/lib/site";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { DrawnRule } from "@/components/motion/drawn-rule";
import { SplitText } from "@/components/motion/split-text";

export const brandIcons: Record<SocialKey, TablerIcon> = {
  github: IconBrandGithub,
  linkedin: IconBrandLinkedin,
  x: IconBrandX,
  instagram: IconBrandInstagram,
};

const containerSize = {
  wide: "max-w-[88rem]",
  default: "max-w-5xl",
  prose: "max-w-3xl",
} as const;

export function Container({
  size = "wide",
  className,
  ...props
}: ComponentProps<"div"> & { size?: keyof typeof containerSize }) {
  return <div className={cn("mx-auto w-full px-5 md:px-8 lg:px-10", containerSize[size], className)} {...props} />;
}

/** "Zabi." — the full stop is the brand's single red mark. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name}, home`}
      className={cn("group/wordmark inline-flex items-center text-[1.375rem] leading-none", className)}
    >
      <BrandMark className="h-[0.9em] transition-transform duration-500 ease-out-expo group-hover/wordmark:-translate-y-px group-hover/wordmark:scale-[1.04]" />
    </Link>
  );
}

/** Live availability indicator: a soft pulsing vermilion dot. */
export function StatusDot({ className, active = true }: { className?: string; active?: boolean }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)} aria-hidden>
      {active && <span className="absolute inset-0 animate-ping-soft rounded-full bg-vermilion" />}
      <span className={cn("relative size-2 rounded-full", active ? "bg-vermilion" : "bg-muted-foreground")} />
    </span>
  );
}

/** "§ 01" style section index used across pages. */
export function SectionIndex({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("font-serif text-sm text-vermilion italic numerals", className)}>
      §&thinsp;{String(n).padStart(2, "0")}
    </span>
  );
}

type SectionHeadingProps = {
  index?: number;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  id?: string;
  className?: string;
};

export function SectionHeading({ index, title, description, action, id, className }: SectionHeadingProps) {
  return (
    <div className={cn("relative flex flex-col gap-4 pt-5 md:flex-row md:items-end md:justify-between", className)}>
      <DrawnRule className="absolute inset-x-0 top-0" />
      <div className="flex flex-col gap-2">
        {index !== undefined && <SectionIndex n={index} />}
        <SplitText as="h2" id={id} text={title} immediate={false} underline={false} className="font-serif text-title font-medium" />
        {description && <p className="max-w-[56ch] text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
