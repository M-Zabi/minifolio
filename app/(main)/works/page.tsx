import type { Metadata } from "next";
import { FactGrid } from "@/components/site/fact-grid";
import { InkCta } from "@/components/site/ink-cta";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { CraftMap } from "@/components/works/craft-map";
import { DisciplineBand, FeaturedWork } from "@/components/works/featured-work";
import { WorksIndex } from "@/components/works/works-index";
import { Showreels } from "@/components/reels/showreels";
import { getShowreels } from "@/lib/reels";
import { yearsOfExperience } from "@/lib/resume";
import { buildPageMetadata, recruiterKeywords, serializeJsonLd, worksCollectionJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { fields, getWorks, toCard } from "@/lib/works";

export const metadata: Metadata = buildPageMetadata({
  title: "Shipped Work & Engineering Case Studies",
  description: `Engineering case studies by ${site.name}, many with a film: AI assistants, infrastructure agents, team tools, fintech, mobile apps, commerce and maps, with the architecture, trade-offs and safeguards behind each.`,
  path: "/works",
  useDefaultImage: false,
  keywords: recruiterKeywords(["Software Engineering Portfolio", "Architecture Case Studies", "Shipped Products"]),
});

export default function WorksPage() {
  const works = getWorks();
  const showreels = getShowreels();
  const [featured] = works;
  const starts = works.map((w) => w.start);
  const span = starts.length ? `${Math.min(...starts)}–${String(new Date().getFullYear()).slice(2)}` : "—";

  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(worksCollectionJsonLd(works, showreels)) }}
      />
      <PageHeader
        index={1}
        eyebrow="Selected work"
        title="Things I’ve *built and shipped.*"
        lead="AI, teams, money, shops and the places people live: each one owned end to end. Open one for its film, how it was built, the risks it respected and what it taught me."
        aside={
          <FactGrid
            facts={[
              { label: "Depth", value: "End to end", caption: "From the schema to the store listing" },
              { label: "Stack", value: "Rust to React", caption: "With Python, Node.js and SQL between" },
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

      {showreels.length > 0 && (
        <section aria-labelledby="showreel-title" className="mt-20 flex flex-col gap-8 md:mt-28">
          <SectionHeading
            id="showreel-title"
            index={2}
            title="Engineering, in motion"
            description="The interface, the data and the machinery behind them, filmed from software that runs."
          />
          <Showreels films={showreels} />
        </section>
      )}

      <section aria-labelledby="index" className="mt-24 flex flex-col gap-8 md:mt-32">
        <SectionHeading id="index" index={3} title="The index" description="Pick a field, then open a project for the whole story." />
        <WorksIndex works={works.map(toCard)} fields={fields} />
      </section>

      <section aria-labelledby="underneath" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="underneath"
          index={4}
          title="The engineering underneath"
          description="What the work is made of, and the project each part comes from."
        />
        <CraftMap works={works} />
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
