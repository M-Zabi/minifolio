"use client";

import { createElement, Fragment, type ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";
import { ProofUnderline } from "./proof-mark";
import { EASE_OUT_EXPO } from "./reveal";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

type Segment = { text: string; emphasis: boolean };

/** "I build *calm, durable* interfaces" -> plain / emphasised segments. */
function parse(text: string): Segment[] {
  return text
    .split("*")
    .map((t, i) => ({ text: t, emphasis: i % 2 === 1 }))
    .filter((s) => s.text.length > 0);
}

const wordVariants: Variants = {
  hidden: { y: "110%", rotate: 1.5 },
  show: { y: "0%", rotate: 0, transition: { duration: 1, ease: EASE_OUT_EXPO } },
};

function Word({ children }: { children: ReactNode }) {
  return (
    <span className="-mr-[0.05em] -mb-[0.14em] inline-block overflow-hidden pr-[0.05em] pb-[0.14em] align-bottom">
      <motion.span className="inline-block origin-bottom-left" variants={wordVariants}>
        {children}
      </motion.span>
    </span>
  );
}

function renderWords(text: string) {
  return text.split(/(\s+)/).map((token, i) => {
    if (!token) return null;
    if (/^\s+$/.test(token)) return " ";
    return <Word key={i}>{token}</Word>;
  });
}

type SplitTextProps = {
  /** Wrap words in *asterisks* to set them in italic with a proof-mark underline. */
  text: string;
  as?: Tag;
  className?: string;
  emphasisClassName?: string;
  delay?: number;
  stagger?: number;
  /** Animate on mount (default) or when scrolled into view. */
  immediate?: boolean;
  underline?: boolean;
  id?: string;
};

/**
 * Editorial headline reveal: each word rises out of its own mask.
 * Screen readers get the plain sentence once; the animated copy is hidden.
 */
export function SplitText({
  text,
  as = "h1",
  className,
  emphasisClassName,
  delay = 0,
  stagger = 0.045,
  immediate = true,
  underline = true,
  id,
}: SplitTextProps) {
  const booted = useBooted();
  const segments = parse(text);
  const plain = segments.map((s) => s.text).join("");
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  const underlineDelay = delay + stagger * wordCount + 0.3;

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  return createElement(
    as,
    { className, id },
    <>
      <span className="sr-only">{plain}</span>
      <motion.span
        aria-hidden
        className="block"
        variants={container}
        initial="hidden"
        {...(immediate
          ? { animate: booted ? "show" : undefined }
          : { whileInView: booted ? "show" : undefined, viewport: { once: true, margin: "0px 0px -10% 0px" } })}
      >
        {segments.map((segment, i) =>
          segment.emphasis ? (
            <span
              key={i}
              className={cn("relative inline-block font-serif italic whitespace-nowrap", emphasisClassName)}
            >
              {renderWords(segment.text)}
              {underline && <ProofUnderline delay={underlineDelay} immediate={immediate} />}
            </span>
          ) : (
            <Fragment key={i}>{renderWords(segment.text)}</Fragment>
          )
        )}
      </motion.span>
    </>
  );
}
