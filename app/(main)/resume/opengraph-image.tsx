import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { CAREER_START, resume, yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `Résumé of ${resume.basics.name} — ${resume.basics.label}`;

export default async function Image() {
  const years = yearsOfExperience();
  return renderOgCard({
    eyebrow: "Curriculum Vitae · Printable & /resume.json",
    title: `${resume.basics.name} — Résumé`,
    subtitle: `${resume.basics.label}. ${years}+ years in production across mobile apps, CRM platforms, AWS infrastructure, CI/CD and AI engineering.`,
    badge: site.availability.label,
    tags: ["TypeScript", "React Native", "Next.js", "Laravel", "PostgreSQL", "AWS"],
    stats: [
      { label: "Experience", value: `${years}+ Years · ${CAREER_START}` },
      { label: "Degree", value: "BE · ECE" },
      { label: "Formats", value: "PDF · /resume.json" },
    ],
  });
}
