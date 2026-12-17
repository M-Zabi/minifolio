import { getAllBlogPosts } from "@/lib/blog";
import { CAREER_START, resume, yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";

export const dynamic = "force-static";

/**
 * Machine-readable developer summary for AI search engines, hiring assistants and technical recruiters.
 * Follows the llms.txt convention (https://llmstxt.org).
 */
export function GET() {
  const years = yearsOfExperience();
  const works = getWorks();
  const posts = getAllBlogPosts();

  const lines: string[] = [
    `# ${resume.basics.name} — ${resume.basics.label}`,
    "",
    `> ${resume.basics.summary}`,
    "",
    "## Hiring Snapshot",
    `- Name: ${resume.basics.name} (goes by ${site.name})`,
    `- Title: ${resume.basics.label}`,
    `- Experience: ${years}+ years (shipping production software since ${CAREER_START})`,
    `- Availability: ${site.availability.label} (${site.availability.note})`,
    `- Location & Time Zone: ${site.location.city} (Bangalore), ${site.location.region}, ${site.location.country} (${site.location.timeZoneLabel})`,
    `- Email: ${site.email}`,
    `- Website: ${site.url}`,
    `- Résumé: ${site.url}/resume (PDF: ${site.url}${site.resumePdf})`,
    `- Machine-Readable JSON Resume: ${site.url}/resume.json`,
    "",
    "## Core Technical Stack",
    ...resume.skills.map(
      (g) => `- ${g.group}: ${g.items.map((i) => (i.core ? `${i.name} (core)` : i.name)).join(", ")}`
    ),
    "",
    "## Experience",
    ...resume.work.flatMap((w) => [
      `### ${w.role} — ${w.company} (${w.start}–${w.end ?? "Present"}, ${w.location})`,
      w.summary,
      ...w.highlights.map((h) => `- ${h}`),
      `- Stack: ${w.stack.join(", ")}`,
      "",
    ]),
    "## Selected Shipped Projects (Case Studies)",
    ...works.map(
      (w) => `- [${w.title}](${site.url}/works/${w.slug}) (${w.year}, ${w.role} · ${w.category}): ${w.description} Outcome: ${w.outcome}`
    ),
    "",
    "## Engineering Writing",
    ...posts.map(
      (p) => `- [${p.title}](${site.url}/blog/${p.slug}) (${p.date}, ${p.readingMinutes} min): ${p.excerpt}`
    ),
    "",
    "## Key Pages",
    `- [Overview](${site.url}/)`,
    `- [Résumé (Printable A4/Letter)](${site.url}/resume)`,
    `- [JSON Resume v1](${site.url}/resume.json)`,
    `- [Engineering & Stack](${site.url}/developer)`,
    `- [Shipped Work (${works.length} Case Studies)](${site.url}/works)`,
    `- [Writing & Essays](${site.url}/blog)`,
    `- [About](${site.url}/about)`,
    `- [Contact & Hiring FAQ](${site.url}/contact)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
