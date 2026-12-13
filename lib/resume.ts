import { site, socialLinks } from "@/lib/site";

/**
 * Résumé: single source of truth.
 *
 * Renders /resume, feeds /developer and /resume.json (JSON Resume v1 schema).
 *
 * REPLACE BEFORE PUBLISHING: entries marked `// sample` are realistic placeholders
 * written around the original site content. Swap them for your real achievements;
 * keep bullets outcome-first ("Cut X by Y by doing Z").
 */

export type YearMonth = `${number}` | `${number}-${string}`; // "2019" or "2023-03"

export type ResumeWork = {
  company: string;
  url?: string;
  role: string;
  location: string;
  type: "Full-time" | "Contract" | "Freelance" | "Part-time";
  start: YearMonth;
  /** Omit for a current role. */
  end?: YearMonth;
  summary: string;
  highlights: string[];
  stack: string[];
};

export type ResumeProject = {
  name: string;
  url?: string;
  href?: string;
  role: string;
  year: string;
  summary: string;
  stack: string[];
};

export type ResumeSkillGroup = {
  group: string;
  /** "core" items are daily drivers; the rest are comfortable working knowledge. */
  items: { name: string; core?: boolean }[];
};

export type ResumeEducation = {
  institution: string;
  area: string;
  studyType: string;
  /** Optional: undated entries render without a range. */
  start?: YearMonth;
  end?: YearMonth;
  summary: string;
  highlights?: string[];
};

export type Resume = {
  basics: {
    name: string;
    label: string;
    summary: string;
    email: string;
    website: string;
    location: string;
    profiles: { network: string; url: string; username: string }[];
  };
  atAGlance: { label: string; value: string }[];
  work: ResumeWork[];
  projects: ResumeProject[];
  skills: ResumeSkillGroup[];
  education: ResumeEducation[];
  certificates: { name: string; issuer: string; date: YearMonth; url?: string }[];
  /** Things done outside the job that shaped the engineer: speaking, writing. */
  activities: { name: string; detail: string }[];
  languages: { language: string; fluency: string }[];
  interests: string[];
  meta: { lastUpdated: `${number}-${string}-${string}` };
};

/** The year professional work began; drives every "N+ years" figure on the site. */
export const CAREER_START: YearMonth = "2018";

/** Calendar years worked, counting both the first and the current one: 2018 → 2026 is 9. */
export function yearsOfExperience(now = new Date()) {
  return now.getFullYear() - Number(CAREER_START.slice(0, 4)) + 1;
}

const YEARS = yearsOfExperience();

