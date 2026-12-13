import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { SectionIndex } from "@/components/site/primitives";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  index?: number;
  eyebrow: string;
  /** Wrap words in *asterisks* for the italic proof-mark emphasis. */
  title: string;
  lead?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  size?: "display" | "headline";
  className?: string;
};

export function PageHeader({
  index,
  eyebrow,
  title,
  lead,
  actions,
  aside,
  size = "display",
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16", className)}>
      <div className="flex flex-col gap-6">
        <Reveal immediate y={8} className="flex items-center gap-3">
          {index !== undefined && <SectionIndex n={index} />}
          <span className="eyebrow">{eyebrow}</span>
          <span aria-hidden className="hairline max-w-24" />
        </Reveal>
        <SplitText
          text={title}
          delay={0.1}
          className={cn(
            "max-w-[18ch] font-serif font-normal",
            size === "display" ? "text-display" : "text-headline"
          )}
        />
        {lead && (
          <Reveal immediate delay={0.45} className="max-w-[58ch] text-lead text-muted-foreground">
            {lead}
          </Reveal>
        )}
        {actions && (
          <Reveal immediate delay={0.6} className="flex flex-wrap items-center gap-2">
            {actions}
          </Reveal>
        )}
      </div>
      {aside && (
        <Reveal immediate delay={0.5} className="lg:pb-2">
          {aside}
        </Reveal>
      )}
    </header>
  );
}
