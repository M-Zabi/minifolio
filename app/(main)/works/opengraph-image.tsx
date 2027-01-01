import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `${site.name} — Shipped Products & Engineering Case Studies`;

export default async function Image() {
  return renderOgCard({
    eyebrow: "Selected Work · Architecture & Outcomes",
    title: "Shipped products, engineered end to end.",
    subtitle: "Architecture, trade-offs and safeguards across AI, fintech, team tools, mobile, commerce and cloud infrastructure, many with a film.",
    badge: `${yearsOfExperience()}+ Years Shipping`,
    tags: ["SmartLedger.AI", "Parseus", "OpNex", "KubeGuardian", "Zigurat", "MinuteCRM"],
    stats: [
      { label: "Stack", value: "Rust to React" },
      { label: "Platforms", value: "iOS · Android · Web · Cloud" },
      { label: "Scope", value: "Brief to Production Pager" },
    ],
    dark: true,
  });
}
