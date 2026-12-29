import { site, socialLinks } from "@/lib/site";

/**
 * Résumé: single source of truth.
 *
 * Renders /resume, feeds /developer and /resume.json (JSON Resume v1 schema). It follows the
 * downloadable PDF (site.resumePdf) line for line: when one changes, change the other.
 * Highlights read "Label: what was done"; the label is set in bold.
 */

export type YearMonth = `${number}` | `${number}-${string}`; // "2019" or "2023-03"

export type ResumeWork = {
  company: string;
  url?: string;
  role: string;
  /** What the role covered, shown beside the company: "Full-stack, Mobile & AI". */
  focus?: string;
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
  /** The project's page on this site, when it has one. */
  href?: string;
  /** Short kind, e.g. "AI · Fintech". */
  tags: string;
  summary: string;
  /** Tools it was built with; links the project to the toolbelt. */
  stack?: string[];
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
  /** Optional: an entry with only an end shows the year it finished. */
  start?: YearMonth;
  end?: YearMonth;
  summary: string;
  highlights?: string[];
};

export type Resume = {
  basics: {
    name: string;
    label: string;
    /** What the work spans, set under the title. */
    focus: string;
    summary: string;
    email: string;
    website: string;
    location: string;
    profiles: { network: string; url: string; username: string }[];
  };
  atAGlance: { label: string; value: string }[];
  work: ResumeWork[];
  strengths: { title: string; detail: string }[];
  projects: ResumeProject[];
  skills: ResumeSkillGroup[];
  education: ResumeEducation[];
  awards: { title: string; awarder: string; date: YearMonth }[];
  certificates: { name: string; issuer: string; date: YearMonth; url?: string }[];
  /** Things done outside the job that shaped the engineer: speaking, writing. */
  activities: { name: string; detail: string }[];
  languages: { language: string; fluency?: string }[];
  interests: string[];
  /** One line on the roles wanted and where. */
  availability: string;
  meta: { lastUpdated: `${number}-${string}-${string}` };
};

/** The year professional work began; drives every "N+ years" figure on the site. */
export const CAREER_START: YearMonth = "2018";

/** Full years since the career began: 2018 → 2026 is 8, matching the "8+ years" on the PDF. */
export function yearsOfExperience(now = new Date()) {
  return now.getFullYear() - Number(CAREER_START.slice(0, 4));
}

const YEARS = yearsOfExperience();

