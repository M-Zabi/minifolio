/**
 * Site identity. Everything personal lives here (and in lib/resume.ts),
 * so the UI never hard-codes names, links or locations.
 */

const rawBaseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? process.env.SITE_URL ?? "http://localhost:3000").trim();
const baseUrl = (/^https?:\/\//i.test(rawBaseUrl) ? rawBaseUrl : `https://${rawBaseUrl}`).replace(/\/$/, "");

export const site = {
  name: "Zabi",
  /** The name on the résumé. */
  fullName: "Mohammed Zabiullah",
  /** The résumé as a PDF, in /public. Keep it in step with lib/resume.ts. */
  resumePdf: "/Mohammed-Zabiullah-Resume.pdf",
  /** Short role used in titles and the header. */
  role: "Software engineer",
  /** Longer positioning line. */
  title: "Senior full-stack engineer and frontend lead",
  tagline: "Full-stack software engineer for the AI era.",
  description:
    "Zabi is a senior full-stack engineer and frontend lead shipping across web, mobile, backend and AI: React, Next.js and Vue products, React Native apps, Node.js, Python and Rails services, payments and AI assistants.",
  bio: "I build software end to end: web apps in React, Next.js and Vue, React Native apps all the way to the stores, the Node.js, Python and Rails services behind them, and the payments and AI features people depend on. I lead the frontend team at Progton Software, and I work AI-native, with Claude Code, Codex and Cursor in the loop, without lowering the bar.",
  /** The spectrum of work, used in marquees, the boot loader and the terminal. */
  disciplines: ["Web apps", "Mobile apps", "Frontend leadership", "APIs & data", "AI assistants", "Payments", "CI/CD", "Modernization"],
  url: baseUrl,
  email: "mzabi37.acro@gmail.com",
  /** Optional: path to a portrait in /public (e.g. "/portrait.jpg"). The monogram seal is used when unset. */
  avatar: undefined as string | undefined,
  /** What's on the desk right now. Shown on the home seal tile and the about page. */
  now: [
    { label: "Building", value: "The AI assistant in SmartLedger.AI" },
    { label: "Writing", value: "Essays on building with AI" },
    { label: "Playing", value: "The Blood of Dawnwalker" },
  ],
  /** Player-card achievements on the home page. Keep them in step with lib/resume.ts. */
  achievements: [
    { id: "fullstack", title: "Full Stack", detail: "Shipped mobile, web and backend for the same product", tier: "legendary", icon: "layers", unlocked: true },
    { id: "lead", title: "Frontend Lead", detail: "Leads the frontend team at Progton Software", tier: "epic", icon: "users", unlocked: true },
    { id: "cloud", title: "Ship It", detail: "Ships on AWS with CI/CD and release management", tier: "epic", icon: "cloud", unlocked: true },
    { id: "ai", title: "AI Pilot", detail: "Ships with LLMs and agents in the loop", tier: "rare", icon: "sparkles", unlocked: true },
    { id: "oss", title: "Maintainer", detail: "Next: maintain an open-source library", tier: "legendary", icon: "git", unlocked: false },
  ] as {
    id: string;
    title: string;
    detail: string;
    tier: "legendary" | "epic" | "rare";
    icon: "layers" | "gauge" | "accessibility" | "users" | "git" | "cloud" | "sparkles";
    unlocked: boolean;
  }[],
  availability: {
    open: true,
    label: "Open to senior and lead full-stack roles",
    note: "Bengaluru, remote or hybrid",
  },
  location: {
    city: "Bengaluru",
    region: "Karnataka",
    country: "India",
    countryCode: "IN",
    timeZone: "Asia/Kolkata",
    timeZoneLabel: "IST · UTC+5:30",
    coordinates: [12.9716, 77.5946] as [number, number],
  },
  social: {
    github: "https://github.com/M-Zabi",
    linkedin: "https://www.linkedin.com/in/mohammed-zabiullah-834975157",
    x: "https://x.com",
    instagram: "https://instagram.com",
  },
} as const;

export type SocialKey = keyof typeof site.social;

export const socialLinks: { key: SocialKey; label: string; href: string; handle: string }[] = [
  { key: "github", label: "GitHub", href: site.social.github, handle: "@M-Zabi" },
  { key: "linkedin", label: "LinkedIn", href: site.social.linkedin, handle: "in/mohammed-zabiullah-834975157" },
  { key: "x", label: "X", href: site.social.x, handle: "@zabi" },
  { key: "instagram", label: "Instagram", href: site.social.instagram, handle: "@zabi" },
];
