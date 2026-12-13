import type { Metadata } from "next";
import { ResumeAside, ResumeRail, ResumeToolbar, type ResumeSectionLink } from "@/components/resume/resume-chrome";
import { ResumeSheet } from "@/components/resume/resume-sheet";
import { Container } from "@/components/site/primitives";
import { formatDate } from "@/lib/format";
import { resume } from "@/lib/resume";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Résumé",
  description: `${resume.basics.name}: ${resume.basics.label}. Experience, projects, skills and education.`,
  alternates: {
    canonical: "/resume",
    types: { "application/json": "/resume.json" },
  },
};

const SECTIONS: ResumeSectionLink[] = [
  { id: "summary", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "more", label: "Also" },
];

function personJsonLd() {
  const current = resume.work.find((w) => !w.end);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.basics.name,
    jobTitle: resume.basics.label,
    description: resume.basics.summary,
    email: `mailto:${resume.basics.email}`,
    url: `${site.url}/resume`,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.countryCode,
    },
    sameAs: resume.basics.profiles.map((p) => p.url),
    knowsAbout: resume.skills.flatMap((g) => g.items.filter((i) => i.core).map((i) => i.name)),
    alumniOf: resume.education.map((e) => ({ "@type": "EducationalOrganization", name: e.institution })),
    ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
  };
}

export default function ResumePage() {
  return (
    <Container className="print:max-w-none print:px-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c") }}
      />
      <ResumeToolbar updated={formatDate(resume.meta.lastUpdated)} />
      <div className="mt-10 grid gap-12 lg:grid-cols-[11rem_minmax(0,1fr)] xl:grid-cols-[12rem_minmax(0,56rem)_14rem] xl:justify-between xl:gap-12 print:mt-0 print:block">
        <ResumeRail sections={SECTIONS} glance={resume.atAGlance} />
        <div className="mx-auto w-full max-w-[56rem] print:max-w-none">
          <ResumeSheet resume={resume} />
        </div>
        <ResumeAside glance={resume.atAGlance} />
      </div>
    </Container>
  );
}
