---
title: "A deterministic shell around a probabilistic core"
date: "2026-12-16"
series: "Designing for the AI era"
part: 1
excerpt: "A language model is the first component most of us ship that is wrong on purpose some of the time. The systems that hold up keep it in the middle, wrapped in code that is boring, typed and certain."
cover: "/artifacts/monolith-clockwork-foundry.jpg"
coverAlt: "Vast ancient engineering sanctuary carved into a misty volcanic canyon at golden dusk with sandstone aqueduct arches, dark basalt piers, colossal interlocking patinated-bronze gearwheels, cascading waterfalls, crimson foliage, and a hooded architect inspecting a glowing brass compass"
plate: "Plate XXVI · The Clockwork Foundry"
relic: "/artifacts/relic-horizon-astrolabe.jpg"
relicAlt: "Antique gilded bronze astrolabe with tall twin vertical prongs, horizontal solstice horizon arms, engraved glyph ring, and cracked dark obsidian center on a dark obsidian void"
relicCaption: "Relic VIII · Solstice Instrument — the hinge between light and shadow"
---

When we first put a model into SmartLedger.AI, the question that shaped the design was not "how accurate is it?" It was "what happens on the day it is wrong?" An accountant's books are not a place for a confident guess. Whatever we built had to stay correct even when the most interesting part of it was not.

That question turned out to be the whole discipline. Every system I have designed since then has the same shape: a small, probabilistic core that proposes, and a deterministic shell that decides. This note is about that shape and the few rules that keep it honest.

## A new kind of component

Most of what we build fails loudly. A database times out, a service returns a 500, a function throws. The failure is visible, and the code around it can react.

A language model fails quietly. It returns a well-formed answer that happens to be wrong, in the same tone it uses when it is right. Ask it the same question twice and you may get two answers. Upgrade it and its behaviour shifts in ways no changelog describes.

So I treat a model as two familiar things at once:

- **An unreliable network call.** It can be slow, unavailable or rate limited, and the system must work when it is.
- **Untrusted user input.** Its output is a string from outside the system's trust boundary, and it gets validated like anything a stranger typed into a form.

Neither idea is new. What is new is having both properties in one component, sitting in the middle of the product.

## The shape: shell and core

Draw the request path and put the model in the middle. Everything around it is ordinary code with ordinary guarantees:

1. **Before the model,** code decides what it may see: which records, whose data, how much of it.
2. **The model** proposes. That is its only job.
3. **After the model,** code parses the proposal into a strict type, checks it against the rules of the domain and decides what happens next.
4. **Side effects,** the writes, emails and payments, belong to the shell alone.

The core is allowed to be clever. The shell is not. The shell is the part I can test, type-check and reason about at three in the morning, which is exactly why it owns every decision that matters.

![System architecture diagram showing a Deterministic Shell wrapping a small isolated Probabilistic Core: firm rules or cached approved answers fast-path past the model, while model output passes through Zod safeParse, knownHeads domain validation, a strict Suggestion-to-Entry approval type boundary, manual-entry fallbacks on null or timeout, and a replayable ProposalRecord audit log](/images/blog/shell-and-core-architecture.webp "Fig. 01 · A deterministic shell around a probabilistic core: suggest, never post")

## Parse, never trust

The first line of the shell is a schema. A model's output is text until code proves otherwise, and the proof is a parser, not a hopeful `JSON.parse`:

```ts
import { z } from "zod";

export const Suggestion = z.object({
  transactionId: z.string().uuid(),
  ledgerHead: z.string().min(1).max(120),
  confidence: z.number().min(0).max(1),
  reason: z.string().min(1).max(400),
});

export type Suggestion = z.infer<typeof Suggestion>;

export function readSuggestion(raw: unknown): Suggestion | null {
  const parsed = Suggestion.safeParse(raw);
  if (!parsed.success) return null;
  // The model may only choose from heads this firm actually uses.
  return knownHeads.has(parsed.data.ledgerHead) ? parsed.data : null;
}
```

