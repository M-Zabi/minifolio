import { madeBy } from "@/lib/format";
import { renderOgCard, OG_CONTENT_TYPE, OG_SIZE } from "@/lib/og";
import { getWork, getWorks } from "@/lib/works";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Engineering Case Study";

export function generateStaticParams() {
  return getWorks().map((w) => ({ slug: w.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const work = getWork(slug);

  if (!work) {
    return renderOgCard({
      eyebrow: "Case Study",
      title: "Selected Engineering Work",
      subtitle: "Production systems built end to end.",
      dark: true,
    });
  }

  return renderOgCard({
    eyebrow: `Case Study · ${work.category}`,
    title: work.title,
    subtitle: work.description,
    badge: `${work.year} · ${work.status}`,
    tags: work.tags,
    logo: work.logo,
    stats: [
      { label: "Role", value: work.role },
      { label: "Platforms", value: work.platforms.slice(0, 3).join(" · ") },
      madeBy(work.company),
    ],
    dark: true,
  });
}
