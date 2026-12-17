import { resume } from "@/lib/resume";
import { site } from "@/lib/site";

export const dynamic = "force-static";

/** The résumé in JSON Resume v1 format (https://jsonresume.org/schema). */
export function GET() {
  const body = {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: resume.basics.name,
      label: resume.basics.label,
      email: resume.basics.email,
      url: resume.basics.website,
      summary: resume.basics.summary,
      location: {
        city: site.location.city,
        region: site.location.region,
        countryCode: site.location.countryCode,
      },
      profiles: resume.basics.profiles,
    },
    work: resume.work.map((w) => ({
      name: w.company,
      position: w.focus ? `${w.role} · ${w.focus}` : w.role,
      url: w.url,
      location: w.location,
      startDate: w.start,
      endDate: w.end,
      summary: w.summary,
      highlights: w.highlights,
    })),
    projects: resume.projects.map((p) => ({
      name: p.name,
      description: p.summary,
      type: p.tags,
      keywords: p.stack,
      url: p.url ?? (p.href ? `${site.url}${p.href}` : undefined),
    })),
    education: resume.education.map((e) => ({
      institution: e.institution,
      area: e.area,
      studyType: e.studyType,
      startDate: e.start,
      endDate: e.end,
    })),
    awards: resume.awards.map((a) => ({ title: a.title, awarder: a.awarder, date: a.date })),
    certificates: resume.certificates.map((c) => ({ name: c.name, issuer: c.issuer, date: c.date, url: c.url })),
    skills: resume.skills.map((g) => ({ name: g.group, keywords: g.items.map((i) => i.name) })),
    languages: resume.languages,
    interests: resume.interests.map((name) => ({ name })),
    meta: { canonical: `${site.url}/resume.json`, version: "v1.0.0", lastModified: resume.meta.lastUpdated },
  };

  return Response.json(body, {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
