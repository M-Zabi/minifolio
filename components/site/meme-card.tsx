"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { BrainIcon, BugIcon, CoffeeIcon, DropletIcon, FlameIcon, HandIcon, ShuffleIcon, ThumbsUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { memes, type Meme } from "@/lib/memes";
import { cn } from "@/lib/utils";

const DECK_KEY = "zk-meme-deck";
const pad = (n: number) => String(n).padStart(2, "0");

function shuffled(n: number) {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** A deck dealt across visits in this tab, so repeat 404s keep finding new jokes. */
function readDeck(): { order: number[]; at: number } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DECK_KEY) ?? "null") as { order: number[]; at: number } | null;
    if (saved && saved.order.length === memes.length) return saved;
  } catch {}
  return { order: shuffled(memes.length), at: 0 };
}

const LABELS: Record<Meme["format"], string> = {
  approve: "Nah / yeah",
  expectation: "Expectation vs reality",
  buttons: "Two buttons",
  nobody: "Nobody:",
  brain: "Expanding brain",
  chart: "Honest chart",
  terminal: "Terminal",
  sign: "Change my mind",
  starter: "Starter pack",
  fine: "This is fine",
  feature: "Is this a feature?",
  dialog: "Dialogue",
  image: "Picture",
};

/** A random developer meme, for a laugh on a dead end. Press R (or the button) for another. */
export function MemeCard() {
  const [deck, setDeck] = useState<{ order: number[]; at: number } | null>(null);

  useEffect(() => {
    const d = readDeck();
    const next = { order: d.order, at: (d.at + 1) % d.order.length };
    sessionStorage.setItem(DECK_KEY, JSON.stringify(next));
    // Read after mount: the pick is random, so it must not be part of the server render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDeck(d);
  }, []);

  const another = useCallback(() => {
    setDeck((d) => {
      if (!d) return d;
      const next = { order: d.order, at: (d.at + 1) % d.order.length };
      sessionStorage.setItem(DECK_KEY, JSON.stringify({ order: next.order, at: (next.at + 1) % next.order.length }));
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.toLowerCase() === "r" && !e.metaKey && !e.ctrlKey && !e.altKey) another();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [another]);

  const index = deck ? deck.order[deck.at] : null;
  const meme = index === null ? null : memes[index];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative min-h-[24rem] [perspective:1200px]">
        <AnimatePresence mode="wait" initial={false}>
          {meme && index !== null ? (
            <motion.figure
              key={index}
              initial={{ opacity: 0, rotateX: -14, y: 18 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, rotateX: 10, y: -12 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="flex min-h-[24rem] flex-col overflow-hidden rounded-2xl bg-card shadow-paper ring-1 ring-foreground/[0.07]"
              aria-live="polite"
            >
              <figcaption className="flex items-center justify-between border-b border-rule px-5 py-3 text-xs text-muted-foreground">
                <span className="eyebrow">{LABELS[meme.format]}</span>
                <span className="numerals">
                  Meme {pad(index + 1)} / {pad(memes.length)}
                </span>
              </figcaption>
              <div className="flex flex-1 flex-col justify-center p-5 sm:p-7">
                <MemeBody meme={meme} />
              </div>
            </motion.figure>
          ) : (
            <div key="loading" className="skeleton min-h-[24rem] rounded-2xl" aria-hidden />
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Original jokes, no borrowed photos. Press <Kbd>R</Kbd> for another.
        </p>
        <Button variant="outline" onClick={another} disabled={!deck}>
          <ShuffleIcon data-icon="inline-start" />
          Another one
        </Button>
      </div>
    </div>
  );
}

function MemeBody({ meme }: { meme: Meme }) {
  switch (meme.format) {
    case "approve":
      return (
        <div className="grid overflow-hidden rounded-xl ring-1 ring-rule">
          <Row icon={<HandIcon className="size-10 -rotate-12 text-muted-foreground" strokeWidth={1.4} />} tone="muted">
            {meme.no}
          </Row>
          <Row icon={<ThumbsUpIcon className="size-10 text-vermilion" strokeWidth={1.4} />} tone="ink">
            {meme.yes}
          </Row>
        </div>
      );
    case "expectation":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <Panel label="Expectation" className="bg-paper-shade">
            <p className="font-serif text-2xl leading-snug">{meme.expectation}</p>
          </Panel>
          <Panel label="Reality" className="bg-foreground text-background" labelClassName="text-background/60">
            <p className="font-serif text-2xl leading-snug">{meme.reality}</p>
          </Panel>
        </div>
      );
    case "buttons":
      return (
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex w-full justify-center gap-6 sm:gap-10">
            {[meme.left, meme.right].map((label, i) => (
              <div key={label} className="flex max-w-44 flex-col items-center gap-3">
                <span
                  className={cn(
                    "h-12 w-24 rounded-[50%] shadow-[inset_0_-6px_0_oklch(0_0_0/0.25),0_8px_0_oklch(0.35_0.1_25),0_14px_20px_-8px_oklch(0_0_0/0.4)]",
                    "bg-[radial-gradient(circle_at_40%_30%,oklch(0.75_0.2_28),oklch(0.55_0.21_27))]",
                    i === 1 && "rotate-3"
                  )}
                />
                <span className="text-sm font-medium text-balance">{label}</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-2 font-serif text-2xl italic">
            <DropletIcon className="size-5 text-[oklch(0.65_0.12_230)]" aria-hidden />
            {meme.caption}
            <DropletIcon className="size-4 text-[oklch(0.65_0.12_230)]" aria-hidden />
          </p>
        </div>
      );
    case "nobody":
      return (
        <div className="flex flex-col gap-5 font-serif text-[1.75rem] leading-snug">
          <p>
            <span className="text-muted-foreground">Nobody:</span>
          </p>
          <p className="text-muted-foreground/50">Absolutely nobody:</p>
          <p>
            <span className="text-vermilion">Me:</span> {meme.me}
          </p>
        </div>
      );
    case "brain":
      return (
        <ol className="grid overflow-hidden rounded-xl ring-1 ring-rule">
          {meme.steps.map((step, i) => (
            <li key={step} className={cn("grid grid-cols-[minmax(0,1fr)_4.5rem] items-center border-b border-rule last:border-0", i === 3 && "bg-foreground text-background")}>
              <span className={cn("px-4 py-3", i >= 2 && "font-medium")}>{step}</span>
              <span className="grid h-full place-items-center border-l border-rule py-3">
                <BrainIcon
                  className="size-7"
                  strokeWidth={1.5}
                  style={{
                    color: ["var(--muted-foreground)", "oklch(0.7 0.12 230)", "oklch(0.78 0.15 85)", "oklch(0.85 0.17 95)"][i],
                    filter: i ? `drop-shadow(0 0 ${i * 4}px currentColor)` : undefined,
                  }}
                />
              </span>
            </li>
          ))}
        </ol>
      );
    case "chart":
      return (
        <div className="flex flex-col gap-4">
          <p className="font-serif text-2xl">{meme.title}</p>
          <ul className="flex flex-col gap-3">
            {meme.bars.map((b, i) => (
              <li key={b.label} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-3 text-sm">
                <span className="truncate text-muted-foreground">{b.label}</span>
                <span className="h-6 overflow-hidden rounded-md bg-paper-shade">
                  <motion.span
                    className={cn("block h-full origin-left rounded-md", i === meme.bars.length - 1 ? "bg-vermilion" : "bg-foreground/70")}
                    style={{ width: `${b.value}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.15 + i * 0.1 }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "terminal":
      return (
        <div className="rounded-xl bg-[oklch(0.16_0_0)] p-5 font-mono text-sm leading-relaxed text-[oklch(0.92_0_0)]">
          {meme.lines.map((line, i) => (
            <motion.p
              key={i}
              className={cn(line.startsWith("$") ? "text-[oklch(0.82_0.12_145)]" : i === meme.lines.length - 1 ? "text-[oklch(0.78_0.14_45)]" : "")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.01, delay: 0.25 + i * 0.35 }}
            >
              {line}
            </motion.p>
          ))}
        </div>
      );
    case "sign":
      return (
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-full max-w-md -rotate-2 rounded-sm bg-[oklch(0.86_0.05_80)] px-7 py-8 text-center text-[oklch(0.25_0.03_60)] shadow-lift">
            <span aria-hidden className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-[oklch(0.95_0.02_90/0.75)]" />
            <p className="font-serif text-[1.75rem] leading-snug">{meme.text}</p>
            <p className="mt-4 font-serif text-lg italic">Change my mind.</p>
          </div>
          <CoffeeIcon className="size-7 text-muted-foreground" strokeWidth={1.4} aria-hidden />
        </div>
      );
    case "starter":
      return (
        <div className="flex flex-col gap-4">
          <p className="font-serif text-2xl">{meme.title}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {meme.items.map((item, i) => (
              <li key={item} className={cn("grid min-h-20 place-items-center rounded-xl p-3 text-center text-sm ring-1 ring-rule", i % 2 ? "bg-paper-shade" : "bg-card")}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      );
    case "fine":
      return (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex items-end gap-2 text-[oklch(0.68_0.19_45)]" aria-hidden>
            {[0.7, 1, 0.85, 1.15, 0.8].map((s, i) => (
              <motion.span
                key={i}
                animate={{ scaleY: [1, 1.12, 0.94, 1] }}
                transition={{ duration: 1.2 + i * 0.15, repeat: Infinity, ease: "easeInOut" }}
                className="origin-bottom"
              >
                <FlameIcon style={{ width: `${2 * s}rem`, height: `${2 * s}rem` }} strokeWidth={1.4} />
              </motion.span>
            ))}
          </div>
          <p className="max-w-md font-serif text-2xl leading-snug">{meme.text}</p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CoffeeIcon className="size-4" aria-hidden /> This is fine.
          </p>
        </div>
      );
    case "feature":
      return (
        <div className="grid items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
          <motion.span
            className="mx-auto grid size-28 place-items-center rounded-full bg-paper-shade ring-1 ring-rule"
            animate={{ rotate: [0, -6, 6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <BugIcon className="size-14 text-vermilion" strokeWidth={1.3} aria-hidden />
          </motion.span>
          <div className="flex flex-col gap-3">
            <span className="w-fit rounded-full bg-paper-shade px-3 py-1 text-xs text-muted-foreground ring-1 ring-rule">{meme.thing}</span>
            <p className="font-serif text-[2rem] leading-tight">Is this a feature?</p>
            <p className="text-sm text-muted-foreground">Asked with complete confidence by a junior dev, a PM and me.</p>
          </div>
        </div>
      );
    case "dialog":
      return (
        <div className="flex flex-col gap-3">
          {meme.lines.map((l, i) => (
            <motion.div
              key={i}
              className={cn("flex flex-col gap-1", i % 2 ? "items-end text-right" : "items-start")}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO, delay: 0.2 + i * 0.5 }}
            >
              <span className="text-xs text-muted-foreground">{l.who}</span>
              <span className={cn("max-w-[80%] rounded-2xl px-4 py-2.5", i % 2 ? "rounded-br-sm bg-foreground text-background" : "rounded-bl-sm bg-paper-shade")}>
                {l.says}
              </span>
            </motion.div>
          ))}
        </div>
      );
    case "image":
      return (
        <div className="flex flex-col gap-2.5">
          <div className="relative overflow-hidden rounded-xl bg-paper-shade ring-1 ring-foreground/[0.08]">
            <Image
              src={meme.src}
              alt={meme.alt}
              width={meme.width}
              height={meme.height}
              quality={85}
              sizes="(min-width: 1024px) 44rem, 100vw"
              className="h-auto w-full object-cover"
            />
          </div>
          {meme.credit && <p className="text-xs text-muted-foreground">{meme.credit}</p>}
        </div>
      );
  }
}

function Row({ icon, tone, children }: { icon: ReactNode; tone: "muted" | "ink"; children: ReactNode }) {
  return (
    <div className={cn("grid grid-cols-[5.5rem_minmax(0,1fr)] items-stretch border-b border-rule last:border-0", tone === "ink" && "bg-paper-shade")}>
      <span className="grid place-items-center border-r border-rule py-5">{icon}</span>
      <span className={cn("flex items-center px-5 py-5 font-serif text-[1.375rem] leading-snug", tone === "muted" && "text-muted-foreground line-through decoration-vermilion/60 decoration-2")}>
        {children}
      </span>
    </div>
  );
}

function Panel({ label, className, labelClassName, children }: { label: string; className?: string; labelClassName?: string; children: ReactNode }) {
  return (
    <div className={cn("flex min-h-40 flex-col gap-3 rounded-xl p-5", className)}>
      <span className={cn("eyebrow", labelClassName)}>{label}</span>
      {children}
    </div>
  );
}
