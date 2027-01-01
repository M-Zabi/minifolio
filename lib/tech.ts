import { resume } from "@/lib/resume";
import { stackGroups, type StackGroup, type StackItem } from "@/lib/stack";

/**
 * How each tool earned its place: shown in the sheet that opens from a stack chip.
 * Keyed by the ids in lib/stack.ts. Written in Zabi's voice; edit freely.
 */
export type TechNote = {
  /** One line: what the tool is to me. */
  role: string;
  /** How it helped reach a software goal. */
  story: string;
  /** Concrete things it made possible. */
  wins: string[];
  /** Extra names it goes by in résumé stacks ("OpenAI API" for LLM APIs). */
  aliases?: string[];
};

export const techNotes: Record<string, TechNote> = {
  ts: {
    role: "The language everything else is typed in",
    story:
      "TypeScript turned whole categories of bugs into compile errors. Sharing types between the API, the web app and the mobile app means a renamed field breaks the build, not production, and it gives AI tools a precise contract to work against.",
    wins: [
      "Typed API contracts shared by web, mobile and backend",
      "Refactors across a monorepo in an afternoon, not a sprint",
      "Generated code that has to satisfy the compiler before it reaches review",
    ],
  },
  js: {
    role: "Where it started on the web",
    story:
      "Plain JavaScript taught me how the browser really behaves: the event loop, the DOM, the network. It still runs the scripts, build tooling and quick prototypes where a type system would be ceremony.",
    wins: ["Glue scripts and build tooling", "Fast prototypes to test an idea before committing to it"],
  },
  php: {
    role: "The first production language",
    story:
      "PHP shipped my first real client work: server-rendered apps where I set up the server, designed the schema and wrote every page. It taught me to deliver whole products, and it still earns its keep through Laravel.",
    wins: ["Early client ordering sites and storefronts", "Business back ends through Laravel"],
  },
  python: {
    role: "Automation, data and AI glue",
    story:
      "Python is where I reach for when a job is mostly data: migration scripts, one-off analyses, evaluation harnesses for LLM features. The AI ecosystem lives here, so most of my model experiments start in a notebook.",
    wins: ["Data migrations and clean-up scripts", "Evaluation harnesses for LLM features", "Quick analyses that settle an argument with numbers"],
  },
  go: {
    role: "Small, fast services",
    story:
      "Go is my choice for small network services and CLIs that need to be fast, boring and easy to deploy as a single binary. It taught me to value simple concurrency and explicit errors.",
    wins: ["Lightweight internal services and CLIs", "Single-binary tools that are trivial to ship"],
  },
  react: {
    role: "How interfaces get built",
    story:
      "React made UI a function of state, which is how I think about products anyway. Most of the web interfaces I have shipped, dashboards to CRMs, are React, and the same mental model carries straight into React Native.",
    wins: ["CRM dashboards and admin tools", "A component model shared between web and mobile"],
  },
  next: {
    role: "The web framework for products",
    story:
      "Next.js lets one codebase cover marketing pages, authenticated apps and APIs, with server rendering where it counts. Moving a customer dashboard to the App Router was one of the clearest performance wins I have shipped.",
    wins: ["Customer dashboard migrated to the App Router", "This portfolio, statically generated", "Server-side data loading that keeps pages fast"],
    aliases: ["Next.js"],
  },
  "react-native": {
    role: "One team, two app stores",
    story:
      "React Native let me take product features to iOS and Android without a separate team per platform, sharing types and logic with the web. It is how a full-stack engineer ships mobile without compromising on native feel.",
    wins: ["A companion app for iOS and Android on a shared TypeScript API", "Shared validation and API clients across web and mobile"],
  },
  flutter: {
    role: "Cross-platform, the other way",
    story:
      "Flutter is my second mobile toolkit, for apps where pixel-perfect custom UI matters more than sharing code with a React web app. Knowing both keeps the choice about the product, not habit.",
    wins: ["Prototypes with heavily custom UI", "A fair comparison point when choosing a mobile stack"],
  },
  ios: {
    role: "Shipping to the App Store",
    story:
      "Signing, provisioning, review guidelines and TestFlight: the parts of iOS that decide whether an app actually reaches people. I handle the release side so features do not stall at the last step.",
    wins: ["App Store releases and TestFlight beta programmes", "Native modules when a bridge was not enough"],
  },
  android: {
    role: "Shipping to Google Play",
    story:
      "Android taught me to design for a huge range of devices and network conditions. I own the Play Store release flow, from signing keys to staged rollouts.",
    wins: ["Staged rollouts on Google Play", "Performance tuning for low-end devices"],
  },
  vue: {
    role: "The CRM front end",
    story:
      "Vue paired naturally with Laravel on business software: approachable, fast to build forms and tables with, and easy for a small team to maintain.",
    wins: ["CRM and admin interfaces", "Data-heavy forms and tables built quickly"],
  },
  tailwind: {
    role: "Design decisions in the markup",
    story:
      "Tailwind keeps styling next to the component and design tokens in one place, which makes consistent UI cheap. It is how I keep a product looking designed even without a dedicated design team.",
    wins: ["Consistent design systems across products", "Faster UI work with fewer stylesheet regressions"],
    aliases: ["Tailwind CSS"],
  },
  node: {
    role: "APIs and real-time services",
    story:
      "Node.js runs most of my APIs and background workers, and having the same language on both sides of the wire removes a whole class of mismatches. It is also where the real-time pieces live.",
    wins: ["A real-time notification service on WebSockets", "APIs shared with web and mobile clients through typed contracts"],
  },
  laravel: {
    role: "Business platforms, quickly and properly",
    story:
      "Laravel is the fastest route I know from a business requirement to a well-structured, secure backend: auth, queues, migrations and an ORM, all with good defaults. What is left to decide is the part that matters: the data model.",
    wins: ["Multi-tenant APIs for business software", "Business data with sensible defaults"],
  },
  postgres: {
    role: "Where the truth is kept",
    story:
      "PostgreSQL is my default database because it is correct first and fast with care. Many of the performance problems I have fixed turned out to be a missing index or a query plan, so I treat the schema as part of the product.",
    wins: ["Schemas designed around how the business actually works", "Slow pages fixed at the query plan, not the UI"],
  },
  mongo: {
    role: "Documents, where they fit",
    story:
      "MongoDB earns its place for document-shaped data such as logs, events and flexible content. Knowing when not to use it matters as much as knowing how to.",
    wins: ["Event and activity storage", "Flexible content models"],
  },
  graphql: {
    role: "APIs shaped by their clients",
    story:
      "GraphQL lets mobile and web clients ask for exactly what a screen needs, which matters on slow networks. I use it where many clients share one data graph and keep REST where it is simpler.",
    wins: ["Mobile screens that load in one round trip", "One schema serving several clients"],
    aliases: ["REST & GraphQL"],
  },
  aws: {
    role: "Where the products run",
    story:
      "AWS is where I take an application from working on my machine to running for real users: ECS, Lambda, S3, RDS and the networking between them. Owning the infrastructure means I can trade cost, speed and reliability deliberately.",
    wins: ["Services moved from EC2 to ECS Fargate", "Hosting costs cut by about a third", "Deploys measured in minutes, not hours"],
    aliases: ["AWS (ECS, Lambda, S3, RDS)"],
  },
  docker: {
    role: "The same box, everywhere",
    story:
      "Docker made the development, CI and production environments the same environment. It ended the works-on-my-machine bugs and made onboarding a single command.",
    wins: ["One-command local environments", "Identical images from CI to production"],
  },
  kubernetes: {
    role: "Orchestration, when it is earned",
    story:
      "Kubernetes is what I am deepening now, for workloads that outgrow simpler platforms. I am careful to adopt it only when the scale justifies the operational weight.",
    wins: ["Platform engineering study and side projects", "A clearer sense of when ECS is enough"],
  },
  terraform: {
    role: "Infrastructure you can review",
    story:
      "Terraform turned the AWS console into code that goes through pull requests. Infrastructure changes became reviewable, repeatable and reversible, which is what made the move to ECS safe.",
    wins: ["The ECS migration, planned and applied as code", "Environments recreated from scratch on demand"],
  },
  actions: {
    role: "The pipeline that keeps it honest",
    story:
      "GitHub Actions runs the tests, builds and deploys on every merge. A fast, reliable pipeline is what lets a small team ship many times a day without fear.",
    wins: ["CI time cut from 18 to 7 minutes", "Deploys on every merge to main", "Preview environments for every pull request"],
    aliases: ["GitHub Actions"],
  },
  linux: {
    role: "Home turf for servers",
    story:
      "Every server I have run, from a first VPS to container hosts, has been Linux. Being comfortable in a shell is what makes debugging production calm instead of frantic.",
    wins: ["Calm production debugging from the shell", "Hardened, minimal server images"],
  },
  git: {
    role: "The project's memory",
    story:
      "Small commits, clear messages and reviewable pull requests are how a codebase remembers why it is the way it is. Git history has saved more incidents than any monitoring tool.",
    wins: ["Bisected regressions in minutes", "Readable history that doubles as documentation"],
  },
  playwright: {
    role: "Tests that click like users do",
    story:
      "Playwright end-to-end tests check the flows that make money: sign-up, checkout, the CRM's daily paths. They run in CI on every change, so releases stop depending on someone remembering to click around.",
    wins: ["Critical user journeys covered in CI", "Releases without a manual regression pass"],
  },
  vitest: {
    role: "Fast feedback while building",
    story:
      "Unit and integration tests with Vitest and Jest give feedback in seconds. They are also the safety net that makes it reasonable to let AI tools propose changes: the tests decide.",
    wins: ["Seconds-long feedback loops", "A safety net for AI-assisted refactors"],
  },
  openai: {
    role: "Models as a product feature",
    story:
      "LLM APIs let products read, write and route language. I have built them into a support CRM to draft replies and triage tickets, always with evaluations and a human in the loop.",
    wins: ["A triage assistant saving each support agent hours a week", "Evaluations that catch regressions before users do"],
    aliases: ["OpenAI API", "LLM APIs"],
  },
  agents: {
    role: "Tools that use tools",
    story:
      "Agents that can call tools, read code and run tests change what one engineer can take on. I use them for exploration, scaffolding and chasing regressions, and I design their guardrails as carefully as any other system.",
    wins: ["Agent-assisted refactors verified by the test suite", "Internal tools that act, not just answer"],
    aliases: ["Agents & tool use"],
  },
  copilot: {
    role: "A pair who never tires",
    story:
      "AI pairing drafts the boilerplate, suggests the test I forgot and explains unfamiliar code. It frees my attention for the parts that need judgement: architecture, trade-offs and saying no.",
    wins: ["More time on design, less on boilerplate", "Faster onboarding into unfamiliar codebases"],
    aliases: ["AI-assisted workflows"],
  },
};

