---
title: "Context is a data problem"
date: "2026-12-16"
series: "Designing for the AI era"
part: 2
excerpt: "Most disappointing AI features aren't let down by the model. They're let down by what the model was shown. Retrieval, freshness, permissions and provenance are database problems in a new coat."
cover: "/artifacts/cavern-submerged-sanctum.jpg"
coverAlt: "Flooded subterranean vaulted temple with Aztec stepped altars, Indian stone colonnades, an illuminated central obelisk, and Norse knotwork monoliths rising from black mirror water as a lantern-bearing traveler crosses"
plate: "Plate XV · The Submerged Sanctum"
relic: "/artifacts/relic-jormungandr-stela.jpg"
relicAlt: "Fractured monolithic sandstone tablet stitched with hammered iron staples and black obsidian wedges, carved with Norse knotwork, world-serpent coils, lotus chakra, and winged solar disc"
relicCaption: "Relic XII · Knotwork Tablet — pieces bound true across their fractures"
---

The first time an extraction in Parseus came back wrong in a way that mattered, we did what everyone does. We tried a bigger model. Then a better prompt. Neither helped, because the model was not the problem. It had been shown the wrong version of a filing, from an older upload, for the right case. Given that context, its answer was perfectly reasonable.

That was the moment the work changed shape for me. The model is the least controllable part of an AI feature, and also the least likely to be at fault. What it sees is decided by ordinary code reading ordinary data, and that code deserves the same care as any other read path in the system.

## The prompt is a query result

Every prompt a product sends is assembled from data: the instruction, the user's request, and whatever records were retrieved to answer it. I find it useful to treat that assembly exactly like a query:

- **It has a schema.** Which fields go in, in what order, with what labels.
- **It has a budget.** A maximum size, because tokens are latency and money.
- **It has an owner.** Someone is responsible when it returns the wrong rows.
- **It has tests.** Given these records, the context must contain these facts and not those.

Seen this way, "the AI got it wrong" usually becomes a familiar bug report: the query returned stale rows, or too many, or someone else's.

## Permissions travel with the data

The rule I hold most firmly: **never ask the model to respect a permission. Enforce it before the model sees anything.**

Telling a model "only use documents belonging to this firm" in a prompt is not access control. It is a request, and it will be ignored at the worst possible moment. In SmartLedger.AI, every firm's data is isolated at the query layer, and retrieval is no exception. The firm is part of the query, not part of the instructions:

```ts
export async function similarEntries(firmId: string, text: string, limit = 8) {
  const embedding = await embed(text);
  return db.query(
    `select id, description, ledger_head
       from entry_embeddings
      where firm_id = $1                 -- isolation lives here, not in the prompt
      order by embedding <=> $2
      limit $3`,
    [firmId, embedding, limit],
  );
}
```

Three habits follow from that:

1. **Tag every chunk with its owner** when you index it: tenant, user, and any document-level permissions.
2. **Filter in the database,** before ranking, so a cross-tenant row can never make the top eight.
3. **Delete everywhere.** When a customer deletes a document, its embeddings and cached summaries go with it. An index is a copy of the data and inherits all of its obligations.

The same tests that prove one firm cannot read another's books run against retrieval too. A vector index is a database, and leaks from it are leaks.

## An index is a cache

Embeddings are derived data, which makes them a cache, which means they can be stale. Most of the strange answers I have debugged in retrieval came down to that: the source changed and the index did not.

The fix is the one we already know for caches. Store the source version with every chunk, and rebuild on change rather than on a schedule. In OpNex, jobs already moved through an event pipeline that kept the office and the field in sync; adding "re-index this job" as another consumer of the same events was a small change that removed a whole category of wrong answers.

```ts
type Chunk = {
  id: string;
  sourceId: string;
  sourceVersion: number; // compared on read; stale chunks are skipped
  tenantId: string;
  text: string;
  embedding: number[];
};
```

When freshness really matters, check it at read time as well: if a retrieved chunk's version is older than its source, drop it and fetch the source directly. It is slower, and it is right.

## Every answer cites its rows

If a person is going to approve what a model proposes, they need to see why. The cheapest way to provide that is to carry the ids of the retrieved records through the whole path, from the query to the screen.

SmartLedger shows every suggestion with its reason and the similar past entries it learned from. That one decision did more for trust than any accuracy improvement. An accountant who can see "suggested because of these three entries you approved last quarter" can judge the suggestion in seconds, and can spot immediately when the system learned from a mistake.

Provenance also makes failures debuggable. When an answer is wrong, the first question is "what was it shown?" With ids in the record, that question takes one query to answer instead of an afternoon.

![Four-stage context read path diagram showing SQL tenant isolation via WHERE firm_id before vector ranking, sourceVersion freshness checks against stale cached embeddings, rank-trim-and-delimit token budgeting, end-to-end contextIds provenance, cascade deletion across source records and embeddings, and an untrusted-content trust boundary](/images/blog/context-read-path.webp "Fig. 01 · Prompt assembly as a database read path: isolation, freshness, budgets, and provenance")

## Spend the context budget deliberately

A large context window is not free. Every extra token adds latency and cost, and past a point it makes answers worse, because the important fact is buried among things that merely look related.

What has worked for me:

- **Rank, then trim.** Retrieve generously, re-rank, and keep only what earns its place.
- **Structure beats volume.** A clean table of five relevant transactions outperforms twenty raw statement pages.
- **Put stable parts first.** Instructions and reference material that rarely change belong at the start of the prompt, where provider caches can reuse them.
- **Measure the size.** Log tokens per request alongside latency. Budgets that are not measured get spent.

## Evaluate retrieval on its own

When an answer is wrong, there are two very different failures: the right information was never retrieved, or it was retrieved and the model ignored it. Mixing them makes both impossible to fix.

So retrieval has its own evaluation set: questions paired with the records that should come back. It runs in CI next to the end-to-end evaluations, and a change to chunking, embeddings or ranking has to keep recall where it was before it can ship. Most of the quality gains I have seen came from this layer, not from changing models.

![Fault-isolation diagram splitting a wrong AI answer into Failure A at the retrieval layer guarded by a dedicated CI retrieval recall evaluation versus Failure B at the generation layer guarded by an end-to-end extraction evaluation](/images/blog/context-dual-evals.webp "Fig. 02 · Isolating retrieval failures from generation failures with separate CI evaluations")

## Retrieved text is still untrusted

One last property of context that is easy to forget: everything you retrieve was written by someone, and some of it may be written *for the model*. An uploaded invoice can contain a line that reads like an instruction. A support ticket can ask the system to do something on the sender's behalf.

Retrieved content is data. It is quoted, clearly delimited, and never allowed to grant a capability the user did not already have. That matters a little when a model is answering a question. It matters a great deal when it can act, which is where the next note goes.

## The short version

- [x] Context assembly is a read path, with a schema, a budget and tests.
- [x] Permissions are enforced in the query, never in the prompt.
- [x] Every chunk knows its owner and its source version.
- [x] Deletion reaches embeddings and caches too.
- [x] Answers carry the ids of the records behind them.
- [x] Retrieval is evaluated separately from generation.

The model is the part everyone talks about. The data is the part that decides whether it works.

Previously: [a deterministic shell around a probabilistic core](/blog/a-deterministic-shell-around-a-probabilistic-core). Next: [agents are distributed systems](/blog/agents-are-distributed-systems).
