"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { BrandMarkSigned } from "@/components/site/brand-mark";
import { finishBoot, useBooted } from "@/hooks/use-boot";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const MIN_DURATION = 2000;
const HARD_CAP = 4500;
const EASE_IN_OUT_QUINT = [0.83, 0, 0.17, 1] as const;

type Phase = "idle" | "running" | "exit" | "done";

const NAME = `${site.name}.`;
const EDITION = new Date().getFullYear();

function waitForPage() {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const load =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
  return Promise.all([fonts, load]);
}

/**
 * First-visit boot sequence. The inline head script decides (before paint) whether it shows;
 * this component runs the counter, log and curtain, then hands over to the page.
 */
export function BootLoader({ projects }: { projects: number }) {
  const booted = useBooted();
  const [phase, setPhase] = useState<Phase>("idle");
  const [logged, setLogged] = useState(0);
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) => String(Math.round(v * 100)).padStart(3, "0"));
  const skip = useRef(false);

  const log = [
    { label: "Setting type", detail: "serif · sans · mono" },
    { label: "Mixing inks", detail: "paper · ink · vermilion" },
    { label: "Mounting components", detail: "shadcn/ui nova" },
    { label: "Indexing work", detail: `${String(projects).padStart(2, "0")} projects` },
    { label: "Syncing clock", detail: `${site.location.city} · IST` },
    { label: "Ready", detail: "welcome in" },
  ];

  useMotionValueEvent(progress, "change", (v) => {
    const next = Math.min(log.length, Math.floor(v * log.length + 0.15));
    if (next !== logged) setLogged(next);
  });

  useEffect(() => {
    if (booted) return;
    let ready = false;
    let frame = 0;
    const start = performance.now();
    void waitForPage().then(() => {
      ready = true;
    });
    const cap = window.setTimeout(() => {
      ready = true;
    }, HARD_CAP);
    const onSkip = () => {
      skip.current = true;
      ready = true;
    };
    window.addEventListener("keydown", onSkip);
    window.addEventListener("pointerdown", onSkip);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (skip.current ? 1 : MIN_DURATION));
      const eased = 1 - Math.pow(1 - t, 3);
      const target = ready ? eased : Math.min(eased, 0.88);
      const value = skip.current ? Math.min(1, progress.get() + 0.08) : Math.max(progress.get(), target);
      progress.set(value);
      if (value >= 1) {
        setPhase("exit");
        finishBoot();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame((now) => {
      setPhase("running");
      tick(now);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(cap);
      window.removeEventListener("keydown", onSkip);
      window.removeEventListener("pointerdown", onSkip);
    };
  }, [booted, progress]);

  if (phase === "done") return null;
  const live = phase === "running" || phase === "exit";

  return (
    <motion.div
      aria-hidden
      className={cn(
        "boot-loader fixed inset-0 z-[200] flex-col justify-between overflow-hidden bg-background p-5 text-foreground select-none md:p-8",
        live && "flex"
      )}
      initial={false}
      animate={phase === "exit" ? { y: "-100%" } : { y: "0%" }}
      transition={{ duration: 1, ease: EASE_IN_OUT_QUINT, delay: 0.15 }}
      onAnimationComplete={() => {
        if (phase === "exit") setPhase("done");
      }}
    >
      {/* Registration marks closing in */}
      {[
        "top-4 left-4 border-t border-l md:top-6 md:left-6",
        "top-4 right-4 border-t border-r md:top-6 md:right-6",
        "bottom-4 left-4 border-b border-l md:bottom-6 md:left-6",
        "right-4 bottom-4 border-r border-b md:right-6 md:bottom-6",
      ].map((c, i) => (
        <motion.span
          key={c}
          className={cn("absolute size-5 border-foreground/40", c)}
          initial={{ opacity: 0, scale: 1.8 }}
          animate={live ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.05 * i }}
        />
      ))}

      <motion.div
        className="flex h-full flex-col justify-between"
        animate={phase === "exit" ? { opacity: 0, y: -28 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      >
        <div className="flex items-start justify-between gap-4 px-4 pt-4 md:px-6 md:pt-4">
          <p className="eyebrow">Minifolio — Edition {EDITION}</p>
          <p className="eyebrow hidden sm:block">Press any key to skip</p>
        </div>

        <div className="flex flex-col items-center gap-5 text-center">
          <BrandMarkSigned play={live} className="mb-2 h-[clamp(2.25rem,1.6rem+2.4vw,3.5rem)]" />
          <p className="flex font-serif text-[clamp(3.5rem,2rem+8vw,8.5rem)] leading-[0.9] tracking-[-0.04em] italic">
            {Array.from(NAME).map((char, i) => (
              <span key={i} className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em]">
                <motion.span
                  className={cn("inline-block", i === NAME.length - 1 && "text-vermilion not-italic")}
                  initial={{ y: "115%" }}
                  animate={live ? { y: "0%" } : undefined}
                  transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.12 + i * 0.055 }}
                >
                  {char}
                </motion.span>
              </span>
            ))}
          </p>
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 8 }}
            animate={live ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.7 }}
          >
            {site.title} · {site.location.city}
          </motion.p>
        </div>

        <div className="flex flex-col gap-4 px-4 pb-4 md:px-6 md:pb-4">
          <div className="flex items-end justify-between gap-6">
            <ol className="flex flex-col gap-1 font-mono text-[0.6875rem] leading-relaxed text-muted-foreground">
              {log.map((line, i) => (
                <li
                  key={line.label}
                  className={cn(
                    "flex gap-2 transition-opacity duration-300",
                    i < logged ? "opacity-100" : i === logged ? "opacity-60" : "opacity-0"
                  )}
                >
                  <span className={i < logged ? "text-vermilion" : ""}>{i < logged ? "✓" : "›"}</span>
                  <span className="text-foreground">{line.label}</span>
                  <span className="hidden sm:inline">— {line.detail}</span>
                </li>
              ))}
            </ol>
            <p className="flex items-start font-serif text-[clamp(3.25rem,2rem+5vw,6.5rem)] leading-[0.8] tracking-[-0.03em] numerals">
              <motion.span>{counter}</motion.span>
              <span className="mt-[0.12em] ml-1 font-sans text-sm text-muted-foreground">%</span>
            </p>
          </div>
          <div className="relative h-px w-full overflow-hidden bg-rule">
            <motion.span className="absolute inset-0 origin-left bg-vermilion" style={{ scaleX: progress }} />
          </div>
        </div>
      </motion.div>

      {/* The sheet's trailing edge as it lifts */}
      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-vermilion" />
    </motion.div>
  );
}
