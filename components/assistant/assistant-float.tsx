"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { XIcon } from "lucide-react";
import { Blob } from "@/components/assistant/blob";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { progress, type Interview } from "@/lib/interview";

const RING = 2 * Math.PI * 35;

/**
 * Blot between conversations: floating in the corner of every page while a chat is open, with a
 * ring showing how far it got. It can be dragged out of the way, and only leaves when the notes
 * are sent or the visitor ends the chat.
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
  const visible = !hidden && !interview.concluded && state.messages.length > 0;

  return createPortal(
    <>
      <div ref={bounds} aria-hidden className="pointer-events-none fixed inset-3 z-[70] print:hidden" />
      <AnimatePresence>
        {visible && <Floating key="blot" interview={interview} bounds={bounds} onOpen={onOpen} onEnd={onEnd} />}
      </AnimatePresence>
    </>,
    document.body
  );
}

function Floating({ interview, bounds, onOpen, onEnd }: { interview: Interview; bounds: React.RefObject<HTMLDivElement | null>; onOpen: () => void; onEnd: () => void }) {
  const state = interview.getSnapshot();
  const { done, total } = progress(interview.visitor, state.answers);
  const [peek, setPeek] = useState(true);
  const [near, setNear] = useState(false);
  const [leaving, setLeaving] = useState(false);
  /** A drag ends with a click; that one shouldn't open the chat. */
  const dragged = useRef(false);

  // Say where things stood for a few seconds, then keep quiet until someone comes near.
  useEffect(() => {
    const timer = window.setTimeout(() => setPeek(false), 6500);
    return () => window.clearTimeout(timer);
  }, []);

  const last = state.messages.findLast((message) => message.from === "blot")?.text ?? "";
  const talking = peek || near || leaving;

  return (
    <motion.div
      role="region"
      aria-label="Chat with Blot, in progress"
      drag
      dragConstraints={bounds}
      dragElastic={0.1}
      dragMomentum={false}
      onDragStart={() => {
        dragged.current = true;
        setPeek(false);
      }}
      onDragEnd={() => window.setTimeout(() => (dragged.current = false), 0)}
      onPointerEnter={(e) => e.pointerType !== "touch" && setNear(true)}
      onPointerLeave={() => setNear(false)}
      onFocus={() => setNear(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setNear(false)}
      initial={{ opacity: 0, scale: 0.35, y: -60 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.35, transition: { duration: 0.25 } }}
      transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.12 }}
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-[70] size-[4.75rem] touch-none print:hidden"
    >
      <AnimatePresence>
        {talking && (
          <motion.div
            initial={{ opacity: 0, x: 14, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.97, transition: { duration: 0.16 } }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            // The padding bridges the gap to Blot, so the pointer never falls between the two.
            className="absolute right-full bottom-1.5 w-[min(17rem,calc(100vw-7.5rem))] origin-bottom-right pr-3"
          >
            <div className="rounded-2xl rounded-br-md bg-card p-3.5 text-card-foreground shadow-lift ring-1 ring-foreground/10">
              {leaving ? (
                <>
                  <p className="font-serif text-[1.0625rem] leading-snug">End it here? Nothing gets sent, and I go back to being a stain.</p>
                  <div className="mt-3 flex justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setLeaving(false)}>
                      Keep going
                    </Button>
                    <Button size="sm" onClick={onEnd}>
                      End chat
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2">
                  <button type="button" data-ta-event="chat" onClick={onOpen} className="min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <span className="line-clamp-3 font-serif text-[1.0625rem] leading-snug">{last}</span>
                    <span className="mt-1 block text-xs text-muted-foreground numerals">
                      {state.phase === "review" || state.phase === "failed" ? "Ready to send" : `${Math.min(done + 1, total)} of ${total}`} · Carry on
                    </span>
                  </button>
                  <Button size="icon-sm" variant="ghost" aria-label="End chat" onClick={() => setLeaving(true)} className="-mt-1 -mr-1 rounded-full text-muted-foreground">
                    <XIcon />
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label="Back to the chat with Blot"
        onClick={() => !dragged.current && onOpen()}
        className="relative size-full cursor-grab rounded-full bg-card shadow-lift ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 active:cursor-grabbing"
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
            transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.4 }}
          />
        </svg>
        <Blob small mood={leaving ? "listening" : near ? "happy" : "idle"} className="absolute -inset-2.5" />
      </button>
    </motion.div>
  );
}
