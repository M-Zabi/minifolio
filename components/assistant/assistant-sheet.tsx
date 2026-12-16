"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpIcon, CheckIcon, LoaderCircleIcon, Minimize2Icon, SendIcon, XIcon } from "lucide-react";
import { Blob, type Mood } from "@/components/assistant/blob";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { PaperSheet } from "@/components/site/paper-sheet";
import { Button } from "@/components/ui/button";
import { useIsDesktop } from "@/hooks/use-client";
import { brief, findQuestion, type Question } from "@/lib/assistant";
import { MAX_ANSWER, progress, type ChatMessage, type Interview, type InterviewState } from "@/lib/interview";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

function moodOf({ typing, speaking, grinning, phase }: InterviewState, drafting: boolean): Mood {
  if (typing || phase === "sending") return "thinking";
  if (phase === "sent" || phase === "done" || (speaking && grinning)) return "happy";
  if (drafting) return "listening";
  return speaking ? "talking" : "idle";
}

/* ---------------------------------------------------------------------------
 * Messages
 * ------------------------------------------------------------------------- */

/** Blot's words arrive one at a time. Screen readers get the whole line at once. */
function Line({ text, live }: { text: string; live: boolean }) {
  return (
    <p className="max-w-[40ch] font-serif text-[1.1875rem] leading-[1.45] text-pretty sm:text-xl sm:leading-[1.45]">
      {live ? (
        <>
          <span className="sr-only">{text}</span>
          <motion.span aria-hidden initial="hidden" animate="show" transition={{ staggerChildren: 0.032 }}>
            {text.split(" ").map((word, i) => (
              <motion.span
                key={i}
                className="inline-block whitespace-pre"
                variants={{ hidden: { opacity: 0, y: 5 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT_EXPO } } }}
              >
                {`${word} `}
              </motion.span>
            ))}
          </motion.span>
        </>
      ) : (
        text
      )}
    </p>
  );
}

function Message({ message, live }: { message: ChatMessage; live: boolean }) {
  if (message.from === "blot") return <Line text={message.text} live={live} />;
  return (
    <motion.p
      initial={live ? { opacity: 0, y: 16, scale: 0.94 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      className="my-2 max-w-[82%] origin-bottom-right self-end rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[0.9375rem] leading-relaxed break-words whitespace-pre-wrap text-primary-foreground"
    >
      <span className="sr-only">You: </span>
      {message.text}
    </motion.p>
  );
}

/** Three drops of ink, rising in turn. */
function Typing() {
  return (
    <motion.span
      aria-hidden
      className="flex h-7 items-center gap-1.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.25 } }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-2 rounded-full bg-foreground"
          animate={{ y: [0, -5, 0], opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1, delay: i * 0.14, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </motion.span>
  );
}

/* ---------------------------------------------------------------------------
 * Suggested answers
 * ------------------------------------------------------------------------- */

/**
 * `data-ta-event` keeps analytics from recording which answer was clicked:
 * what people tell Blot is between them and Zabi.
 */
function Options({ question, onAnswer }: { question: Question; onAnswer: (text: string) => void }) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  if (!question.options) return null;

  const choose = (option: string) => {
    if (!question.multi) return onAnswer(option);
    setPicked((all) => (all.includes(option) ? all.filter((o) => o !== option) : [...all, option]));
  };

  return (
    <motion.div
      role="group"
      aria-label={question.multi ? "Suggested answers, choose any" : "Suggested answers"}
      className="flex flex-wrap gap-2 pt-2"
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.05, delayChildren: 0.35 }}
    >
      {question.options.map((option) => {
        const on = picked.includes(option);
        return (
          <motion.button
            key={option}
            type="button"
            data-ta-event="chat"
            aria-pressed={question.multi ? on : undefined}
            onClick={() => choose(option)}
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT_EXPO } } }}
            whileTap={{ scale: 0.97 }}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm ring-1 transition-[color,background-color,box-shadow] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              on ? "bg-primary text-primary-foreground ring-primary" : "ring-border hover:bg-muted hover:ring-foreground/30"
            )}
          >
            {on && <CheckIcon className="size-3.5" aria-hidden />}
            {option}
          </motion.button>
        );
      })}
      {question.multi && (
        <Button
          data-ta-event="chat"
          disabled={!picked.length}
          onClick={() => onAnswer(question.options!.filter((o) => picked.includes(o)).join(", "))}
          className="h-10 rounded-full px-4"
        >
          Done
        </Button>
      )}
    </motion.div>
  );
}

/* ---------------------------------------------------------------------------
 * Review
 * ------------------------------------------------------------------------- */

