---
title: "Agents are distributed systems"
date: "2026-12-16"
series: "Designing for the AI era"
part: 3
excerpt: "Once a model can call tools, it stops being a feature and becomes a participant in your system. Timeouts, retries, idempotency, least privilege and an audit trail: everything we learned the hard way still applies."
cover: "/artifacts/monolith-leviathan-vessel.jpg"
coverAlt: "Colossal oxidized bronze and basalt sanctuary-vessel fusing a dragon-prow longship keel, stepped sandstone temple spire, winged solar fins, and stabilizer rings drifting over a calm twilight sea"
plate: "Plate IV · The Leviathan Vessel"
relic: "/artifacts/relic-solar-hourglass.jpg"
relicAlt: "Isolated ancient sand-chronometer hourglass framed by hammered iron dragon-serpent pillars, scalloped bronze lotus caps, winged solar waist band with cinnabar traces, and trickling golden sand on an obsidian void"
relicCaption: "Relic XXV · Serpent Chronometer — every run has a finite hour"
---

There is a moment in every agent project when the demo stops being a demo. For me it was watching a step run twice. A tool call timed out, the agent did what any sensible client does and tried again, and the first call had in fact succeeded. Nothing important broke that day. But it was a perfectly ordinary distributed-systems bug, wearing the costume of something new.

That is the thesis of this note. An agent is a loop that reads, decides and calls tools. Each of those calls crosses a boundary, can fail halfway, can be retried and can have effects in the world. We already know how to build systems like that. The mistake is to forget we know.

## Tools are APIs with an unusual client

A tool is an API endpoint whose caller happens to be a model. Design it exactly as you would an endpoint exposed to the internet, because in one important sense it is: its arguments come from text that anyone upstream may have influenced.

So tool contracts are narrow, typed and validated on the server side, never in the prompt:

```ts
export const scheduleFollowUp = defineTool({
  name: "schedule_follow_up",
  input: z.object({
    leadId: z.string().uuid(),
    dueAt: z.coerce.date(),
    channel: z.enum(["call", "email", "visit"]),
    note: z.string().max(500),
  }),
  async run(input, ctx) {
    // The caller's permissions, not the agent's ambitions.
    await ctx.assertCanEdit("lead", input.leadId);
    return followUps.create({ ...input, createdBy: ctx.userId }, { idempotencyKey: ctx.callId });
  },
});
```

Prefer many small, specific tools to a few powerful ones. "Schedule a follow-up for this lead" is easy to validate, authorise and undo. "Run this SQL" is none of those things.

## Least privilege, per task

An agent should never hold more authority than the person it acts for, and usually much less. Take an assistant in a CRM that drafts follow-ups. It needs to read one rep's own leads and create drafts. It should not be able to send anything or see another team's pipeline, and the way to be sure is to run it with credentials that simply do not allow it.

The practical rules:

- **Scope credentials to the task,** not to the agent. A run that summarises gets read-only access.
- **Separate read tools from write tools,** and grant writes only when the task needs them.
- **Use short-lived tokens** issued per run, so a leaked one expires before it matters.
- **Check authorisation inside every tool,** on every call, as if the agent were a stranger. It is.

## Make every action idempotent

Retries are not an edge case; they are the normal behaviour of every client, including models. A tool that is not idempotent will eventually do its job twice.

The fix is the one payments engineers have used for years: every call carries a key, and the handler records the result against it.

```ts
export async function once<T>(key: string, work: () => Promise<T>): Promise<T> {
  const previous = await results.get(key);
  if (previous) return previous as T;    // a retry gets the first answer back
  const result = await work();
  await results.put(key, result, { ttlDays: 7 });
  return result;
}
```

The key should identify the *intent*, not the attempt: the run, the step and the tool together. That way a retried step is recognised however many times the model tries.

## Budgets and timeouts

A loop that has no reason to stop will not stop. Every agent run I ship has explicit limits, checked by code outside the model:

- **Steps:** a maximum number of tool calls per run.
- **Time:** a wall-clock deadline for the whole run, and a timeout on each call.
- **Money:** a token budget, with the run halted, not throttled, when it is spent.
- **Repetition:** the same tool with the same arguments twice in a row is a stop condition, not a strategy.

