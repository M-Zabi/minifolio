import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `${site.name} — Senior Full-Stack Software Engineer (Mobile, Web, AWS & AI)`;

export default async function Image() {
  const years = yearsOfExperience();
  const projects = getWorks().length;
  return renderOgCard({
    eyebrow: "Senior Full-Stack Software Engineer",
    title: "Full-stack software, built end to end.",
    subtitle: `${years}+ years shipping mobile apps, CRM platforms, APIs, AWS cloud infrastructure, CI/CD pipelines and AI-native products.`,
    badge: site.availability.open ? site.availability.label : `${site.location.city} · Remote`,
    tags: ["TypeScript", "Next.js", "React Native", "Node.js", "AWS & Terraform", "LLM & Agents"],
    stats: [
      { label: "Experience", value: `${years}+ Years` },
      { label: "Shipped", value: `${projects} Products` },
      { label: "Focus", value: "Full-Stack · Mobile · Cloud · AI" },
    ],
  });
}
