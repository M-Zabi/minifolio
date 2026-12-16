import { answerQuestion, brief, findQuestion, greeting, nextQuestion, phrase, plan, reasonOf, seed, type Answers, type Visitor } from "@/lib/assistant";
import { contact } from "@/lib/contact";
import { postToInbox } from "@/lib/inbox";
import { site } from "@/lib/site";
import { leadIn, objectTo, quip, smallTalk } from "@/lib/wit";

export const MAX_ANSWER = 1000;

export type ChatMessage = { id: number; from: "blot" | "visitor"; text: string };

export type InterviewState = {
  messages: readonly ChatMessage[];
  phase: "opening" | "asking" | "review" | "sending" | "failed" | "sent" | "done";
  /** Blot is composing the next line. */
  typing: boolean;
  /** Blot's latest line is still being revealed. */
  speaking: boolean;
  /** That line is a joke, and Blot knows it. */
  grinning: boolean;
  /** The question waiting for an answer, once it has been asked. */
  current: string | null;
  answers: Answers;
  /** Visitor questions Blot couldn't answer; Zabi gets them with the notes. */
  forZabi: readonly string[];
  /** Jokes already made. Blot never tells one twice. */
  told: readonly string[];
};

type Line = { text: string; joke?: boolean };

const START: InterviewState = {
  messages: [],
  phase: "opening",
  typing: false,
  speaking: false,
  grinning: false,
  current: null,
  answers: {},
  forZabi: [],
  told: [],
};

/** The running conversation is kept for this browser tab only, so a reload doesn't lose it. */
export const SESSION_KEY = "zk-assistant";

/**
 * One conversation with Blot, as a small external store (see useSyncExternalStore in the sheet).
 * It outlives the sheet: closing it leaves Blot floating until the notes are sent or the chat is ended.
 */
export class Interview {
  private state: InterviewState = START;
  private listeners = new Set<() => void>();
  private timer: number | undefined;
  private started = false;
  private over = false;

  constructor(public visitor: Visitor) {}

  /** Picks up a conversation from before a reload, or returns null if there isn't one. */
  static restore(): Interview | null {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null") as { visitor: Visitor; state: InterviewState } | null;
      if (!saved?.visitor || !Array.isArray(saved.state?.messages)) return null;
      const interview = new Interview(saved.visitor);
      const { phase } = saved.state;
      interview.state = { ...START, ...saved.state, typing: false, speaking: false, grinning: false, phase: phase === "sending" ? "failed" : phase };
      interview.started = saved.state.messages.length > 0;
      return interview;
    } catch {
      return null;
    }
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.state;

  /** Nothing left to do: the notes are sent, there was nothing to send, or the visitor ended it. */
  get concluded() {
    return this.over || this.state.phase === "sent" || this.state.phase === "done";
  }

  /** Starts the conversation, or asks the open question again if a reload cut Blot off mid-sentence. */
  begin() {
    const { phase, current, typing, speaking, messages } = this.state;
    if (!this.started) {
      this.started = true;
      this.askNext(greeting(this.visitor).map((text) => ({ text })));
    } else if ((phase === "opening" || phase === "asking") && !current && !typing && !speaking) {
      const question = nextQuestion(this.visitor, this.state.answers);
      if (question && messages.at(-1)?.text.endsWith(phrase(question, this.visitor))) this.set({ phase: "asking", current: question.id });
      else this.askNext([]);
    }
  }

  /** Someone who was already chatting has now sent the form too: the notes join that message. */
  attach(visitor: Visitor) {
    this.visitor = visitor;
    this.save();
  }

  /** Ends it here. Nothing is sent and nothing is kept. */
  end() {
    this.over = true;
    window.clearTimeout(this.timer);
    this.forget();
    this.listeners.forEach((listener) => listener());
  }

  /** An answer, typed or picked. Typed text may turn out to be a question or plain chatter. */
  answer(text: string, typed = true) {
    const value = text.trim().slice(0, MAX_ANSWER);
    const question = this.waitingFor();
    if (!question || !value) return;
    this.hear(value);

    const objection = question.object?.(value);
    if (typed) {
      const aside = answerQuestion(value);
      const isEmail = question.id === "email" && !objection;
      const chatter = aside || isEmail ? undefined : smallTalk(value, this.state.told, this.seed());
      if (aside || chatter) {
        if (aside && !aside.known) this.set({ forZabi: [...this.state.forZabi, value] });
        const turn = this.state.messages.length;
        this.say([{ text: aside?.reply ?? chatter!, joke: true }, { text: `${leadIn(turn)} ${phrase(question, this.visitor)}` }], () => this.set({ phase: "asking", current: question.id }));
        return;
      }
    }
    if (objection) {
      this.say([{ text: objectTo(objection, this.state.told, this.seed()), joke: true }], () => this.set({ phase: "asking", current: question.id }));
      return;
    }
    this.set({ answers: { ...this.state.answers, [question.id]: value } });
    const lines: Line[] = [{ text: quip(question.id, value, this.state.told, this.seed()), joke: true }];
    const fact = question.fact?.(value);
    if (fact) lines.push({ text: fact });
    this.askNext(lines);
  }

