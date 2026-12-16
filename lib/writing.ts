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
  letter: {
    salutation: "Dear reader,",
    body: [
      "If something here was useful, or wrong, or put words to a thing you already knew, write back. I read every letter and answer as well as I can, if not always quickly.",
      "Disagreements are welcome. Some of the best things I have learned arrived as replies.",
    ],
    signoff: "With thanks,",
  },
} as const;
