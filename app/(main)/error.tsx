"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftIcon, LoaderCircleIcon, MailIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { Tile } from "@/components/home/tile";
import { CopyEmailButton } from "@/components/site/islands";
import { Misprint } from "@/components/site/misprint";
import { Container } from "@/components/site/primitives";
import { site } from "@/lib/site";

function digestOf(error: unknown) {
  if (error && typeof error === "object" && "digest" in error) {
    const value = (error as { digest?: unknown }).digest;
    return typeof value === "string" ? value : "";
  }
  return "";
}

/** Route-level error boundary (HTTP 500 territory): the "misprint". */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const pathname = usePathname();
  const [retrying, setRetrying] = useState(false);
  const digest = digestOf(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  const report = `mailto:${site.email}?subject=${encodeURIComponent("Error on your site")}&body=${encodeURIComponent(
    `Page: ${pathname}\nReference: ${digest || "n/a"}\n\nWhat I was doing:\n`
  )}`;

  return (
    <Container>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-end">
        <div className="flex flex-col gap-7">
          <Reveal immediate y={8} className="flex items-center gap-3">
            <span className="font-serif text-sm text-vermilion italic">Error 500</span>
            <span className="eyebrow">Misprint</span>
            <span aria-hidden className="hairline max-w-24" />
          </Reveal>
          <SplitText
            text="Something *jammed* the press."
            delay={0.1}
            className="max-w-[14ch] font-serif text-display font-normal"
          />
          <Reveal immediate delay={0.4} className="max-w-[52ch] text-lead text-muted-foreground">
            This page hit an unexpected error while it was being rendered. It has been logged, and trying again
            usually clears it.
          </Reveal>
          <Reveal immediate delay={0.55} className="flex flex-wrap items-center gap-2">
            <Button
              size="lg"
              disabled={retrying}
              onClick={() => {
                setRetrying(true);
                retry();
                window.setTimeout(() => setRetrying(false), 1500);
              }}
            >
              {retrying ? (
                <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
              ) : (
                <RotateCcwIcon data-icon="inline-start" />
              )}
              {retrying ? "Retrying…" : "Try again"}
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/">
                <ArrowLeftIcon data-icon="inline-start" />
                Back home
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href={report}>
                <MailIcon data-icon="inline-start" />
                Report it
              </a>
            </Button>
          </Reveal>
        </div>

        <div className="flex flex-col gap-6">
          <Misprint text="500" className="self-start lg:self-end" />
          <Tile aria-label="Press log" className="bg-ink-surface p-5 font-mono text-xs leading-relaxed text-ink-surface-foreground ring-0">
            <p className="text-[oklch(0.92_0_0/0.55)]">press log</p>
            <ol className="mt-2 flex flex-col gap-1">
              <li>
                <span className="text-[oklch(0.92_0_0/0.55)]">›</span> GET {pathname}
              </li>
              <li>
                <span className="text-[oklch(0.92_0_0/0.55)]">›</span> render{" "}
                <span className="text-[oklch(0.72_0.16_36)]">failed</span>
              </li>
              <li>
                <span className="text-[oklch(0.92_0_0/0.55)]">›</span> reference {digest || "unavailable"}
              </li>
              <li>
                <span className="text-[oklch(0.92_0_0/0.55)]">›</span> retry available{" "}
                <span className="inline-block h-3 w-1.5 translate-y-0.5 animate-blink bg-[oklch(0.72_0.16_36)]" />
              </li>
            </ol>
          </Tile>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            Or write to {site.email}
            <CopyEmailButton />
          </p>
        </div>
      </div>
    </Container>
  );
}
