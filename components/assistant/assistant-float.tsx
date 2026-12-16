"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, type MotionValue, type Variants } from "motion/react";
import { XIcon } from "lucide-react";
import { Blob } from "@/components/assistant/blob";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { progress, type Interview } from "@/lib/interview";
import { cn } from "@/lib/utils";

const RING = 2 * Math.PI * 35;
const LEAVE = [0.4, 0, 1, 1] as const;

/** Where Blot has been put: which side the bubble opens to, and whether it hangs down or grows up. */
type Corner = { right: boolean; low: boolean };
type Place = { x: MotionValue<number>; y: MotionValue<number>; corner: Corner; setCorner: (corner: Corner) => void };

/**
 * Blot between conversations: floating in the corner of every page while a chat is open, with a
 * ring showing how far it got. It can be dragged anywhere and stays there, and only leaves when
 * the notes are sent or the visitor ends the chat.
 */
export default function AssistantFloat({
  interview,
  hidden,
  onOpen,
  onEnd,
}: {
  interview: Interview;
  hidden: boolean;
  onOpen: () => void;
  onEnd: () => void;
}) {
  const state = useSyncExternalStore(interview.subscribe, interview.getSnapshot, interview.getSnapshot);
  const bounds = useRef<HTMLDivElement>(null);
  // Kept here, not in Floating, so Blot comes back to where it was left.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [corner, setCorner] = useState<Corner>({ right: true, low: true });
  const visible = !hidden && !interview.concluded && state.messages.length > 0;

  return createPortal(
    <>
      <div ref={bounds} aria-hidden className="pointer-events-none fixed inset-3 z-[70] print:hidden" />
      <AnimatePresence>
        {visible && <Floating key="blot" interview={interview} bounds={bounds} place={{ x, y, corner, setCorner }} onOpen={onOpen} onEnd={onEnd} />}
      </AnimatePresence>
    </>,
    document.body
  );
}

/** The bubble grows out of its pointer and goes back into it. */
const bubble: Variants = {
  hidden: (right: boolean) => ({ opacity: 0, scale: 0.7, x: right ? 10 : -10 }),
  show: { opacity: 1, scale: 1, x: 0, transition: { duration: 0.5, ease: EASE_OUT_EXPO } },
  gone: (right: boolean) => ({ opacity: 0, scale: 0.8, x: right ? 8 : -8, transition: { duration: 0.18, ease: LEAVE } }),
};

