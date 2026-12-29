import type { Metadata } from "next";
import { FactGrid } from "@/components/site/fact-grid";
import { InkCta } from "@/components/site/ink-cta";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { DisciplineBand, FeaturedWork } from "@/components/works/featured-work";
import { WorksIndex } from "@/components/works/works-index";
import { ReelPlayer } from "@/components/reels/reel-player";
import { getShowreel } from "@/lib/reels";
import { yearsOfExperience } from "@/lib/resume";
import { buildPageMetadata, recruiterKeywords, serializeJsonLd, worksCollectionJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { fields, getWorks, toCard } from "@/lib/works";

export const metadata: Metadata = buildPageMetadata({
  title: "Shipped Work & Engineering Case Studies",
  description: `${getWorks().length} engineering case studies by ${site.name}, ${getWorks().filter((w) => w.film).length} of them on film: AI assistants, team tools, CRM, fintech, mobile apps, commerce and maps, with the architecture, trade-offs and safeguards behind each.`,
  path: "/works",
  useDefaultImage: false,
  keywords: recruiterKeywords(["Software Engineering Portfolio", "Architecture Case Studies", "Shipped Products"]),
});

export default function WorksPage() {
  const works = getWorks();
  const showreel = getShowreel();
  const filmed = works.filter((w) => w.reel);
  const [featured] = works;
  const starts = works.map((w) => w.start);
  const span = starts.length ? `${Math.min(...starts)}–${String(new Date().getFullYear()).slice(2)}` : "—";

  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(worksCollectionJsonLd(works, showreel)) }}
      />
      <PageHeader
        index={1}
        eyebrow="Selected work"
        title="Things I’ve *built and shipped.*"
        lead="AI, teams, money, shops and the places people live: each one owned end to end. Open one for its film, how it was built, the risks it respected and what it taught me."
        aside={
          <FactGrid
            facts={[
              { label: "Projects", value: works.length, pad: 2, caption: "Each with the full story" },
              { label: "On film", value: filmed.length, pad: 2, caption: "About a minute each" },
              { label: "Shipping", value: yearsOfExperience(), suffix: "+", caption: "Years, mobile to cloud" },
              { label: "Range", value: span, caption: "Years covered here", ink: true },
            ]}
          />
        }
      />

      {featured && (
        <div className="mt-16 md:mt-24">
          <FeaturedWork work={featured} />
        </div>
      )}

      <div className="mt-16 md:mt-20">
        <DisciplineBand items={site.disciplines} />
      </div>

      {showreel && (
        <section aria-labelledby="showreel-title" className="mt-20 flex flex-col gap-8 md:mt-28">
          <SectionHeading
            id="showreel-title"
            index={2}
            title={showreel.name}
            description="A two-minute drive through a wet city, lit only by their own pages. Every chapter opens the project it shows."
          />
          <ReelPlayer film={showreel} chapters />
        </section>
      )}

      <section aria-labelledby="index" className="mt-24 flex flex-col gap-8 md:mt-32">
        <SectionHeading id="index" index={3} title="The index" description="Pick a field, then open a project for the whole story." />
        <WorksIndex works={works.map(toCard)} fields={fields} />
      </section>

      <section aria-labelledby="unlocked" className="mt-24 flex flex-col gap-8 md:mt-32">
        <SectionHeading
          id="unlocked"
          index={4}
          title="What the work added up to"
          description="Every project page ends with what it taught me. Together, they read like a skill tree."
        />
        <FactGrid
          className="lg:w-full lg:grid-cols-4"
          facts={[
            { label: "Risks respected", value: works.reduce((n, w) => n + w.care.length, 0), caption: "Each with a written safeguard" },
            { label: "Decisions", value: works.reduce((n, w) => n + w.decisions.length, 0), caption: "Explained, not just made" },
            { label: "Lessons", value: works.reduce((n, w) => n + w.lessons.length, 0), caption: "Carried into the next project" },
            { label: "Skills unlocked", value: new Set(works.flatMap((w) => w.skills)).size, caption: "Across mobile, web, cloud and AI", ink: true },
          ]}
        />
      </section>

      <InkCta
        title="Have a product with a *hard problem* in it?"
        body="Mobile, web, backend, cloud or the AI layer on top. I can own it end to end, or slot into the team that does."
        primary={{ href: "/contact", label: "Start a conversation" }}
        secondary={{ href: "/resume", label: "Read the résumé" }}
        watermark="Ship."
      />
    </Container>
  );
}
