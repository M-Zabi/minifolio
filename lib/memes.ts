/**
 * Developer memes for the 404 page, one shown at random. Original jokes in classic meme formats,
 * drawn as cards, so there are no borrowed photos to license.
 *
 * To add a picture meme, use { format: "image", src: "/memes/your-file.png", alt: "…" } and put the
 * file in public/memes. Only add images you made or have the rights to publish.
 */
export type Meme =
  | { format: "approve"; no: string; yes: string }
  | { format: "expectation"; expectation: string; reality: string }
  | { format: "buttons"; left: string; right: string; caption: string }
  | { format: "nobody"; me: string }
  | { format: "brain"; steps: [string, string, string, string] }
  | { format: "chart"; title: string; bars: { label: string; value: number }[] }
  | { format: "terminal"; lines: string[] }
  | { format: "sign"; text: string }
  | { format: "starter"; title: string; items: string[] }
  | { format: "fine"; text: string }
  | { format: "feature"; thing: string }
  | { format: "dialog"; lines: { who: string; says: string }[] }
  | { format: "image"; src: string; alt: string; width: number; height: number; credit?: string };

export const memes: Meme[] = [
  { format: "approve", no: "Reading the error message", yes: "Pasting it into a search bar and hoping" },
  { format: "approve", no: "Writing the documentation", yes: "Explaining it again in every stand-up" },
  { format: "approve", no: "Fixing the flaky test", yes: "Re-running CI until it goes green" },
  { format: "approve", no: "A clear, descriptive name", yes: "data2_final_FINAL_v3" },
  { format: "approve", no: "Small, focused pull requests", yes: "“Refactor + feature + tabs to spaces” (4,812 files changed)" },
  { format: "approve", no: 'console.log("here")', yes: 'console.log("here 2")' },

  { format: "expectation", expectation: "A quick five-minute fix", reality: "Rewrote the auth layer, learned a new language and questioned my career" },
  { format: "expectation", expectation: "Deploy at 5:59 pm on a Friday", reality: "Spend the weekend getting to know the logs personally" },
  { format: "expectation", expectation: "The AI will write all the code", reality: "I now review four thousand lines of very confident code" },
  { format: "expectation", expectation: "This page exists", reality: "You are reading a meme on a 404" },

  { format: "buttons", left: "Fix the bug properly", right: "Add a setTimeout", caption: "Me at 6:58 pm" },
  { format: "buttons", left: "Write the tests first", right: "Ship it and see", caption: "Every sprint planning" },
  { format: "buttons", left: "Update the dependencies", right: "Keep the project working", caption: "Mondays" },
  { format: "buttons", left: "Ask the senior dev", right: "Lose three more hours alone", caption: "Junior me, every week" },

  { format: "nobody", me: "Opening 37 tabs to understand one regex" },
  { format: "nobody", me: "Renaming a variable for the fourth time before writing any logic" },
  { format: "nobody", me: "Starting a new side project instead of finishing the last one" },
  { format: "nobody", me: "Redesigning my portfolio for the eleventh time" },

  {
    format: "brain",
    steps: ["Fixing the bug", "Writing a test for the bug", "Writing a test that fails before the fix", "Asking why the design allowed the bug at all"],
  },
  {
    format: "brain",
    steps: ['git commit -m "fix"', 'git commit -m "fix bug"', 'git commit -m "Fix null check in invoice totals"', "A message your future self thanks you for"],
  },
  {
    format: "brain",
    steps: ["Using AI to write the code", "Using AI to write the tests", "Using AI to review the code it wrote", "Reading the code anyway"],
  },

  {
    format: "chart",
    title: "Where my day actually goes",
    bars: [
      { label: "Writing code", value: 15 },
      { label: "Reading code", value: 30 },
      { label: "Naming things", value: 20 },
      { label: "Waiting for CI", value: 35 },
    ],
  },
  {
    format: "chart",
    title: "Confidence in my estimate",
    bars: [
      { label: "Sprint planning", value: 95 },
      { label: "Day two", value: 70 },
      { label: "Day five", value: 30 },
      { label: "Demo day", value: 5 },
    ],
  },
  {
    format: "chart",
    title: "Lines of code",
    bars: [
      { label: "Before the refactor", value: 60 },
      { label: "After the refactor", value: 25 },
      { label: "After the “quick” fix", value: 100 },
    ],
  },

  { format: "terminal", lines: ["$ npm install", "added 1,487 packages in 2m", "63 vulnerabilities (12 moderate, 51 high)", "$ # it’s a to-do app"] },
  { format: "terminal", lines: ["$ git push --force", "+ 3f2a1c9...8b7d4e2 main -> main (forced update)", "$ # the whole team, in unison:", "who did that?"] },
  { format: "terminal", lines: ["$ curl /this-page", "404 Not Found", "$ curl /this-page --please", "404 Not Found, but politely"] },

  { format: "sign", text: "Every bug is a missing test." },
  { format: "sign", text: "The best code is the code you didn’t have to write." },

  {
    format: "starter",
    title: "Senior developer starter pack",
    items: ["“It depends”", "Deletes more code than they write", "Actually reads the docs", "Cold coffee", "Asks “why?” three times", "Calm during incidents"],
  },
  {
    format: "starter",
    title: "Friday deploy starter pack",
    items: ["A rollback plan (theoretical)", "Monitoring tab open", "Phone face up", "“It’s just CSS”", "Weekend plans (pending)", "Unearned confidence"],
  },

  { format: "fine", text: "Production is down, but staging is lovely this time of year." },
  { format: "fine", text: "The page is missing, CI is red and it’s Friday." },

  { format: "feature", thing: "This 404 page" },

  {
    format: "dialog",
    lines: [
      { who: "Me", says: "It works on my machine." },
      { who: "Ops", says: "Great. Then we’ll ship your machine." },
      { who: "Docker", says: "Say no more." },
    ],
  },

  {
    format: "image",
    src: "/memes/meme-404-cartographer.webp",
    width: 1200,
    height: 900,
    alt: "Editorial comic: Me: Checking where that link went — a bearded software engineer holding coffee and an unrolled parchment map with a jagged hole through the center stamped 404 in red",
    credit: "Original editorial illustration · 404 archive",
  },
  {
    format: "image",
    src: "/memes/meme-friday-deploy.webp",
    width: 1200,
    height: 900,
    alt: "Editorial comic: Friday 5:59 PM deploy (tests green, rollback ready) — a calm engineer sipping steaming coffee beside a brass clock at 5:59 looking out at a viaduct bridge lit with green signal lanterns",
    credit: "Original editorial illustration · CI/CD field notes",
  },
  {
    format: "image",
    src: "/memes/meme-fullstack-yes.webp",
    width: 1280,
    height: 720,
    alt: "Editorial comic: Recruiter: Are you frontend or backend? Me: Yes — a bearded engineer crossing a sandstone viaduct carrying stacked trunks labelled Mobile Apps, CRM & APIs, AWS + Terraform, CI/CD, and AI Agents",
    credit: "Original editorial illustration · Full-stack spectrum",
  },
];
