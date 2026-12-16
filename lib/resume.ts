import { site, socialLinks } from "@/lib/site";

/**
 * Résumé: single source of truth.
 *
 * Renders /resume, feeds /developer and /resume.json (JSON Resume v1 schema).
 *
 * Every highlight comes from a project write-up in content/works, so the two never disagree.
 * When adding one, lead with what shipped and why it mattered; add a figure only if it's measured.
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
    label: "Lead Full-Stack Engineer",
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
      role: "Lead Full-Stack Engineer",
      location: "Bengaluru, India",
      type: "Full-time",
      start: "2021",
      summary:
        "Own products end to end across mobile, web, backend and cloud: from the requirement and the data model to the AWS infrastructure, the CI pipeline and the release.",
      highlights: [
        "Lead full-stack engineer on SmartLedger.AI, AI-native accounting for firms in India: statement ingestion, AI categorisation that learns from each firm’s corrections, the review queues accountants work from, and the AWS infrastructure under it.",
        "Led Parseus, AI document parsing: the ingestion pipeline, extraction on language and vision models, the review interface and the API other products call.",
        "Led MinuteCRM end to end for field sales teams: the web app, the mobile app reps carry, the APIs and data model, and AI that drafts visit notes and suggests follow-ups.",
        "Led OpNex across the stack: the dispatch dashboard, a field app that works without signal, and the event pipeline that keeps the two in sync.",
        "Led the engineering of Fabric, the design system every web and mobile product is built from: tokens, React and React Native components, docs and releases.",
        "Led the Raya mobile app and its real-time chat, and built the storefront and seller tools for Naaksh, a marketplace for Indian artisans.",
      ],
      stack: ["TypeScript", "Next.js", "React Native", "Python", "Node.js", "Laravel", "PostgreSQL", "AWS", "Terraform", "GitHub Actions", "OpenAI API"],
    },
    {
      company: "Cognitive Clouds",
      role: "Mobile & Full-Stack Engineer",
      location: "Bengaluru, India",
      type: "Full-time",
      start: "2020",
      end: "2021",
      summary: "Built mobile apps and web platforms for client products, from the app in someone’s hand to the services and pipelines behind it.",
      highlights: [
        "Built the participant app and upload pipeline for mindswarms, a video survey platform: answers are saved on the phone first and uploaded in resumable chunks, so a dropped connection never loses one.",
        "Ran the queue that transcodes and transcribes each clip, with every job tracked to completion and alerts on any that stall.",
        "Built event schedules, athlete profiles and live results for World Long Drive, kept fast for the moment an event goes live and every fan arrives at once.",
      ],
      stack: ["React Native", "iOS", "Android", "Node.js", "Next.js", "PostgreSQL", "AWS"],
    },
    {
      company: "Progton Technologies",
      role: "Full-Stack & Mobile Developer",
      location: "Bengaluru, India",
      type: "Full-time",
      start: "2019",
      end: "2020",
      summary: "Built consumer fintech on web and mobile, where a bug could cost someone real money.",
      highlights: [
        "Built the web and Android clients and services for PocketBits, crypto trading in India, on a double-entry ledger with idempotent money movement.",
        "Built the Personfinan mobile app and its sync service: budgets, goals and spending insights, with privacy treated as part of the product.",
      ],
      stack: ["React", "React Native", "Android", "Node.js", "PostgreSQL", "MongoDB", "Docker", "AWS"],
    },
  ],

  projects: [
    {
      name: "SmartLedger.AI",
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

  languages: [{ language: "English", fluency: "Professional working proficiency" }],

  interests: [
    "RPGs: Skyrim, The Witcher, Oblivion, The Blood of Dawnwalker",
    "Physics and chemistry",
    "Strategy and long-range planning",
    "Writing",
  ],

  meta: { lastUpdated: "2026-12-12" },
};
