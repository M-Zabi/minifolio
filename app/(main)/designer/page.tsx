import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DesignGallery, ParallaxMosaic, PracticeTiles } from "@/components/designer/designer-client";
import { Reveal } from "@/components/motion/reveal";
import { FactGrid } from "@/components/site/fact-grid";
import { InkCta } from "@/components/site/ink-cta";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { breadcrumbJsonLd, buildPageMetadata, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Design Engineering & UI Craft",
  description: `Product interfaces, design systems, typography and motion crafted by ${site.name}—designed in Figma and engineered directly in production code.`,
  path: "/designer",
  keywords: ["Design Engineer", "UI Engineering", "Design Systems", "Frontend Craft", "Figma to Code", site.name],
});

export default function DesignerPage() {
  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Designer", path: "/designer" },
            ])
          ),
        }}
      />
      <PageHeader
        index={1}
        eyebrow="Designer"
        title="Interfaces, systems and *quiet motion.*"
        lead="The engineer who designs ships better products. I design the way I build: structure first, type and hierarchy next, colour with intent, and motion only where it explains something."
        actions={
          <>
            <Button asChild size="lg">
              <a href="#work">
                See the work
                <ArrowDownIcon data-icon="inline-end" />
              </a>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/contact">
                Commission something
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
          </>
        }
        aside={
          <FactGrid
            facts={[
              { label: "Practices", value: 3, pad: 2, caption: "Interface · type · motion" },
              { label: "Archive", value: 9, pad: 2, caption: "Pieces in the gallery" },
              { label: "Tools", value: "Figma", caption: "Then straight to code" },
              { label: "Rule", value: "1 red", caption: "One accent, used sparingly", ink: true },
            ]}
          />
        }
      />

      <div className="mt-10 md:mt-14">
        <ParallaxMosaic />
      </div>

      <section aria-labelledby="practice" className="mt-16 flex flex-col gap-10 md:mt-24">
        <SectionHeading
          id="practice"
          index={2}
          title="Practice"
          description="Three disciplines, each demonstrating itself. Hover around; nothing here is a screenshot."
        />
        <PracticeTiles />
      </section>

      <section id="work" aria-labelledby="work-title" className="mt-24 flex scroll-mt-28 flex-col gap-8 md:mt-32">
        <SectionHeading
          id="work-title"
          index={3}
          title="Selected work"
          description="Filter by discipline, search the archive, or open a piece for a closer look."
        />
        <Reveal>
          <DesignGallery />
        </Reveal>
      </section>

      <InkCta
        title="Want it *designed and built* by one person?"
        body="No hand-off gap between the mock-up and the merge request. The details survive because the same hands carry them."
        primary={{ href: "/contact", label: "Start a conversation" }}
        secondary={{ href: "/works", label: "See shipped work" }}
        watermark="Craft."
      />
    </Container>
  );
}
