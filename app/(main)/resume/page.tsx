import type { Metadata } from "next";
import { ResumeAside, ResumeRail, ResumeToolbar, type ResumeSectionLink } from "@/components/resume/resume-chrome";
import { ResumeSheet } from "@/components/resume/resume-sheet";
import { Container } from "@/components/site/primitives";
import { formatDate } from "@/lib/format";
import { resume, yearsOfExperience } from "@/lib/resume";
import { buildPageMetadata, recruiterKeywords, resumeJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Résumé of ${resume.basics.name}, ${resume.basics.label}`,
  description: `Résumé of ${resume.basics.name} (${resume.basics.label}): ${yearsOfExperience()}+ years across React, Next.js, Vue, React Native, Node.js, Python, Ruby on Rails, the Vercel AI SDK, payments and AWS. Download the PDF, or read it as JSON Resume.`,
  path: "/resume",
  type: "profile",
  keywords: recruiterKeywords(["Curriculum Vitae", "Software Engineer Resume", "JSON Resume"]),
  useDefaultImage: false,
  alternatesTypes: { "application/json": "/resume.json" },
});

const SECTIONS: ResumeSectionLink[] = [
  { id: "summary", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "strengths", label: "Strengths" },
  { id: "projects", label: "Selected work" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "more", label: "Also" },
];

export default function ResumePage() {
  return (
    <Container className="print:max-w-none print:px-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(resumeJsonLd()) }}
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
