/**
 * Voice and copy for the writing pages (/blog). Edit freely; the pages read everything from here.
 * Written in Zabi's voice as a starting point.
 */

export const writing = {
  eyebrow: "Writing",
  /** Wrap words in *asterisks* for the italic, proof-marked emphasis. */
  title: "Notes, *written slowly.*",
  lead: "Essays on building software with care: the craft, the tools, and the quiet work of thinking clearly. Lately, about working with AI and designing the systems it lives in.",
  epigraph: {
    text: "I write to find out what I think, then rewrite until it is true.",
    attribution: "A note in the margin",
  },
  /** The series featured on /blog, newest first; each name must match a post's `series` frontmatter. */
  series: [
    {
      name: "Designing for the AI era",
      blurb:
        "Three notes on system design when part of the system is a model: a deterministic shell around a probabilistic core, context as a data problem, and agents as distributed systems.",
    },
    {
      name: "Working with AI",
      blurb:
        "Three notes on bringing models and agents into the whole software workflow: how a day is shaped, how trust is earned, and how AI reaches the product people use.",
    },
  ],
  /** A short verse on drafting, revealed a line at a time. Stanzas are arrays of lines. */
  verse: {
    title: "On drafts",
    stanzas: [
      ["I write the way I build:", "one honest line, then the next,", "checking each against the light."],
      ["Most drafts are scaffolding.", "A few become the house.", "I keep them all; the first ones", "taught me where the walls should go."],
    ],
  },
  /** A letter that closes the writing pages. Each paragraph should stay short: the sheet is ruled. */
  letter: {
    salutation: "To whoever finds this,",
    body: [
      "These essays began as questions I could not put down. If one reached you at the right moment, if it was useful, or wrong, or gave words to something you already knew, write back. A thought left unanswered is only half finished.",
      "The tools will keep changing. What we choose to build with them is still ours to answer for. Disagree with me: certainty is the first thing this work takes from you, and some of the truest things I know arrived as replies.",
      "I read every letter. The answer may take time. It will come.",
    ],
    signoff: "Hold the line,",
  },
} as const;