export const resume: Resume = {
  basics: {
    name: site.fullName,
    label: "Senior Full-Stack Engineer & Frontend Lead",
    focus: "Web, Mobile, Backend & AI",
    summary: `Full-stack engineer with ${YEARS}+ years across web, mobile, backend and AI, who owns modules end to end. Leads the frontend team at Progton Software, where the work spans the AI assistant, token-based usage and payments for SmartLedger.AI, an AI-powered bookkeeping platform, along with React Native apps, Next.js, Nuxt and Vue products and the modernization of legacy Rails and React code. Earlier built real-time crypto, video and food-delivery products at CognitiveClouds, and shipped React Native apps to the App Store and Play at Progton Technologies. Sets up CI/CD, observability and AI-native workflows with Claude Code, Codex and Cursor.`,
    email: site.email,
    website: site.url,
    location: `${site.location.city}, ${site.location.region}, ${site.location.country}`,
    profiles: socialLinks
      .filter((s) => s.key === "github" || s.key === "linkedin")
      .map((s) => ({ network: s.label, url: s.href, username: s.handle })),
  },

  atAGlance: [
    { label: "Experience", value: `${YEARS}+ years · since ${CAREER_START}` },
    { label: "Role", value: "Frontend lead · Full-stack" },
    { label: "Web", value: "React · Next.js · Vue · Nuxt" },
    { label: "Mobile", value: "React Native · iOS · Android" },
    { label: "Backend", value: "Node.js · Python · Ruby on Rails" },
    { label: "AI", value: "Vercel AI SDK · agents · skills" },
    { label: "Payments", value: "Stripe · Braintree · Razorpay" },
    { label: "Based in", value: `${site.location.city} · IST` },
  ],

  work: [
    {
      company: "Progton Software Pvt. Ltd.",
      role: "Senior Software Engineer & Frontend Lead",
      focus: "Full-stack, Mobile & AI",
      location: "Bengaluru, India",
      type: "Full-time",
      start: "2020",
      summary:
        "Leads the frontend team across Progton's products, and owns modules end to end across web, mobile, backend and AI: from the first spec to the release and the client feedback that shapes the next one.",
      highlights: [
        "Frontend leadership: led the frontend team across Mindswarms, Fabric, WLD, SmashersOn, Testify and SmartLedger.AI, setting standards and reviewing code while meeting delivery commitments on tight timelines.",
        "SmartLedger.AI: built the AI assistant for an AI-powered bookkeeping platform with the Vercel AI SDK, FastAPI and Python microservices, turning financial documents and company data into forecasts, insights and suggestions.",
        "Usage & payments: designed the token model that meters document scanning and analysis in SmartLedger.AI, and built billing and payment modules with Razorpay, Braintree and Stripe across products.",
        "Document workflows: built multi-file upload management and document parsing, with high-fidelity UI and workflows taken from design to release.",
        "Mobile: went deep on React Native, shipping performance-tuned iOS and Android apps with over-the-air updates, push notifications and store releases.",
        "Web platforms: shipped applications in Next.js, Nuxt.js and Vue.js, owning each module end to end: build, tests, client feedback and the next round of features.",
        "Modernization: rewrote legacy Ruby on Rails, React and HTML codebases, and migrated class components to functional components and hooks.",
        "Release & reliability: set up CI/CD pipelines and release management, added analytics and monitoring SDKs for user journeys and error debugging, and provided observability and site-reliability support.",
        "AI-native engineering: built custom AI agents and skills for the team, and shaped the team's day-to-day workflows around Claude Code, Codex and Cursor.",
        "Integrations & internal tools: built WhatsApp and Slack bots, email templates, CRM integrations, knowledge bases and internal apps.",
      ],
      stack: ["TypeScript", "React", "Next.js", "Nuxt", "Vue", "React Native", "Python", "FastAPI", "Ruby on Rails", "Vercel AI SDK", "AWS"],
    },
    {
      company: "CognitiveClouds",
      role: "Software Developer",
      focus: "Frontend",
      location: "Bengaluru, India",
      type: "Full-time",
      start: "2020",
      end: "2020",
      summary: "Built real-time crypto, video and food-delivery products in React and Next.js, with and without frameworks.",
      highlights: [
        "React, with and without frameworks: built React apps on Vite and Webpack and with Next.js server-side rendering; templating and styling in Slim, Pug, Stylus and SCSS.",
        "PocketBits: crypto trading and portfolio management, with live prices over WebSockets and Pusher across many concurrent connections.",
        "InstaVideo: a Loom-style video messaging product: the browser extension, the web app and the website, with video hosting on AWS (Next.js, Video.js).",
        "PranaaFoods: scheduled vegan food delivery in Bangkok: the customer web app and the admin panel (Next.js).",
        "Kyte: an event-ticketing platform built as a lower-cost alternative to Eventbrite.",
        "UI systems: implemented Tailwind CSS, Flowbite, Material UI, Ant Design and headless components, choosing the library to fit each product.",
        "Quality: set up automated tests, QA passes and GitHub workflows for pull requests and reviews.",
      ],
      stack: ["React", "Next.js", "Vite", "Webpack", "Tailwind CSS", "Material UI", "Ant Design", "Pusher", "WebSockets", "AWS"],
    },
    {
      company: "Progton Technologies",
      role: "Software Developer",
      focus: "Web & Mobile",
      location: "Bengaluru, India",
      type: "Full-time",
      start: "2018",
      end: "2019",
      summary: "Shipped web apps and React Native apps for clients, from PSD designs to the App Store and Play.",
      highlights: [
        "Frontend craft: converted PSD designs into responsive HTML and CSS with motion and interaction, using React, Preact, Material UI, jQuery and vanilla JavaScript.",
        "Product web apps: built dashboards and charts, complex forms with Formik and Yup, and video upload and download with resumable uploads.",
        "Mobile releases: built React Native apps and owned iOS and Android releases: Xcode builds, App Store and Play submissions, store screenshots and testing on real devices.",
        "Mobile features: added Firebase Dynamic Links, push notifications and over-the-air updates to both apps, and kept their web counterparts in step.",
        "Backend: developed Ruby on Rails features and contributed to backend systems; explored Python and Flutter.",
        "Products: worked on Mindswarms, Fabric, TMC, the Progton website, a CRM website and internal apps, plus MVPs and design prototypes shaped with clients and the team.",
        "Delivery: wrote React tests, deployed and managed apps with Git and AWS, and started with Next.js, Vue.js and Svelte.",
      ],
      stack: ["HTML", "CSS", "JavaScript", "React", "Preact", "React Native", "Ruby on Rails", "Firebase", "AWS"],
    },
  ],

  strengths: [
    { title: "Full-stack, full ownership", detail: "Modules owned end to end: UI, APIs, data, payments, releases and the client feedback that shapes the next version." },
    { title: "Range across products", detail: "Fintech and AI bookkeeping, crypto, video, food delivery, events and sports products, from MVP to production." },
    { title: "Mobile from build to store", detail: "React Native apps through Xcode, App Store and Play releases, with over-the-air updates, push notifications and deep links." },
    { title: "AI that ships", detail: "AI assistants on the Vercel AI SDK and Python microservices, plus custom agents and skills that speed up the whole team." },
    { title: "Modernizing what exists", detail: "Legacy Rails, React and HTML codebases rewritten and migrated to modern patterns without stopping delivery." },
    { title: "Leading the frontend", detail: "Led the frontend team with clear specs, reviews and standards, meeting delivery commitments on tight timelines." },
  ],

  projects: [
    {
      name: "SmartLedger.AI",
      href: "/works/smartledger-ai",
      tags: "AI · Fintech",
      summary: "AI-powered bookkeeping: document scanning and parsing, GST reconciliation, forecasts and insights, metered by tokens.",
      stack: ["React", "Vite", "TanStack", "Python", "FastAPI", "Vercel AI SDK"],
    },
    {
      name: "Mindswarms",
      href: "/works/mindswarms",
      tags: "Web · React Native",
      summary: "Video-survey platform with in-depth product analysis for companies: the web app and the mobile app.",
      stack: ["React", "React Native"],
    },
    {
      name: "Fabric",
      href: "/works/fabric",
      tags: "Mobile",
      summary: "Mobile-first video ethnography platform, a sibling to Mindswarms.",
      stack: ["React Native"],
    },
    {
      name: "PocketBits",
      href: "/works/pocketbits",
      tags: "Crypto · Real-time",
      summary: "Crypto trading and portfolio management with live prices over WebSockets and Pusher.",
      stack: ["React", "Pusher", "WebSockets"],
    },
    {
      name: "InstaVideo",
      tags: "Extension · Web",
      summary: "Loom-style video messaging: browser extension, web app and website.",
      stack: ["Next.js", "AWS"],
    },
    {
      name: "PranaaFoods",
      href: "/works/pranaa-foods",
      tags: "Next.js",
      summary: "Scheduled vegan food delivery in Bangkok: customer web app and admin panel.",
      stack: ["Next.js"],
    },
    { name: "Kyte", tags: "Events", summary: "Event ticketing built as a lower-cost alternative to Eventbrite." },
    { name: "WLD: World Long Drive", href: "/works/world-long-drive", tags: "Sports", summary: "Golf leaderboard management and ticketing platform." },
    { name: "SmashersOn", tags: "Sports", summary: "Leaderboard management and ticketing platform." },
    { name: "Parseus", href: "/works/parseus", tags: "Legal tech · AI", summary: "Litigation automation for the AI era, with edge document parsing." },
  ],

  skills: [
    {
      group: "Frontend",
      items: [
        { name: "TypeScript", core: true },
        { name: "JavaScript (ES6+)", core: true },
        { name: "React", core: true },
        { name: "Next.js (SSR)", core: true },
        { name: "Vue.js", core: true },
        { name: "Nuxt.js", core: true },
        { name: "Preact" },
        { name: "Svelte (basics)" },
        { name: "HTML5" },
        { name: "CSS3" },
        { name: "SCSS" },
        { name: "Stylus" },
      ],
    },
    {
      group: "UI & design systems",
      items: [
        { name: "Tailwind CSS", core: true },
        { name: "Material UI" },
        { name: "Ant Design" },
        { name: "Flowbite" },
        { name: "Headless components" },
        { name: "Design systems" },
        { name: "PSD and Figma to code" },
        { name: "Motion and interaction" },
      ],
    },
    {
      group: "Mobile",
      items: [
        { name: "React Native", core: true },
        { name: "Expo" },
        { name: "Xcode" },
        { name: "App Store and Play releases", core: true },
        { name: "Over-the-air updates" },
        { name: "Push notifications" },
        { name: "Firebase Dynamic Links" },
        { name: "Flutter (basics)" },
      ],
    },
    {
      group: "Backend",
      items: [
        { name: "Node.js", core: true },
        { name: "Python (FastAPI)", core: true },
        { name: "Ruby on Rails", core: true },
        { name: "REST" },
        { name: "GraphQL" },
        { name: "WebSockets" },
        { name: "Pusher" },
        { name: "Microservices" },
      ],
    },
    {
      group: "AI engineering",
      items: [
        { name: "Vercel AI SDK", core: true },
        { name: "AI assistants", core: true },
        { name: "Tool calling" },
        { name: "Custom agents and skills" },
        { name: "Claude Code" },
        { name: "Codex" },
        { name: "Cursor" },
      ],
    },
    {
      group: "Payments & integrations",
      items: [
        { name: "Stripe", core: true },
        { name: "Braintree" },
        { name: "Razorpay", core: true },
        { name: "Usage-based tokens" },
        { name: "WhatsApp and Slack bots" },
        { name: "Email templates" },
        { name: "CRM integrations" },
      ],
    },
    {
      group: "Data & files",
      items: [
        { name: "PostgreSQL", core: true },
        { name: "Redis" },
        { name: "Document parsing" },
        { name: "Multi-file and resumable uploads" },
        { name: "Video upload and download" },
      ],
    },
    {
      group: "Cloud & delivery",
      items: [
        { name: "AWS", core: true },
        { name: "Railway" },
        { name: "Firebase" },
        { name: "Git and GitHub workflows", core: true },
        { name: "CI/CD", core: true },
        { name: "Release management" },
        { name: "Vite" },
        { name: "Webpack" },
      ],
    },
    {
      group: "Quality & reliability",
      items: [
        { name: "Unit and integration tests", core: true },
        { name: "QA" },
        { name: "Analytics and monitoring SDKs" },
        { name: "Observability" },
        { name: "Error debugging" },
        { name: "Site reliability" },
      ],
    },
    {
      group: "Forms & data UIs",
      items: [
        { name: "Formik" },
        { name: "Yup" },
        { name: "React Hook Form" },
        { name: "Zod" },
        { name: "Dashboards" },
        { name: "Charts" },
        { name: "Complex multi-step forms" },
      ],
    },
  ],

  education: [
    {
      institution: "Acropolis Technical Campus",
      area: "Electronics & Communication Engineering",
      studyType: "Bachelor of Engineering (B.E.)",
      end: "2018",
      summary:
        "Signals, circuits, microprocessors and communication systems: how information moves through hardware before it ever reaches software. The engineering grounding behind everything since.",
      highlights: [
        "Speech writer and presenter: wrote and delivered speeches for college events.",
        "Wrote throughout college: essays, articles and speeches.",
      ],
    },
    {
      institution: "Sanmati Higher Secondary School",
      area: "Science",
      studyType: "Senior Secondary (Class XII), CBSE",
      start: "2012",
      end: "2014",
      summary:
        "Fell for physics and chemistry, and for the moment a new perspective turns the world into something calculable, measurable and scientific.",
    },
  ],

  awards: [{ title: "Best Newcomer of the Year", awarder: "Progton Technologies", date: "2018" }],

  certificates: [],

  activities: [
    { name: "Speech writing & presenting", detail: "Wrote and delivered speeches through college" },
    { name: "Writing", detail: "Essays, articles and the long-form pieces in /blog" },
  ],

  languages: [{ language: "English", fluency: "Fluent" }, { language: "Hindi" }, { language: "Kannada" }],

  interests: [
    "RPGs: Skyrim, The Witcher, Oblivion, The Blood of Dawnwalker",
    "Physics and chemistry",
    "Strategy and long-range planning",
    "Writing",
  ],

  availability: "Open to senior and lead full-stack roles. Bengaluru, remote or hybrid.",

  meta: { lastUpdated: "2026-12-17" },
};
