---
title: "From the editor to the product"
date: "2026-12-09"
series: "Working with AI"
part: 3
excerpt: "Using AI to build software is one craft; building AI into software is another. Notes from putting language models into a CRM that real people depend on."
cover: "/artifacts/city-sunken-citadel.jpg"
coverAlt: "Vast terraced golden-sandstone ancient citadel with ribbed temple domes, gabled watch-spires, crimson autumn trees, and a lone hooded figure steering a dragon-prowed boat across misty canal waters"
plate: "Plate III · The Sunken Citadel"
relic: "/artifacts/relic-sovereign-helm.jpg"
relicAlt: "Ceremonial blackened iron spectacle-helm inlaid with turquoise-obsidian mosaic, hammered gold solar disc, and brass temple-spire crest on a dark void"
relicCaption: "Relic XIII · Scholar-King’s Helm — judgement worn before the crowd"
---

The first two notes in this series were about AI in my editor: how it shapes a working day, and how tests keep it honest. This one is about the other side, when the model is no longer helping me build the product but is *part* of the product, answering to people who never asked to talk to a machine.

That shift changes everything about how careful you have to be. In the editor, a wrong suggestion costs me a minute. In a product, a wrong answer costs someone else their afternoon, or their trust.

## Start with a job, not a model

The worst AI features I have seen started with "we should add AI". The good ones started with a job somebody hated doing.

In a CRM for field sales and support teams, the jobs are easy to find if you sit with the people using it. Reps spend the evening writing up visits from scribbled notes. Support agents read the same ten kinds of ticket all day and route them by hand. Managers export everything to a spreadsheet to find the one account that is quietly slipping away.

So the features we built were narrow on purpose:

- **Drafting, not sending.** The model turns a rep's rough notes into a clean visit summary and suggested follow-ups. The rep edits and saves.
- **Triage, not answering.** Incoming tickets get a suggested category, priority and draft reply. An agent approves, edits or discards it.
- **Pointing, not deciding.** A weekly digest flags accounts whose activity has dropped, with the evidence attached.

Each one saves a person real time. None of them takes a decision away from that person.

![Three narrow CRM AI workflow lanes—Drafting not sending, Triage not answering, and Pointing not deciding—separated from permanent state by a vermilion Human Approval Gate with Accept, Edit, and Discard controls](/images/blog/product-crm-workflows.webp "Fig. 01 · Three narrow CRM workflows separated by the human approval gate")

## Keep a human in the loop, on purpose

"Human in the loop" can be a slogan or a design. I try to make it a design.

That means the interface shows what the model produced *and* what it was given, so a person can see why a draft says what it says. It means every suggestion is one keystroke to accept and one to reject, and rejection is never punished with extra work. It means the model never writes directly to anything permanent: it proposes, a person disposes.

It also means measuring the loop. If people accept ninety-five percent of triage suggestions without edits, that category might be ready for more automation. If they rewrite most drafts, the feature is costing time, not saving it, however clever it looks in a demo.

## Evaluations are the test suite for language

You cannot unit-test a sentence. You can, however, build an evaluation set, and it plays the same role a test suite plays for code: it tells you whether a change made things better or worse before your users do.

Ours started small, with a few hundred real, anonymised examples and the answer a careful human gave for each:

```ts
type TriageCase = {
  ticket: string;
  expected: { category: "billing" | "bug" | "access" | "how-to"; priority: 1 | 2 | 3 };
  notes?: string; // why a human chose this, for the hard ones
};

// Run on every prompt or model change, in CI, like any other test.
const score = await evaluate(triageCases, { prompt: "triage@v14", model });
assert(score.category >= 0.92, "triage category accuracy regressed");
```

Every change to a prompt, a model version or the surrounding code runs against that set in CI. Prompts are versioned like code. A model upgrade is a pull request with a before-and-after score, not a setting someone flips on a Tuesday.

The evaluation set grows from production. Whenever a person corrects a suggestion in an interesting way, that case becomes a candidate for the set. Over time it turns into the most honest description we have of what "good" means.

## Budgets: latency, cost and failure

A language model is a remote dependency that is slow, expensive and occasionally wrong. Treat it like one.

**Latency.** Anything a person waits on gets a budget and a timeout. Triage runs in the background when a ticket arrives, through a queue on AWS, so nobody watches a spinner. Drafting streams, so the first words appear quickly even when the whole draft takes a few seconds.

**Cost.** Every call is metered per feature and per tenant. Cheap models do the easy, high-volume work; larger ones are reserved for the cases that need them. Identical requests are cached. A feature without a cost ceiling is a feature waiting to become an incident.

**Failure.** The model will time out, return nonsense or be unavailable. Every AI feature in the product has a non-AI fallback, usually the way the job was done before. Outputs are validated against a schema before anything is shown, and anything that fails validation is dropped quietly rather than shown confidently.

## Watch it in production

Shipping is the start of the work, not the end. For every AI feature we log, with care for privacy, which prompt version ran, which model answered, how long it took, what it cost, and what the person did next: accepted, edited or discarded.

That last signal is the one that matters. Accuracy on an evaluation set tells you the model is capable. Acceptance in production tells you it is *useful*. When the two disagree, production wins, and the evaluation set has a gap to fill.

![Production AI architecture and continuous evaluation flywheel connecting CRM events, metered model execution with caching and tiering, a strict schema validation gate with a quiet non-AI fallback, Human-in-the-Loop Accept/Edit/Discard UI, privacy-safe telemetry, and a CI evaluation suite gating versioned prompt pull requests](/images/blog/product-eval-flywheel.webp "Fig. 02 · Production budgets, quiet fallbacks, and the continuous evaluation flywheel")

## The quiet part

There is a temptation, building with these tools, to let the cleverness become the point. It is not. The point is still the rep who gets home an hour earlier, and the support agent who stops reading the same ticket a hundred times.

I trained as an engineer before I wrote software for a living, and the discipline I keep reaching for is an old one: measure before you believe, design for failure, and remember who the system is for. Language models do not change that. They just make it matter more, because they are so good at sounding right.

So I build them in the way I would want them built for me. Narrow, measured, reversible, and always with a person who can say no.

This is the last of three notes. If you have read this far, thank you. The [first](/blog/the-shape-of-an-ai-native-day) and [second](/blog/trust-but-run-the-tests) are waiting if you missed them, and I would love to hear how you work. What these notes leave out, how to design the systems themselves, is the subject of the next series, starting with [a deterministic shell around a probabilistic core](/blog/a-deterministic-shell-around-a-probabilistic-core).
