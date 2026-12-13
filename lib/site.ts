/**
 * Site identity. Everything personal lives here (and in lib/resume.ts),
 * so the UI never hard-codes names, links or locations.
 */

const rawBaseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? process.env.SITE_URL ?? "http://localhost:3000").trim();
const baseUrl = (/^https?:\/\//i.test(rawBaseUrl) ? rawBaseUrl : `https://${rawBaseUrl}`).replace(/\/$/, "");

export const site = {
  name: "Zabi",
  /** Short role used in titles and the header. */
  role: "Software engineer",
  /** Longer positioning line. */
  title: "Full-stack software engineer",
  tagline: "Full-stack software engineer for the AI era.",
  description:
    "Zabi is a full-stack software engineer shipping across the whole spectrum: mobile apps, CRM platforms, APIs, AWS infrastructure, DevOps and CI, with AI built into how he works.",
  bio: "I build software end to end: mobile apps, CRM and business platforms, the APIs and data models behind them, the AWS infrastructure they run on and the CI pipelines that keep them honest. I work AI-native, pairing with models and agents to move faster without lowering the bar.",
  /** The spectrum of work, used in marquees, the boot loader and the terminal. */
  disciplines: ["Mobile apps", "CRM platforms", "Web apps", "APIs & data", "AWS", "DevOps", "CI & testing", "AI engineering"],
  url: baseUrl,
  email: "mzabi37.acro@gmail.com",
  /** Optional: path to a portrait in /public (e.g. "/portrait.jpg"). The monogram seal is used when unset. */
  avatar: undefined as string | undefined,
  /** What's on the desk right now. Shown on the home seal tile and the about page. */
  now: [
    { label: "Building", value: "An AI-assisted CRM for field sales teams" }, // sample
    { label: "Learning", value: "Kubernetes and platform engineering" }, // sample
    { label: "Playing", value: "The Blood of Dawnwalker" },
  ],
  /** Player-card achievements on the home page. Keep them in step with lib/resume.ts. */
  achievements: [
    { id: "fullstack", title: "Full Stack", detail: "Shipped mobile, web and backend for the same product", tier: "legendary", icon: "layers", unlocked: true }, // sample
    { id: "cloud", title: "Cloud Native", detail: "Runs production on AWS: ECS, Lambda, RDS, S3", tier: "epic", icon: "cloud", unlocked: true }, // sample
    { id: "pipeline", title: "Green Pipeline", detail: "Cut CI time from 18 to 7 minutes", tier: "epic", icon: "gauge", unlocked: true }, // sample
    { id: "ai", title: "AI Pilot", detail: "Ships with LLMs and agents in the loop", tier: "rare", icon: "sparkles", unlocked: true }, // sample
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
    label: "Available for senior software roles",
    note: "Booking new work from Q1 2027",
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
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    x: "https://x.com",
    instagram: "https://instagram.com",
  },
  /** Formspree endpoint used by the contact form. */
  contactFormEndpoint: "https://formspree.io/f/mnqwezpn",
} as const;

export type SocialKey = keyof typeof site.social;

export const socialLinks: { key: SocialKey; label: string; href: string; handle: string }[] = [
  { key: "github", label: "GitHub", href: site.social.github, handle: "@zabi" },
  { key: "linkedin", label: "LinkedIn", href: site.social.linkedin, handle: "in/zabi" },
  { key: "x", label: "X", href: site.social.x, handle: "@zabi" },
  { key: "instagram", label: "Instagram", href: site.social.instagram, handle: "@zabi" },
];