export type TechEntry = StackItem & {
  group: StackGroup;
  note?: TechNote;
  /** Roles where this tool was in the stack, newest first. */
  roles: { company: string; when: string }[];
  /** Projects built with it. */
  projects: { name: string; href?: string }[];
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function matches(item: StackItem, note: TechNote | undefined, name: string) {
  const names = [item.label, ...(note?.aliases ?? [])].map(norm);
  return names.includes(norm(name));
}

/**
 * Everything the sheet shows for one tool, joined from stack, notes and résumé.
 * `builtWith` (from lib/works, on the server) lists the project pages that used it.
 */
export function techEntry(id: string, builtWith?: { name: string; href?: string }[]): TechEntry | undefined {
  for (const group of stackGroups) {
    const item = group.items.find((i) => i.id === id);
    if (!item) continue;
    const note = techNotes[id];
    return {
      ...item,
      group,
      note,
      roles: resume.work
        .filter((w) => w.stack.some((s) => matches(item, note, s)))
        .map((w) => ({ company: w.company, when: w.end ? `${w.start.slice(0, 4)}–${w.end.slice(0, 4)}` : `${w.start.slice(0, 4)}–now` })),
      projects:
        builtWith ??
        resume.projects.filter((p) => p.stack?.some((s) => matches(item, note, s))).map((p) => ({ name: p.name, href: p.href })),
    };
  }
  return undefined;
}
