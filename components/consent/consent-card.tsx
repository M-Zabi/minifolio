"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cookie } from "@/components/consent/cookie";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { needsReload, saveConsent, type Choice } from "@/lib/consent";

/** Crumbs from a bite: where each one ends up, in px. */
const CRUMBS = [
  [34, 30, 5], [52, 6, 4], [46, 44, 3], [22, 52, 4], [62, 28, 3], [38, -14, 3], [12, 40, 3], [56, 56, 2],
] as const;

export default function ConsentCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  return createPortal(<AnimatePresence>{open && <Card key="consent" onClose={onClose} />}</AnimatePresence>, document.body);
}

/** Not a dialog: it never blocks the page or takes the focus, and both answers are equally easy. */
function Card({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [bites, setBites] = useState<0 | 1 | 2>(0);
  /** The reply is shorter than the question; holding the height keeps the cookie where it is. */
  const [height, setHeight] = useState<number>();
  const timers = useRef<number[]>([]);

  // On small screens the card spans the bottom, so anything floating there makes room (see assistant-float.tsx).
  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    const root = document.documentElement;
    const clear = () => root.style.setProperty("--consent-space", window.innerWidth < 820 ? `${card.offsetHeight + 72}px` : "0px");
    const size = new ResizeObserver(clear);
    size.observe(card);
    window.addEventListener("resize", clear);
    const pending = timers.current;
    return () => {
      size.disconnect();
      window.removeEventListener("resize", clear);
      root.style.removeProperty("--consent-space");
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const answer = (next: Choice) => {
    if (choice) return;
    const reload = needsReload(next);
    setHeight(ref.current?.offsetHeight);
    setChoice(next);
    saveConsent(next);
    const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
    if (next === "all") {
      setBites(1);
      later(380, () => setBites(2));
    }
    later(next === "all" ? 1700 : 1350, () => {
      onClose();
      // What already runs can't be stopped; a fresh page starts with only the count.
      if (reload) window.setTimeout(() => window.location.reload(), 450);
    });
  };

  return (
    <motion.div
      ref={ref}
      role="region"
      aria-label="Cookie choice"
      initial={{ opacity: 0, y: 48, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 36, scale: 0.97, transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}
      transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
      style={{ minHeight: height }}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[75] flex origin-bottom-left flex-col rounded-2xl bg-card p-5 pt-16 text-card-foreground shadow-sheet ring-1 ring-foreground/10 sm:right-auto sm:bottom-4 sm:left-4 sm:w-[23rem] sm:p-6 sm:pt-16 print:hidden"
    >
      {/* It rolls in, gets eaten, or rolls away again. */}
      <motion.div
        className="absolute -top-16 left-2 w-32 sm:left-3"
        initial={still ? false : { x: -190, rotate: -300 }}
        animate={choice === "essential" && !still ? { x: -240, rotate: -380, transition: { duration: 0.95, ease: [0.5, 0, 0.85, 0.4] } } : { x: 0, rotate: 0 }}
        transition={{ duration: 1.25, ease: EASE_OUT_EXPO, delay: 0.1 }}
      >
        <motion.div animate={still ? undefined : { scale: bites === 0 ? 1 : [1, 0.92, 1], rotate: bites * -5 }} transition={{ duration: 0.28 }} key={bites}>
          <Cookie bites={bites} />
        </motion.div>
        {choice === "all" &&
          !still &&
          CRUMBS.map(([x, y, size], i) => (
            <motion.span
              key={i}
              aria-hidden
              className="absolute top-[42%] left-[68%] rounded-[40%] bg-[oklch(0.68_0.13_60)]"
              style={{ width: size, height: size }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x, y: [0, y * 0.4 - 10, y + 26], opacity: [1, 1, 0], rotate: 160 }}
              transition={{ duration: 0.85, ease: "easeOut", delay: (i % 2) * 0.36 }}
            />
          ))}
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        {choice ? (
          <motion.p
            key="done"
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="my-auto pb-6 text-center font-serif text-[1.75rem] leading-tight text-balance"
          >
            {choice === "all" ? "Delicious. Thank you." : "Just the count, then. No cookie."}
          </motion.p>
        ) : (
          <motion.div key="ask" exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p className="font-serif text-2xl leading-tight">
                One small <span className="italic">cookie?</span>
              </p>
              <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                Every visit is counted, with no cookie and no ID in your browser. Accept all, and TinyAnalytics keeps an ID
                there and also shows me what people read, click and copy. The site works the same either way.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => answer("essential")} className="h-11 sm:h-9">
                Accept essential
              </Button>
              <Button variant="outline" onClick={() => answer("all")} className="h-11 sm:h-9">
                Accept all
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