function Floating({
  interview,
  bounds,
  place: { x, y, corner, setCorner },
  onOpen,
  onEnd,
}: {
  interview: Interview;
  bounds: RefObject<HTMLDivElement | null>;
  place: Place;
  onOpen: () => void;
  onEnd: () => void;
}) {
  const state = interview.getSnapshot();
  const { done, total } = progress(interview.visitor, state.answers);
  const anchor = useRef<HTMLDivElement>(null);
  const [peek, setPeek] = useState(false);
  const [near, setNear] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  /** A drag ends with a click; that one shouldn't open the chat. */
  const dragged = useRef(false);

  // Once Blot has landed, say where things stood; then keep quiet until someone comes near.
  useEffect(() => {
    const speak = window.setTimeout(() => setPeek(true), 620);
    const hush = window.setTimeout(() => setPeek(false), 7200);
    return () => {
      window.clearTimeout(speak);
      window.clearTimeout(hush);
    };
  }, []);

  const last = state.messages.findLast((message) => message.from === "blot")?.text ?? "";
  const talking = (peek || near || leaving) && !dragging;
  const { right, low } = corner;

  const drop = () => {
    setDragging(false);
    window.setTimeout(() => (dragged.current = false), 0);
    const box = anchor.current?.getBoundingClientRect();
    if (box) setCorner({ right: box.left + box.width / 2 > window.innerWidth / 2, low: box.top > 220 });
  };

  return (
    <motion.div
      ref={anchor}
      role="region"
      aria-label="Chat with Blot, in progress"
      drag
      dragConstraints={bounds}
      dragElastic={0.1}
      dragMomentum={false}
      style={{ x, y }}
      onDragStart={() => {
        dragged.current = true;
        setDragging(true);
        setPeek(false);
      }}
      onDragEnd={drop}
      onPointerEnter={(e) => e.pointerType !== "touch" && setNear(true)}
      onPointerLeave={() => setNear(false)}
      onFocus={() => setNear(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setNear(false)}
      // Keeps clear of the cookie card while that spans a small screen.
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(max(1rem,env(safe-area-inset-bottom))+var(--consent-space,0px))] z-[70] size-[4.75rem] touch-none transition-[bottom] duration-500 ease-out-expo print:hidden"
    >
      <AnimatePresence custom={right}>
        {talking && (
          <motion.div
            key={right ? "right" : "left"}
            custom={right}
            variants={bubble}
            initial="hidden"
            animate="show"
            exit="gone"
            // The pointer is level with Blot's middle, and the bubble grows out of it. The padding
            // bridges the gap, so the mouse never falls between the two.
            style={{ transformOrigin: `${right ? "100%" : "0%"} ${low ? "calc(100% - 2.375rem)" : "2.375rem"}` }}
            className={cn("absolute flex min-h-[4.75rem] w-[min(17.5rem,calc(100vw-7.5rem))]", right ? "right-full pr-3.5" : "left-full pl-3.5", low ? "bottom-0 items-end" : "top-0 items-start")}
          >
            <div className="relative flex min-h-[4.75rem] w-full flex-col justify-center rounded-2xl bg-card p-3.5 text-card-foreground shadow-lift ring-1 ring-foreground/10">
              <span
                aria-hidden
                className={cn(
                  "absolute size-3 rotate-45 bg-card",
                  right ? "-right-1.5 rounded-tr-[3px] border-t border-r" : "-left-1.5 rounded-bl-[3px] border-b border-l",
                  low ? "bottom-8" : "top-8",
                  "border-foreground/10"
                )}
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={leaving ? "leaving" : "talking"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT_EXPO } }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                >
                  {leaving ? (
                    <>
                      <p className="font-serif text-[1.0625rem] leading-snug">End it here? Nothing gets sent, and I go back to being a stain.</p>
                      <div className="mt-3 flex justify-end gap-2">
                        <Button size="sm" variant="ghost" className="max-sm:h-9" onClick={() => setLeaving(false)}>
                          Keep going
                        </Button>
                        <Button size="sm" className="max-sm:h-9" onClick={onEnd}>
                          End chat
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start gap-2">
                      <button type="button" data-ta-event="chat" onClick={onOpen} className="min-w-0 flex-1 cursor-pointer rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                        <span className="line-clamp-3 font-serif text-[1.0625rem] leading-snug">{last}</span>
                        <span className="mt-1 block text-xs text-muted-foreground numerals">
                          {state.phase === "review" || state.phase === "failed" ? "Ready to send" : `${Math.min(done + 1, total)} of ${total}`} · Carry on
                        </span>
                      </button>
                      <Button size="icon-sm" variant="ghost" aria-label="End chat" onClick={() => setLeaving(true)} className="-mt-1 -mr-1 rounded-full text-muted-foreground max-sm:size-9">
                        <XIcon />
                      </Button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blot arrives and leaves by scale alone, so it never fights the drag for position. */}
      <motion.button
        type="button"
        aria-label="Back to the chat with Blot"
        onClick={() => !dragged.current && onOpen()}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: dragging ? 1.06 : 1, transition: { duration: dragging ? 0.2 : 0.7, ease: EASE_OUT_EXPO, delay: dragging ? 0 : 0.1 } }}
        exit={{ opacity: 0, scale: 0, transition: { duration: 0.26, ease: LEAVE } }}
        whileHover={{ scale: 1.04, transition: { duration: 0.25 } }}
        whileTap={{ scale: 0.95, transition: { duration: 0.1 } }}
        className="relative block size-full cursor-grab rounded-full bg-card shadow-lift ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 active:cursor-grabbing"
      >
        <svg viewBox="0 0 76 76" className="absolute inset-0 size-full -rotate-90" aria-hidden>
          <circle cx="38" cy="38" r="35" fill="none" strokeWidth="2.5" className="stroke-rule" />
          <motion.circle
            cx="38"
            cy="38"
            r="35"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-vermilion"
            strokeDasharray={RING}
            initial={{ strokeDashoffset: RING }}
            animate={{ strokeDashoffset: RING * (1 - done / Math.max(1, total)) }}
            transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.5 }}
          />
        </svg>
        {/* The tail makes the cat wider on one side; nudged so cat and tail together sit in the middle. */}
        <Blob small mood={leaving ? "listening" : near ? "happy" : "idle"} className="absolute top-1/2 left-1/2 w-[5.1rem] -translate-x-[56.5%] -translate-y-[51%]" />
      </motion.button>
    </motion.div>
  );
}
