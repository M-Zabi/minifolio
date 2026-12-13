import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `${site.name} — Shipped Products & Engineering Case Studies`;

export default async function Image() {
  const works = getWorks();
  return renderOgCard({
    eyebrow: "Selected Work · Architecture & Outcomes",
    title: `${works.length} shipped products, end to end.`,
    subtitle: "Deep architectural case studies across fintech, AI accounting, field-sales CRM, mobile research, commerce and cloud infrastructure.",
    badge: `${yearsOfExperience()}+ Years Shipping`,
    tags: ["Smartledger.AI", "MinuteCRM", "mindswarms", "PocketBits", "Parseus", "Opnex"],
    stats: [
      { label: "Case Studies", value: `${works.length} Projects` },
      { label: "Platforms", value: "iOS · Android · Web · Cloud" },
      { label: "Scope", value: "Brief to Production Pager" },
    ],
    dark: true,
  });
}
