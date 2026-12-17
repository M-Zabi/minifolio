/** Copy for /contact, in Zabi's voice. */

export const contact = {
  reasons: [
    { id: "role", label: "Full-time role", phrase: "a full-time role" },
    { id: "contract", label: "Contract", phrase: "a contract" },
    { id: "project", label: "Project", phrase: "a project" },
    { id: "hello", label: "Just saying hello", phrase: "nothing in particular, just saying hello" },
  ],
  timelines: ["ASAP", "1–3 months", "Later this year", "Just exploring"],
  steps: [
    { title: "You write", body: "A few honest lines beat a perfect brief." },
    { title: "I read it the same day", body: "Usually within hours during IST working hours." },
    { title: "You get a real reply", body: "Within two working days: questions, a yes, or a kind no." },
  ],
  faq: [
    {
      q: "What roles are you open to?",
      a: "Senior and lead full-stack roles across web, mobile, backend and AI. I'm in Bengaluru and open to remote or hybrid.",
    },
    {
      q: "Do you take contracts and freelance projects?",
      a: "Yes, when the scope is clear. I've built sites and products for clients since 2018, so tell me what you need and by when.",
    },
    {
      q: "Which time zones do you work with?",
      a: "I'm on IST (UTC+5:30), which overlaps with the working day in Europe and the Middle East. With teams further west, we agree the overlap hours up front.",
    },
    {
      q: "What should a first message include?",
      a: "What you're building, where it's stuck and when you need it. A link beats a paragraph. Budget helps, but it isn't required to start talking.",
    },
    {
      q: "Do you sign NDAs?",
      a: "Of course. Send it with your first message and I'll return it signed before we get into details.",
    },
  ],
} as const;

export type ReasonId = (typeof contact.reasons)[number]["id"];
