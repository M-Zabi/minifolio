import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { disciplines } from "@/lib/disciplines";
import { yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";
import { stackItems } from "@/lib/stack";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `${site.name} — Engineering Stack, Architecture & Experience`;

export default async function Image() {
  const years = yearsOfExperience();
  return renderOgCard({
    eyebrow: "Engineering & Architecture",
    title: "The whole stack, built to last.",
    subtitle: "From mobile apps and typed APIs to AWS Fargate, Terraform, Playwright CI pipelines and production LLM features.",
    badge: "Open to Senior & Staff Roles",
    tags: ["TypeScript", "Next.js", "React Native", "Node.js", "AWS", "AI Engineering"],
    stats: [
      { label: "Production", value: `${years}+ Years` },
      { label: "Disciplines", value: `${disciplines.length} Layers` },
      { label: "Daily Stack", value: `${stackItems.length} Tools` },
    ],
    dark: true,
  });
}