Two details matter more than they look. A failed parse returns `null`, which the caller has to handle; it never retries forever in the hope of a better answer. And the schema is not the end of validation. A perfectly typed suggestion for a ledger head that does not exist is still wrong, so the domain check runs immediately after the shape check.

## A proposal is not an action

The most important line in SmartLedger's design is a type boundary. The model produces a `Suggestion`. Only a person, or a rule a person wrote, can turn a suggestion into an `Entry`:

```ts
export function approve(suggestion: Suggestion, reviewer: Accountant): Entry {
  return {
    transactionId: suggestion.transactionId,
    ledgerHead: suggestion.ledgerHead,
    approvedBy: reviewer.id,
    approvedAt: new Date(),
    source: "ai-suggestion",
  };
}
```

There is no function that takes a model's output and writes to the books. Not a guarded one, not one behind a flag. The type system makes the unsafe path impossible to write by accident, and code review makes it impossible to write on purpose.

We shortened this to a rule the whole team could repeat: *suggest, never post*. It made review queues the centre of the product rather than an afterthought, and it made every later feature easier to argue about, because the question was always the same: who approves this?

## Confidence is a routing decision

A confidence score is only useful if it changes what the system does. In practice it becomes a routing table: where a proposal goes depends on how sure we are and how expensive it would be to be wrong.

| Proposal | If it's wrong | Route |
| --- | --- | --- |
| High confidence, matches a firm's rule | Cheap to undo | Pre-filled, one click to accept |
| High confidence, no rule agrees | Costly | Review queue |
| Low confidence | Anything | Top of the review queue, flagged |
| Failed to parse | Nothing happened | Manual entry, no suggestion shown |

Two cautions. A model's own sense of certainty is not calibrated. A number it reports about itself is a hint, not a probability. The confidence we route on comes from evidence: agreement with the firm's past corrections, agreement with a rule, and how often suggestions like it were accepted in evaluation. And the route depends on reversibility as much as on confidence. A wrong, easily reversed suggestion is an inconvenience; a wrong irreversible one is an incident.

![Routing matrix mapping evidence-based confidence and reversibility across four routes: pre-filled 1-click accept, standard review queue, flagged top of queue, and manual-entry fallback on parse failure or timeout](/images/blog/shell-confidence-routing.webp "Fig. 02 · Confidence and reversibility as a routing policy across four outcomes")

## Fallbacks are features

If the model is slow, down or rate limited, the product has to keep working. That means designing the path without the model first, then adding the model as an accelerator:

- **A timeout with a budget.** If no proposal arrives in time, the screen shows the work without one. People can always do it by hand; the model makes it faster, never possible.
- **A cheaper rule first.** A large share of transactions match a rule the firm already wrote. Those never need a model at all, which saves money and removes a whole class of surprises.
- **Last good answer.** For anything that repeats, a cached, approved answer is better than a fresh guess.

A model outage at SmartLedger should feel like a slower afternoon, not a broken product. Designing for that from the start cost very little. Retrofitting it would have cost a great deal.

## Record enough to replay

When a suggestion is questioned weeks later, "the model said so" is not an answer. Every proposal is stored with what produced it:

```ts
type ProposalRecord = {
  input: { transactionId: string; contextIds: string[] };
  promptVersion: string; // prompts are versioned like code
  model: string;         // the exact model and version
  output: Suggestion | null;
  decision: "accepted" | "corrected" | "rejected" | "expired";
  decidedBy?: string;
};
```

This record does three jobs. It is the audit trail an accountant can be shown. It is the evaluation set that tells us whether a prompt change helped. And it is how we notice drift, because acceptance rates move before anyone files a complaint.

## The short version

- [x] The model proposes; code decides.
- [x] Output is parsed into a strict type and checked against the domain.
- [x] No path exists from model output to a side effect without approval.
- [x] Confidence drives routing, and reversibility sets the bar.
- [x] The product works, slower, with the model switched off.
- [x] Every proposal can be replayed and explained.

None of this makes the model less useful. It makes it safe to rely on, which is what useful means once real people depend on the result. The core can be as probabilistic as it likes. The shell keeps its promises.

Next in the series: [context is a data problem](/blog/context-is-a-data-problem).