function Notes({ interview, state }: { interview: Interview; state: InterviewState }) {
  const notes = brief(interview.visitor, state.answers);
  const editable = state.phase === "review" || state.phase === "failed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.25 }}
      className="mt-3 rounded-xl bg-paper-shade px-5 py-1 ring-1 ring-border"
    >
      <dl className="divide-y divide-rule">
        {notes.map(({ id, label, value }) => (
          <div key={id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-3.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="col-start-1 mt-0.5 text-[0.9375rem] leading-relaxed break-words whitespace-pre-wrap">{value}</dd>
            {editable && (
              <dd className="col-start-2 row-span-2 row-start-1 self-center">
                <Button variant="ghost" size="sm" onClick={() => interview.change(id)} aria-label={`Change: ${label}`}>
                  Change
                </Button>
              </dd>
            )}
          </div>
        ))}
        {state.forZabi.length > 0 && (
          <div className="py-3.5">
            <dt className="text-xs text-muted-foreground">For {site.name} to answer</dt>
            {state.forZabi.map((question, i) => (
              <dd key={i} className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">
                {question}
              </dd>
            ))}
          </div>
        )}
      </dl>
    </motion.div>
  );
}

/* ---------------------------------------------------------------------------
 * Composer
 * ------------------------------------------------------------------------- */

function Composer({
  interview,
  state,
  draft,
  setDraft,
  inputRef,
  onLeave,
}: {
  interview: Interview;
  state: InterviewState;
  draft: string;
  setDraft: (text: string) => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onLeave: () => void;
}) {
  const desktop = useIsDesktop();
  const question = state.current ? findQuestion(state.current) : undefined;
  const { done, total } = progress(interview.visitor, state.answers);

  const submit = () => {
    if (!question || !draft.trim()) return;
    interview.answer(draft);
    setDraft("");
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    submit();
  };

  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex min-h-7 items-center justify-between gap-4">
        <span className="flex items-center gap-3 text-xs text-muted-foreground numerals">
          <span className="flex gap-1" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={cn("h-1.5 w-3 rounded-full transition-colors duration-500", i < done ? "bg-vermilion" : "bg-rule")} />
            ))}
          </span>
          {Math.min(done + 1, total)} of {total}
        </span>
        <span className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={onLeave}>
            End chat
          </Button>
          {!question?.required && (
            <Button type="button" variant="ghost" size="sm" aria-disabled={!question} className="aria-disabled:opacity-50" onClick={() => interview.skip()}>
              Skip this one
            </Button>
          )}
        </span>
      </div>
      <div className="flex items-end gap-2 rounded-2xl bg-background p-1.5 pl-4 ring-1 ring-border transition-shadow duration-200 focus-within:ring-2 focus-within:ring-ring">
        <textarea
          ref={inputRef}
          autoFocus={desktop}
          rows={1}
          value={draft}
          maxLength={MAX_ANSWER}
          aria-label="Your answer"
          placeholder={question?.placeholder ?? (question?.multi ? "Or type your own…" : "Type your answer…")}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          className="max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-base leading-6 outline-none [field-sizing:content] md:text-[0.9375rem]"
        />
        <Button type="submit" size="icon-lg" aria-label="Send answer" disabled={!question || !draft.trim()} className="rounded-xl">
          <ArrowUpIcon />
        </Button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------------------
 * Sheet
 * ------------------------------------------------------------------------- */

/**
 * Blot starts in the middle of the empty page, then takes a seat on the header's rule when the
 * conversation starts. Only transforms move; the canvas never changes size.
 */
function Perch({ mood, seated }: { mood: Mood; seated: boolean }) {
  const desktop = useIsDesktop();
  // From the perch to the middle of the sheet, in px.
  const [centre] = useState(() => {
    const width = desktop ? Math.min(34 * 16, window.innerWidth - 24) : window.innerWidth;
    return { x: -(width / 2 - (desktop ? 152 : 120)), y: desktop ? 235 : 190 };
  });
  const middle = { x: centre.x, y: centre.y, scale: 1 };

  return (
    <div className="relative z-10 h-0 w-28 shrink-0 sm:w-40">
      <motion.div
        className="absolute -top-[4.75rem] left-1/2 -ml-[8.5rem] w-[17rem] sm:-top-[5.5rem]"
        initial={seated ? { x: 0, y: 0, scale: 0.4, opacity: 0 } : { ...middle, scale: 0.5, opacity: 0 }}
        animate={seated ? { x: 0, y: 0, scale: desktop ? 0.74 : 0.56, opacity: 1 } : { ...middle, opacity: 1 }}
        transition={{ duration: 1, ease: EASE_OUT_EXPO }}
      >
        <Blob mood={mood} className="w-full cursor-pointer" />
      </motion.div>
    </div>
  );
}

