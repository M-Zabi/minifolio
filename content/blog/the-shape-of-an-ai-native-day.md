---
title: "The shape of an AI-native day"
date: "2026-10-14"
series: "Working with AI"
part: 1
excerpt: "How I fold models and agents into every stage of building software, from the first question to the last deploy, and the parts I keep for myself."
cover: "/artifacts/cavern-celestial-orrery.jpg"
coverAlt: "Lone explorer on a dark wet volcanic-basalt ledge overlooking a subterranean waterfall abyss toward sunlit mossy ruins where a floating golden celestial orrery hovers inside a piercing god-ray"
plate: "Plate XIV · The Celestial Orrery"
relic: "/artifacts/relic-sun-astrolabe.jpg"
relicAlt: "Antique bronze and bog-iron celestial astrolabe with carved runes, stepped temple-finial prongs, and a cracked black obsidian sphere banded in gold"
relicCaption: "Relic VII · Shikhara Astrolabe — an instrument sharpens judgement"
---

People ask whether AI writes my code now. The honest answer is: some of it, most days, and never without me. The more useful answer is that it has changed the *shape* of a working day more than the amount of code in it. The hours have moved. Less typing, more thinking. Less searching, more deciding.

This is the first of three notes on how I work with AI. This one is the overview: a day, stage by stage, from the first question to the last deploy. The second is about trust, and the tests that earn it. The third is about building AI into products people depend on.

## Start with the question, not the code

Every piece of software I have shipped started as somebody's sentence. *Sales reps keep losing track of follow-ups.* *The dashboard is slow on Mondays.* *We need the app in the store before the conference.* The sentence is never the specification, and the gap between them is where most projects quietly fail.

So the first thing I do with a model is not ask it for code. I ask it to argue with me. I paste in the sentence, what I know about the system, and the constraints, and I ask what I am missing: the edge cases, the users I forgot, the reasons this might be the wrong thing to build. It is a patient sparring partner. It does not get tired of "but what if", and it is not shy about obvious questions I would feel silly asking a colleague.

Most of what it says I already knew. Every so often it names the thing I did not, and that one line pays for the whole conversation.

## Frame: the brief I wish I had been given

Before any code, I write a short brief. It used to live in my head; now it lives in a file next to the code, because it is the most useful thing I can hand to an agent, and to the next human.

A good brief is small:

- **The job.** One paragraph on what changes for the user when this ships.
- **The boundaries.** Which files, services and tables are in play, and which are off limits.
- **The contract.** The types, endpoints or events that must not break.
- **Done means.** The tests that must pass, and the ones that must be written.

Writing it is slower than starting to type. It is also the moment the work becomes clear to me, which is why I have never managed to delegate it. A model can help me tighten the language. It cannot decide what I actually want.

## Draft: letting the machine type

With a brief in hand, drafting is where AI earns its keep. I hand an agent the brief and the relevant code and let it propose a change: the migration, the endpoint, the screen, the first pass of tests. On a good day it gets me eighty percent of the way in a fraction of the time. On a bad day it gets me a confident, plausible, wrong answer in a fraction of the time, which is still useful, because now I know what wrong looks like.

A few habits make drafting go well:

1. **Small scopes.** One concern per request. An agent asked to "add notifications" will touch twelve files. An agent asked to "add the `notification_preferences` table and its migration" will touch two, and I can read both.
2. **Real context, not vibes.** I point it at the actual types and the actual conventions in the codebase. Generated code that matches the house style is code I can review in minutes rather than hours.
3. **Ask for the test first.** If the agent writes the failing test before the change, I have something to hold the change against. More on that in the next note.

The machine types. I still have to mean it.

## Verify: the tests decide

Here is the rule I hold to without exception: generated code earns no more trust than code from a stranger. It goes through the same compiler, the same linters, the same tests and the same review as anything else, and if it is touching something that matters, a stricter one.

This is less of a burden than it sounds, because AI is also good at verification. It will write the property test I was too lazy to write, read a stack trace faster than I can, and bisect a regression across forty commits while I make tea. The trick is to let it work on both sides of the line, and to let the tests, not the model and not me in a hurry, decide what ships.

## Decide: what stays human

There are things I do not hand over, and the list has not shrunk:

- **What to build,** and more often what not to.
- **Architecture.** Where the seams go, what is allowed to know about what, which trade-off we are choosing and why.
- **Anything irreversible.** Production data, money, permissions, deleted things.
- **Taste.** Whether the screen feels right, whether the name is honest, whether the error message is kind.
- **The final read.** Every line that merges, I have read.

None of this is AI scepticism. It is the same division of labour I would want with any very fast, very well-read collaborator who has never met our users.

![Diagram of the five-stage AI-native loop showing Question, Frame, Draft, Verify, and Decide across a Human Judgement lane and a Models & Tests lane, with a red re-draft loop whenever verification fails](/images/blog/ai-native-day-loop.webp "Fig. 01 · The five-stage AI-native loop from rough sentence to owned merge")

## Across the whole workflow

I build across the whole spectrum, from mobile apps to the AWS account underneath them, so AI shows up at every stage. Roughly:

| Stage | Where AI helps | What I keep |
| --- | --- | --- |
| Requirements | Questions, edge cases, user stories | Choosing the problem |
| Design | Alternatives, prior art, diagrams | The trade-off |
| Build | Drafts, migrations, boilerplate | Boundaries and review |
| Test | Cases, fixtures, flaky-test hunts | What "done" means |
| Infrastructure | Terraform drafts, IAM explanations | Anything with blast radius |
| Release | Changelogs, release notes | The go or no-go |
| Support | Log reading, triage, first replies | The apology, when one is due |

The table is tidy; real days are not. But the pattern holds. AI widens what one engineer can carry. It does not change who is responsible for carrying it.

## What changed, and what did not

What changed: I spend far less time on the mechanical middle of the work and far more on its two ends, understanding the problem and judging the result. I explore more options before committing, because exploring is cheap now. I write more tests, because writing them is cheap now too.

![Proportional comparison of a traditional engineering day versus an AI-native day, illustrating how the mechanical middle shrinks while problem framing and verification expand](/images/blog/ai-native-hours-shift.webp "Fig. 02 · How the hours moved: the mechanical middle shrinks while framing and judgement expand")

What did not change: software is still made of decisions, and somebody still has to make them and answer for them. The craft is still the craft. If anything, the bar has moved up. When anyone can produce a plausible change in a minute, the value is in knowing which change is right.

I studied electronics before I wrote software for a living, and there is an old lesson there I keep coming back to. A better instrument does not make you a better engineer. It makes your judgement matter faster.

Next: [trust, and the tests that earn it](/blog/trust-but-run-the-tests).