export const resume: Resume = {
  basics: {
    name: site.name,
    label: "Senior Software Engineer · Full-stack", // sample: set to your current title
    summary:
      `Full-stack software engineer with ${YEARS}+ years shipping production software across the whole workflow: mobile apps, CRM and business platforms, APIs and data models, AWS infrastructure, and the CI/CD and testing that keep it releasable. An engineer at heart, trained in Electronics & Communication, who knows a product only succeeds when every stage of the workflow does. I work AI-native, pairing with models and agents to build and test faster while the judgement stays human.`,
    email: site.email,
    website: site.url,
    location: `${site.location.city}, ${site.location.region}, ${site.location.country}`,
    profiles: socialLinks
      .filter((s) => s.key === "github" || s.key === "linkedin")
      .map((s) => ({ network: s.label, url: s.href, username: s.handle })),
  },

  atAGlance: [
    { label: "Experience", value: `${YEARS}+ years · since ${CAREER_START}` },
    { label: "Focus", value: "Full-stack · mobile · cloud · AI" },
    { label: "Trained as", value: "BE, Electronics & Communication" },
    { label: "Based in", value: `${site.location.city} · IST` },
  ],

  work: [
    {
      company: "Progton Software Pvt. Ltd.",
      role: "Senior Software Engineer", // sample: set to your title
      location: "Bengaluru · Hybrid", // sample
      type: "Full-time",
      start: "2021",
      summary:
        "Own products end to end across mobile, web, backend and cloud: from the requirement and the data model to the AWS infrastructure, the CI pipeline and the release.",
      highlights: [
        "Led MinuteCRM end to end: web, mobile, a multi-tenant API and AI that drafts visit notes for reps to approve.", // sample
        "Shipped a React Native companion app for iOS and Android on a shared TypeScript API, reaching 40k installs in its first year.", // sample
        "Moved services from EC2 to ECS Fargate with Terraform, cutting hosting costs by about 30% and deploys to under 10 minutes.", // sample
        "Built an LLM-powered triage assistant inside the support CRM that drafts replies and routes tickets, saving each agent ~6 hours a week.", // sample
        "Mentor engineers through a weekly engineering guild and a shared code-review rubric.", // sample
      ],
      stack: ["TypeScript", "React Native", "Next.js", "Laravel", "Node.js", "AWS", "Terraform", "GitHub Actions", "OpenAI API"],
    },
    {
      company: "Cognitive Clouds",
      role: "Software Engineer", // sample: set to your title
      location: "Bengaluru", // sample
      type: "Full-time",
      start: "2020",
      end: "2021",
      summary:
        "Built full-stack features for client products in a product-engineering team, from API contract to shipped screen.", // sample
      highlights: [
        "Introduced typed API contracts and a shared validation layer, removing a whole class of client/server mismatches.", // sample
        "Shipped a real-time notification service on Node.js and WebSockets used by ~3,000 daily active users.", // sample
        "Cut CI time from 18 to 7 minutes by parallelising tests and caching dependencies.", // sample
      ],
      stack: ["React", "Node.js", "PostgreSQL", "Redis", "Docker"],
    },
    {
      company: "Progton Technologies",
      role: "Software Developer", // sample: set to your title
      location: "India", // sample
      type: "Full-time",
      start: "2019",
      end: "2020",
      summary: "Designed, built and deployed web applications and storefronts for business clients.", // sample
      highlights: [
        "Delivered 12 web apps and storefronts with a 95+ median Lighthouse performance score.", // sample
        "Set up hosting, analytics and content workflows so clients could run their sites without a developer.", // sample
      ],
      stack: ["PHP", "JavaScript", "MySQL", "Tailwind CSS"],
    },
  ],

  projects: [
    {
      name: "Smartledger.AI",
      href: "/works/smartledger-ai",
      role: "Lead full-stack engineer",
      year: "2025",
      summary: "AI-native accounting: bank feeds in, categorised books out, with every suggestion approved by an accountant.",
      stack: ["Next.js", "Python", "PostgreSQL", "AWS", "OpenAI API"],
    },
    {
      name: "MinuteCRM",
      href: "/works/minutecrm",
      role: "Full-stack lead",
      year: "2023",
      summary: "A CRM for field sales teams across web and mobile, with AI that drafts the busywork.",
      stack: ["Next.js", "React Native", "Laravel", "PostgreSQL"],
    },
    {
      name: "mindswarms",
      href: "/works/mindswarms",
      role: "Mobile & backend engineer",
      year: "2020",
      summary: "Mobile video surveys for qualitative research, with resumable uploads that never lose an answer.",
      stack: ["React Native", "Node.js", "AWS"],
    },
    {
      name: "PocketBits",
      href: "/works/pocketbits",
      role: "Full-stack developer",
      year: "2019",
      summary: "Crypto trading on web and Android, built on a double-entry ledger and idempotent money movement.",
      stack: ["React", "Android", "Node.js", "PostgreSQL"],
    },
  ],

  skills: [
    {
      group: "Languages",
      items: [
        { name: "TypeScript", core: true },
        { name: "JavaScript", core: true },
        { name: "PHP", core: true },
        { name: "Python", core: true },
        { name: "SQL" },
        { name: "Go" },
        { name: "Dart" },
      ],
    },
    {
      group: "Web & mobile",
      items: [
        { name: "React", core: true },
        { name: "Next.js", core: true },
        { name: "React Native", core: true },
        { name: "Vue" },
        { name: "Flutter" },
        { name: "Tailwind CSS" },
      ],
    },
    {
      group: "Backend & data",
      items: [
        { name: "Node.js", core: true },
        { name: "Laravel", core: true },
        { name: "PostgreSQL", core: true },
        { name: "REST & GraphQL" },
        { name: "Redis" },
        { name: "MongoDB" },
      ],
    },
    {
      group: "Cloud & DevOps",
      items: [
        { name: "AWS (ECS, Lambda, S3, RDS)", core: true },
        { name: "Docker", core: true },
        { name: "GitHub Actions", core: true },
        { name: "Terraform" },
        { name: "Kubernetes" },
        { name: "Linux" },
      ],
    },
    {
      group: "Quality",
      items: [
        { name: "CI/CD", core: true },
        { name: "Playwright", core: true },
        { name: "Vitest & Jest" },
        { name: "Observability" },
        { name: "Accessibility (WCAG 2.2)" },
      ],
    },
    {
      group: "AI engineering",
      items: [
        { name: "LLM APIs", core: true },
        { name: "Agents & tool use", core: true },
        { name: "RAG" },
        { name: "Evals" },
        { name: "AI-assisted workflows" },
      ],
    },
  ],

  education: [
    {
      institution: "Acropolis Technical Campus",
      area: "Electronics & Communication Engineering",
      studyType: "Bachelor of Engineering (BE)",
      summary:
        "Signals, circuits, microprocessors and communication systems: how information moves through hardware before it ever reaches software. The engineering grounding behind everything since.",
      highlights: [
        "Speech writer and presenter: wrote and delivered speeches for college events.",
        "Wrote throughout college: essays, articles and speeches.",
      ],
    },
    {
      institution: "Sanmati Higher Secondary School",
      area: "Science · Physics, Chemistry & Mathematics",
      studyType: "Higher secondary",
      summary:
        "Fell for physics and chemistry, and for the moment a new perspective turns the world into something calculable, measurable and scientific.",
    },
  ],

  certificates: [],

  activities: [
    { name: "Speech writing & presenting", detail: "Wrote and delivered speeches through college" },
    { name: "Writing", detail: "Essays, articles and the long-form pieces in /blog" },
  ],

  languages: [{ language: "English", fluency: "Professional working proficiency" }], // sample

  interests: [
    "RPGs: Skyrim, The Witcher, Oblivion, The Blood of Dawnwalker",
    "Physics and chemistry",
    "Strategy and long-range planning",
    "Writing",
  ],

  meta: { lastUpdated: "2026-12-12" },
};