export default function AssistantSheet({
  interview,
  open,
  onOpenChange,
  onEnd,
}: {
  interview: Interview;
  open: boolean;
  /** Closing doesn't end the chat: Blot keeps floating (see assistant-float.tsx). */
  onOpenChange: (open: boolean) => void;
  onEnd: () => void;
}) {
  const state = useSyncExternalStore(interview.subscribe, interview.getSnapshot, interview.getSnapshot);
  const [draft, setDraft] = useState("");
  const [leaving, setLeaving] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { messages, phase, typing, current } = state;
  const question = current ? findQuestion(current) : undefined;
  const reviewing = phase === "review" || phase === "sending" || phase === "failed";

  // Keep the newest line in view.
  useEffect(() => {
    const body = bodyRef.current;
    if (!open || !body) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    body.scrollTo({ top: body.scrollHeight, behavior: still ? "auto" : "smooth" });
  }, [open, messages.length, typing, current, phase]);

  const pick = (text: string) => {
    interview.answer(text, false);
    // The button is about to go; keep keyboard users in the conversation without opening a phone's keyboard.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  };

  const over = phase === "sent" || phase === "done";
  const footer =
    leaving && !over ? (
      <>
        <p className="font-serif text-lg leading-snug">End it here? Nothing gets sent.</p>
        <span className="flex gap-2">
          <Button variant="outline" size="lg" autoFocus onClick={() => setLeaving(false)}>
            Keep going
          </Button>
          <Button size="lg" onClick={onEnd}>
            End chat
          </Button>
        </span>
      </>
    ) : phase === "opening" || phase === "asking" ? (
      <Composer interview={interview} state={state} draft={draft} setDraft={setDraft} inputRef={inputRef} onLeave={() => setLeaving(true)} />
    ) : over ? (
      <>
        <Button variant="outline" size="lg" asChild>
          <Link href="/works" onClick={() => onOpenChange(false)}>
            Look at his work
          </Link>
        </Button>
        <Button size="lg" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      </>
    ) : (
      <>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {interview.visitor.id ? `Goes to ${site.name} with your message.` : `Goes straight to ${site.name}’s inbox.`}
          <Button variant="ghost" size="sm" onClick={() => setLeaving(true)}>
            End chat
          </Button>
        </span>
        <Button size="lg" disabled={phase === "sending"} onClick={() => void interview.send()} className="min-w-40">
          {phase === "sending" ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : <SendIcon data-icon="inline-start" />}
          {phase === "sending" ? "Sending…" : phase === "failed" ? "Try again" : `Send to ${site.name}`}
        </Button>
      </>
    );

  return (
    <PaperSheet
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Automated assistant"
      title={
        <>
          Blot<span className="text-vermilion">.</span>
        </>
      }
      description={`Asks what ${site.name} would ask.`}
      aside={<Perch mood={moodOf(state, draft.trim().length > 0)} seated={messages.length > 0} />}
      dismiss={over ? { label: "Close", icon: <XIcon /> } : { label: "Minimise chat", icon: <Minimize2Icon /> }}
      bodyRef={bodyRef}
      footer={footer}
      className="h-[92dvh] sm:h-auto"
    >
      <Conversation interview={interview} state={state}>
        <AnimatePresence>{typing && <Typing key="typing" />}</AnimatePresence>
        {question && <Options key={question.id + messages.length} question={question} onAnswer={pick} />}
        <AnimatePresence>{reviewing && <Notes key="notes" interview={interview} state={state} />}</AnimatePresence>
        {phase === "failed" && (
          <p role="alert" className="mt-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            That didn’t send. Your answers are still here; try again, or email{" "}
            <a href={`mailto:${site.email}`} className="font-medium underline underline-offset-2">
              {site.email}
            </a>
            .
          </p>
        )}
      </Conversation>
    </PaperSheet>
  );
}

/** Mounted each time the sheet opens, so lines already read don't replay when someone comes back. */
function Conversation({ interview, state, children }: { interview: Interview; state: InterviewState; children: React.ReactNode }) {
  const [alreadyRead] = useState(() => interview.getSnapshot().messages.length);
  return (
    // `relative` keeps the screen-reader copies inside the scrolling area; otherwise they stretch the sheet.
    <div className="relative flex flex-col gap-3 pt-6 sm:pt-4">
      <div role="log" aria-label="Conversation with Blot" className="flex flex-col gap-3">
        {state.messages.map((message) => (
          <Message key={message.id} message={message} live={message.id >= alreadyRead} />
        ))}
      </div>
      {children}
    </div>
  );
}
