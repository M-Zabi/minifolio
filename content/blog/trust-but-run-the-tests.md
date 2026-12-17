---
title: "Trust, but run the tests"
date: "2026-11-11"
series: "Working with AI"
part: 2
excerpt: "AI writes code quickly, and wrongly, in roughly equal measure. Types, tests, CI and small pull requests are how I turn that speed into software I would put my name to."
cover: "/artifacts/monolith-sky-ring.jpg"
coverAlt: "Colossal ancient stone, iron, and corroded bronze celestial ring-engine levitating horizontally over a misty dark lagoon under storm clouds pierced by golden sunlight"
plate: "Plate II · The Sky Ring"
relic: "/artifacts/relic-serpent-stela.jpg"
relicAlt: "Fractured golden-sandstone ancient stela bound by iron clamps and black obsidian shards, carved with a coiled feathered serpent around a lotus medallion"
relicCaption: "Relic XI · Feathered Stela — iron clamps holding fractured stone true"
---

The first time an agent opened a pull request for me that I genuinely could not fault, I felt two things at once. Delight, because it was good. And a small, cold worry, because I had almost not read it carefully.

That worry is the subject of this note. AI makes producing code nearly free. It does not make *correct* code free, and the distance between the two is where the real work now lives. Over the last couple of years I have built a set of habits that let me move at the speed of the machine without lowering the bar. None of them are new. All of them matter more than they used to.

## Speed is not the same as progress

A model will happily generate three hundred lines that compile, read well and do almost the right thing. *Almost* is the dangerous part. A human who writes a subtle bug usually leaves clues: hesitation in the code, a comment that says "not sure about this". Generated code is uniformly confident. The wrong parts look exactly like the right parts.

So I stopped asking "does this look right?" and started asking "what would tell me it is wrong?" The answers are boring, and that is the point: types, tests, pipelines, and a reviewer who reads slowly.

## Types are the first reviewer

TypeScript does more of my code review than any person does, and with generated code it earns its keep twice. A precise type is a contract the model has to satisfy before I ever see the change. The tighter the contract, the less room there is to be plausibly wrong.

I keep the contracts that matter in one place, shared by the API, the web app and the mobile app, and I validate at every boundary where data crosses from the outside world:

```ts
import { z } from "zod";

export const FollowUp = z.object({
  id: z.string().uuid(),
  leadId: z.string().uuid(),
  dueAt: z.coerce.date(),
  channel: z.enum(["call", "email", "visit"]),
  note: z.string().max(2000).optional(),
});

export type FollowUp = z.infer<typeof FollowUp>;
```

When an agent changes the server, the mobile app stops compiling if the shapes drift apart. That error message is worth more than any amount of reassurance in a pull request description.

## Tests before the change, not after

The most useful single habit: ask for the failing test first. Before an agent touches the implementation, I want a test that describes the behaviour I asked for and fails for the right reason. Then the change has something to be held against.

This flips the usual worry. I no longer have to judge whether three hundred generated lines are correct by reading them. I judge whether a forty-line test describes what I want, which is a much smaller and much more human question, and I let the test judge the rest.

A few rules I keep for tests written with AI:

- **Read every assertion.** Generated tests love to assert that the code does what the code does. A test that cannot fail is decoration.
- **Prefer behaviour to structure.** Test what the user would notice, not which function was called.
- **Keep the end-to-end paths few and sacred.** A handful of Playwright journeys (sign in, create a lead, schedule a follow-up, pay) run on every change. If one breaks, nothing ships.

## Small pull requests, slow reading

Agents do not get tired, so they will happily produce a pull request too big for any human to review honestly. I do not let them. One concern per pull request, a few hundred lines at most, and a description that says what changed and how it was verified.

Then I read it the slow way. Not skimming for style, but asking of each change: *why is this here, and what would break if it were wrong?* I keep a short written rubric for review, the same one I share with the engineers I mentor, so the bar does not depend on my mood:

1. Does it do what the brief asked, and nothing else?
2. Are the boundaries respected: no new dependencies, no surprise permissions, no secrets?
3. Would I understand this code in six months without the conversation that produced it?
4. Is there a test that would fail if this were wrong?

Most generated pull requests pass three of the four on the first try. The fourth is where the bugs hide.

## CI as the honest friend

A pipeline is the one reviewer that never gets tired, never feels rushed on a Friday and never trusts anyone. Every change, mine or a model's, goes through the same gates on GitHub Actions:

- type-check and lint, in parallel;
- unit and integration tests, sharded and cached so they finish in minutes;
- the end-to-end journeys against a preview environment;
- a build of the infrastructure plan, so a Terraform change shows its blast radius before it is applied.

Fast matters here. A pipeline that takes twenty minutes gets skipped; one that takes seven gets respected. Making CI quick was some of the most valuable work I have done, precisely because it made the honest answer the convenient one.

![Four-gate verification funnel showing an AI-drafted change passing through Shared Zod and TypeScript contracts, Failing Test First, Slow Human Review, and 7-minute GitHub Actions CI before merging on evidence, with a fail-fast feedback loop back to the agent](/images/blog/trust-verification-pipeline.webp "Fig. 01 · Four gates from fast draft to trusted merge, with fail-fast loops back to the agent")

## When the agent goes hunting

Verification is not only defence. Some of my favourite uses of AI sit on this side of the line:

- **Regression hunts.** Give an agent a failing test and a range of commits and let it bisect, read the diffs and explain the culprit.
- **Flaky tests.** Run a suite fifty times, collect the failures, and ask what the flaky ones have in common. Usually it is time, order or the network.
- **Log reading.** Paste a production stack trace and the relevant code and ask for three hypotheses ranked by likelihood. It is right more often than I expected, and fast even when it is wrong.

The machine is good at searching. I am still the one who decides what was found.

![Symmetrical verification diagram placing AI as Drafter on the left and AI as Investigator on the right—handling regression bisects, flaky-test clustering, and ranked log hypotheses—separated by deterministic checks and human judgement in the center](/images/blog/trust-both-sides.webp "Fig. 02 · AI working on both sides of the verification line, with tests and human judgement holding the center")

## A short checklist

If you take one thing from this note, take this:

- [x] The contract is typed and shared.
- [x] The failing test came first.
- [x] The pull request does one thing.
- [x] I read every line, slowly.
- [x] CI passed, and CI is fast enough to respect.

None of this is about distrusting AI. It is about trusting *evidence*, which is the only kind of trust that scales. The machine can be as fast as it likes. The tests set the pace.

Previously: [the shape of an AI-native day](/blog/the-shape-of-an-ai-native-day). Next: [from the editor to the product](/blog/from-the-editor-to-the-product).