When a budget runs out, the run ends in a known state with a clear message, and a person picks it up. A budget is not a failure of the agent. It is the agent behaving like a well-run service.

## Durable workflows, not long prompts

A multi-step task should not live only in a conversation history. If the process restarts, the history is gone, and so is any idea of which steps already happened.

The state of a run belongs in storage: a workflow record with each step, its inputs, its result and its status. The model decides the next step; the workflow engine records it, executes it and checkpoints it. If anything crashes, the run resumes from the last completed step instead of starting over and repeating side effects.

This is also where people fit in naturally. "Waiting for approval" is just another state in the workflow, one that can last a minute or a week without holding anything open.

![Durable agent execution loop diagram showing external code limits on steps, deadlines, tokens, and repetition above a four-stage checkpointed workflow: stored durable state, scoped tool proposal, server-side Zod validation plus per-call authorization plus intent-keyed idempotency, world effects or approval pauses, and a correlated run trace](/images/blog/agents-durable-workflow.webp "Fig. 01 · The durable agent execution loop: checkpointed state, budgets, idempotent tools, and full traces")

## People at the irreversible edges

Not every action needs a human. The ones that cannot be undone, or that leave the system, do. I classify every tool before it ships:

| Action | Example | Approval |
| --- | --- | --- |
| Read | Look up a lead, summarise a job | None |
| Reversible write | Create a draft, add a tag | None, but logged and undoable |
| Leaves the system | Send an email, call a webhook | A person confirms |
| Irreversible | Delete records, move money | A person confirms, with the details shown |

The confirmation shows exactly what will happen: the recipient, the amount, the records. A button that says "Approve agent action" teaches people to click without reading.

## Prompt injection is a security boundary

In the previous note I argued that retrieved text is untrusted. With tools, that stops being a quality issue and becomes a security one. A document the agent reads can contain instructions aimed at it, and if the agent can send email, an attacker now has a way to send email.

You cannot filter your way out of this; there is no reliable way to recognise every malicious instruction. The defence is architectural:

- **Content never grants capability.** What an agent may do is decided by the user and the task, before it reads anything.
- **Keep untrusted content away from powerful tools.** A run that processes inbound documents does not also hold the tool that sends outbound messages.
- **Allow-list destinations.** Outbound requests go only to known domains; anything else is refused by code, not by judgement.
- **Make exfiltration visible.** Actions that move data out of the system always reach a person first, which is the table above doing its job.

![Two-part security diagram pairing four tool approval tiers—Read, Reversible write, Leaves the system, and Irreversible—with an architectural prompt-injection boundary enforcing capability isolation, split tools, code allow-lists, and human approval before outbound exfiltration](/images/blog/agents-security-boundary.webp "Fig. 02 · Tool approval tiers and capability isolation against prompt injection")

## Observe everything

When an agent does something surprising, you need to know exactly what it saw and did. Every run produces a trace: the prompts sent, the tools called, their arguments, their results, the tokens spent and the time taken, all linked by one run id.

Traces are how bugs get fixed, how costs get understood and how evaluations get written. They are also the audit trail: when someone asks why the system did something, the answer is a record, not a guess.

## The short version

- [x] Tools are narrow, typed and authorised on every call.
- [x] Credentials are scoped to the task and expire with the run.
- [x] Every action is idempotent, keyed by intent.
- [x] Steps, time, tokens and repetition all have limits enforced by code.
- [x] Run state lives in a durable workflow, not in a prompt.
- [x] People approve anything that leaves the system or cannot be undone.
- [x] What an agent reads can never change what it is allowed to do.
- [x] Every run leaves a trace you can replay.

The agent is new. The failure modes are not. Timeouts, retries, partial failure, authority and audit have been the substance of good engineering for decades, and they are the substance of agents too. The teams that remember this will ship agents people can trust; the rest will relearn it one incident at a time.

Previously: [context is a data problem](/blog/context-is-a-data-problem). From the start: [a deterministic shell around a probabilistic core](/blog/a-deterministic-shell-around-a-probabilistic-core).