  skip() {
    const question = this.waitingFor();
    if (!question || question.required) return;
    this.hear("Skip this one");
    this.set({ answers: { ...this.state.answers, [question.id]: "" } });
    this.askNext([]);
  }

  /** From the review: ask one question again, then come back. */
  change(id: string) {
    if (this.state.phase !== "review" && this.state.phase !== "failed") return;
    const answers = { ...this.state.answers };
    delete answers[id];
    this.set({ answers, phase: "asking", current: null });
    this.askNext([{ text: "Let’s redo that one. I have plenty of ink." }]);
  }

  async send() {
    if (this.state.phase !== "review" && this.state.phase !== "failed") return;
    this.set({ phase: "sending" });
    const { visitor } = this;
    const { answers, forZabi } = this.state;
    const name = visitor.name || answers.name, email = visitor.email || answers.email;
    const reason = contact.reasons.find((r) => r.id === reasonOf(visitor, answers));
    try {
      await postToInbox({
        kind: "notes",
        replyTo: visitor.id,
        name,
        email,
        reason: reason?.label ?? "",
        notes: brief(visitor, answers).filter(({ id }) => id !== "name" && id !== "email").map(({ label, value }) => ({ label, value })),
        questions: forZabi,
      });
      this.set({ phase: "sent" });
      this.say([{ text: `Sent. ${site.name} will read it and reach out at ${email}. I’ll be here, being round.`, joke: true }]);
    } catch {
      this.set({ phase: "failed" });
    }
  }

  private seed() {
    return seed(this.visitor.id + this.visitor.name + (this.state.answers.name ?? "")) + this.state.messages.length;
  }

  private waitingFor() {
    const { phase, current } = this.state;
    return phase === "asking" && current ? findQuestion(current) : undefined;
  }

  private askNext(lead: Line[]) {
    const question = nextQuestion(this.visitor, this.state.answers);
    if (question) {
      this.say([...lead, { text: phrase(question, this.visitor) }], () => this.set({ phase: "asking", current: question.id }));
    } else if (brief(this.visitor, this.state.answers).length || this.state.forZabi.length) {
      this.say([...lead, { text: "That’s everything. Here’s what I’ll pass on." }], () => this.set({ phase: "review" }));
    } else {
      this.say([{ text: "Nothing to add, then. He already has your message, and that’s the part that matters." }], () => this.set({ phase: "done" }));
    }
  }

  private hear(text: string) {
    this.set({ current: null, speaking: false, grinning: false, messages: [...this.state.messages, this.message("visitor", text)] });
  }

  /** Says the lines one at a time; `onLast` runs as the final line appears. */
  private say([line, ...rest]: Line[], onLast?: () => void) {
    window.clearTimeout(this.timer);
    const { text, joke = false } = line;
    this.set({ typing: true });
    this.timer = window.setTimeout(
      () => {
        this.set({
          typing: false,
          speaking: true,
          grinning: joke,
          messages: [...this.state.messages, this.message("blot", text)],
          told: joke ? [...this.state.told, text] : this.state.told,
        });
        if (!rest.length) onLast?.();
        this.timer = window.setTimeout(
          () => {
            this.set({ speaking: false, grinning: false });
            if (rest.length) this.say(rest, onLast);
          },
          // A joke needs a beat to land.
          rest.length ? 180 + text.length * (joke ? 14 : 9) : 400 + text.length * 11
        );
      },
      Math.min(950, 320 + text.length * 6)
    );
  }

  private message(from: ChatMessage["from"], text: string): ChatMessage {
    return { id: this.state.messages.length, from, text };
  }

  private set(patch: Partial<InterviewState>) {
    this.state = { ...this.state, ...patch };
    this.save();
    this.listeners.forEach((listener) => listener());
  }

  private save() {
    if (this.concluded) return this.forget();
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ visitor: this.visitor, state: this.state }));
    } catch {}
  }

  private forget() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {}
  }
}

/** How far along the interview is. The total can grow as answers open follow-ups. */
export function progress(visitor: Visitor, answers: Answers) {
  const questions = plan(visitor, answers);
  // Before the reason is known, count as if it were a project, so the total doesn't leap later.
  const total = reasonOf(visitor, answers) ? questions.length : plan({ ...visitor, reason: "project" }, answers).length + 1;
  return { done: questions.filter((q) => q.id in answers).length, total };
}
