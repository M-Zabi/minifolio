import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { CAREER_START, resume, yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `Résumé of ${resume.basics.name} — ${resume.basics.label}`;

export default async function Image() {
  const years = yearsOfExperience();
  return renderOgCard({
    eyebrow: "Résumé · PDF & /resume.json",
    title: `${resume.basics.name} — Résumé`,
    subtitle: `${resume.basics.label} · ${resume.basics.focus}. ${years}+ years owning modules end to end, from React and React Native to Python services, payments and AI assistants.`,
    badge: site.availability.label,
    tags: ["React", "Next.js", "Vue", "React Native", "Node.js", "Python", "Rails", "AI"],
    stats: [
      { label: "Experience", value: `${years}+ Years · ${CAREER_START}` },
      { label: "Degree", value: "B.E. · ECE" },
      { label: "Formats", value: "PDF · /resume.json" },
    ],
  });
}
