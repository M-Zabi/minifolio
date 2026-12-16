"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, LoaderCircleIcon, MessageCircleIcon, RotateCcwIcon } from "lucide-react";
import { openAssistant, preloadAssistant } from "@/components/assistant/assistant-host";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Tile } from "@/components/home/tile";
import { useIsMac } from "@/hooks/use-client";
import { contact, type ReasonId } from "@/lib/contact";
import { postToInbox } from "@/lib/inbox";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const AssistantInvite = dynamic(() => import("@/components/assistant/assistant-invite"), {
  ssr: false,
  loading: () => <div className="h-40 w-full border-t border-rule" />,
});

const MAX = 2000;
const DRAFT_KEY = "zk-contact-draft";
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

type Draft = { name: string; company: string; email: string; reason: ReasonId; timeline: string; message: string };
type Status = "idle" | "sending" | "sent" | "error";
type Field = "name" | "email" | "message";

const EMPTY: Draft = { name: "", company: "", email: "", reason: "role", timeline: "", message: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Rendered client-only (see contact-form-loader), so reading the saved draft here is safe. */
function readDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Draft>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function validate(d: Draft) {
  const errors: Partial<Record<Field, string>> = {};
  if (!d.name.trim()) errors.name = "Tell me what to call you.";
  if (!d.email.trim()) errors.email = "I’ll need an email to reply to.";
  else if (!EMAIL_RE.test(d.email.trim())) errors.email = "That email doesn’t look quite right.";
  if (d.message.trim().length < 10) errors.message = "A sentence or two helps me reply properly.";
  return errors;
}

/** An input that sits inside a sentence and grows with what you type. */
function InlineField({
  id,
  value,
  placeholder,
  label,
  invalid,
  describedBy,
  type = "text",
  autoComplete,
  onChange,
}: {
  id: string;
  value: string;
  placeholder: string;
  label: string;
  invalid?: boolean;
  describedBy?: string;
  type?: string;
  autoComplete?: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      autoComplete={autoComplete}
      onChange={(e) => onChange(e.target.value)}
      style={{ width: `${Math.max(value.length, placeholder.length) + 1}ch` }}
      className={cn(
        "mx-0.5 inline-block max-w-full min-w-[5ch] border-b border-dashed bg-transparent px-1 py-0 align-baseline leading-[1.15] text-vermilion caret-vermilion transition-colors outline-none placeholder:text-muted-foreground/55 focus:border-solid",
        invalid ? "border-destructive" : "border-rule focus:border-vermilion"
      )}
    />
  );
}

function CountRing({ count }: { count: number }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  const ratio = Math.min(1, count / MAX);
  return (
    <span className="flex items-center gap-2 text-xs text-muted-foreground numerals">
      <svg viewBox="0 0 24 24" className="size-5 -rotate-90" aria-hidden>
        <circle cx="12" cy="12" r={r} fill="none" className="stroke-rule" strokeWidth="2" />
        <circle
          cx="12"
          cy="12"
          r={r}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className={cn("transition-[stroke-dashoffset] duration-300", ratio > 0.9 ? "stroke-destructive" : "stroke-vermilion")}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
        />
      </svg>
      {count}/{MAX}
    </span>
  );
}

/** Card on the contact page; edge-to-edge (no card) inside a sheet. */
function Shell({ bare, children }: { bare: boolean; children: React.ReactNode }) {
  if (bare) return <div className="-mx-5 border-y border-rule min-[400px]:-mx-6 sm:-mx-8">{children}</div>;
  return (
    <Tile aria-label="Write to me" className="gap-0 p-0">
      {children}
    </Tile>
  );
}

export default function ContactForm({
  bare = false,
  onLeave,
}: {
  bare?: boolean;
  /** Closes the surrounding sheet, if there is one, before the assistant opens. */
  onLeave?: () => void;
}) {
  const uid = useId();
  const isMac = useIsMac();
  const formRef = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const [draft, setDraft] = useState<Draft>(readDraft);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  /** Id of the stored message, so the assistant's notes can be filed next to it. */
  const [sentId, setSentId] = useState("");
  const ids = (f: string) => `${uid}-${f}`;

  useEffect(() => () => window.clearTimeout(saveTimer.current), []);

  const reason = contact.reasons.find((r) => r.id === draft.reason) ?? contact.reasons[0];
  const needsTimeline = draft.reason === "contract" || draft.reason === "project";
  const steps = [draft.name.trim(), EMAIL_RE.test(draft.email.trim()), draft.reason, draft.message.trim().length >= 10];
  const complete = steps.filter(Boolean).length;

  const update = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (Object.keys(errors).length) setErrors(validate(next));
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
        setSavedAt(new Date());
      } catch {}
    }, 600);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(draft);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      document.getElementById(ids(first))?.focus();
      return;
    }
    setStatus("sending");
    try {
      const id = await postToInbox({
        kind: "message",
        name: draft.name.trim(),
        email: draft.email.trim(),
        company: draft.company.trim(),
        reason: reason.id,
        timeline: needsTimeline ? draft.timeline : "",
        message: draft.message.trim(),
        website: honeypot.current?.value ?? "",
      });
      setSentId(id);
      setStatus("sent");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
    } catch {
      setStatus("error");
    }
  }

  /** After sending, the chat is about that message. Before, it starts from whatever is filled in. */
  const chat = (id: string) => {
    onLeave?.();
    const email = draft.email.trim(), message = draft.message.trim();
    const started = message.length >= 10;
    const visitor = {
      id,
      name: draft.name.trim(),
      email: EMAIL_RE.test(email) ? email : "",
      // The form starts on "a full-time role"; on its own that doesn't mean anyone chose it.
      reason: id || started || draft.reason !== EMPTY.reason ? reason.id : ("" as const),
      timeline: needsTimeline ? draft.timeline : "",
      message: started ? message : "",
    };
    // Let the contact sheet leave first; two sheets never overlap.
    window.setTimeout(() => openAssistant(visitor), onLeave ? 320 : 0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <Shell bare={bare}>
      <AnimatePresence mode="wait" initial={false}>
        {status === "sent" ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="flex min-h-[34rem] flex-col items-start justify-center gap-6 p-8 sm:p-10"
            role="status"
          >
            <svg viewBox="0 0 64 64" className="size-16 text-vermilion" aria-hidden>
              <motion.circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE_OUT_EXPO }} />
              <motion.path d="M20 33l8 8 16-18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.55, ease: EASE_OUT_EXPO }} />
            </svg>
            <h2 className="font-serif text-[clamp(2rem,1.5rem+1.6vw,2.75rem)] leading-tight">Message sent.</h2>
            <p className="max-w-[42ch] font-serif text-xl leading-relaxed text-muted-foreground">
              Thank you, {draft.name.trim().split(" ")[0] || "friend"}. It’s in my inbox, and I’ll reach out to{" "}
              <span className="break-words text-foreground">{draft.email.trim()}</span> within two working days.
            </p>
            <AssistantInvite onOpen={() => chat(sentId)} />
            <Button
              variant="ghost"
              className="-ml-2.5 text-muted-foreground"
              onClick={() => {
                setDraft(EMPTY);
                setErrors({});
                setSavedAt(null);
                setStatus("idle");
              }}
            >
              <RotateCcwIcon data-icon="inline-start" />
              Write another
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            onKeyDown={onKeyDown}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col"
            aria-describedby={status === "error" ? ids("form-error") : undefined}
          >
            {/* Header: draft state + completion */}
            <div className="flex items-center justify-between gap-4 border-b border-rule px-6 py-4 sm:px-8">
              <p className="eyebrow">New message</p>
              <div className="flex items-center gap-4">
                <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex" aria-live="polite">
                  {savedAt ? (
                    <>
                      <CheckIcon className="size-3.5 text-vermilion" aria-hidden />
                      Draft saved · <span className="numerals">{timeFormat.format(savedAt)}</span>
                    </>
                  ) : (
                    "Drafts save to this browser"
                  )}
                </span>
                <span className="flex gap-1" role="img" aria-label={`${complete} of 4 parts complete`}>
                  {steps.map((done, i) => (
                    <span
                      key={i}
                      className={cn("h-1.5 w-4 rounded-full transition-colors duration-500", done ? "bg-vermilion" : "bg-rule")}
                    />
                  ))}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-8 px-6 py-8 sm:px-8 sm:py-10">
              {/* The letter */}
              <p className="font-serif text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] leading-[2.15]">
                Hi {site.name}, I’m{" "}
                <InlineField
                  id={ids("name")}
                  value={draft.name}
                  placeholder="your name"
                  label="Your name"
                  autoComplete="name"
                  invalid={Boolean(errors.name)}
                  describedBy={errors.name ? ids("errors") : undefined}
                  onChange={(v) => update({ name: v })}
                />{" "}
                from{" "}
                <InlineField
                  id={ids("company")}
                  value={draft.company}
                  placeholder="company (optional)"
                  label="Company (optional)"
                  autoComplete="organization"
                  onChange={(v) => update({ company: v })}
                />
                . I’d like to talk about{" "}
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex items-baseline gap-1 border-b border-dashed border-rule px-1 text-vermilion outline-none hover:border-vermilion focus-visible:border-solid focus-visible:border-vermilion">
                    {reason.phrase}
                    <ChevronDownIcon className="size-4 translate-y-0.5 text-muted-foreground" aria-hidden />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuRadioGroup value={draft.reason} onValueChange={(v) => update({ reason: v as ReasonId })}>
                      {contact.reasons.map((r) => (
                        <DropdownMenuRadioItem key={r.id} value={r.id}>
                          {r.label}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
                . You can reach me at{" "}
                <InlineField
                  id={ids("email")}
                  type="email"
                  value={draft.email}
                  placeholder="you@company.com"
                  label="Your email"
                  autoComplete="email"
                  invalid={Boolean(errors.email)}
                  describedBy={errors.email ? ids("errors") : undefined}
                  onChange={(v) => update({ email: v })}
                />
                .
              </p>

              <AnimatePresence initial={false}>
                {needsTimeline && (
                  <motion.fieldset
                    key="timeline"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <legend className="mb-2 w-full text-sm font-medium">When would you like to start?</legend>
                    {contact.timelines.map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={draft.timeline === t}
                        onClick={() => update({ timeline: draft.timeline === t ? "" : t })}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 text-sm ring-1 transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          draft.timeline === t
                            ? "bg-primary text-primary-foreground ring-primary"
                            : "text-muted-foreground ring-border hover:text-foreground hover:ring-foreground/30"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </motion.fieldset>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                  <Label htmlFor={ids("message")}>The details</Label>
                  <CountRing count={draft.message.length} />
                </div>
                <Textarea
                  id={ids("message")}
                  value={draft.message}
                  maxLength={MAX}
                  rows={6}
                  placeholder="What are you building, where is it stuck, and when do you need it?"
                  aria-invalid={Boolean(errors.message) || undefined}
                  aria-describedby={errors.message ? ids("errors") : undefined}
                  onChange={(e) => update({ message: e.target.value })}
                  className="min-h-40 resize-none text-base [field-sizing:content] md:text-[0.9375rem]"
                />
              </div>

              <AnimatePresence initial={false}>
                {Object.keys(errors).length > 0 && (
                  <motion.ul
                    id={ids("errors")}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-1 text-sm text-destructive"
                  >
                    {Object.values(errors).map((m) => (
                      <li key={m}>· {m}</li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>

              <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

              <AnimatePresence initial={false}>
                {status === "error" && (
                  <motion.p
                    id={ids("form-error")}
                    role="alert"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                  >
                    That didn’t send, and it’s not your fault. Your draft is saved; try again, or email{" "}
                    <a href={`mailto:${site.email}`} className="font-medium underline underline-offset-2">
                      {site.email}
                    </a>
                    .
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-col-reverse items-start justify-between gap-x-6 gap-y-4 border-t border-rule px-6 py-5 sm:flex-row sm:flex-wrap sm:items-center sm:px-8">
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <KbdGroup>
                  <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
                  <Kbd>↵</Kbd>
                </KbdGroup>
                to send · used only to reply to you
              </p>
              <div className="flex w-full flex-col-reverse gap-2 sm:ml-auto sm:w-auto sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onPointerEnter={preloadAssistant}
                  onFocus={preloadAssistant}
                  onClick={() => chat("")}
                >
                  <MessageCircleIcon data-icon="inline-start" />
                  I’d rather talk to a bot
                </Button>
                <Button type="submit" size="lg" disabled={status === "sending"} className="min-w-40">
                  {status === "sending" ? (
                    <>
                      <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send the letter
                      <ArrowRightIcon data-icon="inline-end" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </Shell>
  );
}
