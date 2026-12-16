import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, MailIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tile } from "@/components/home/tile";
import { Reveal } from "@/components/motion/reveal";
import { FactGrid } from "@/components/site/fact-grid";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { EssayList, type EssayRow } from "@/components/writing/essay-list";
import { Letter, Monogram } from "@/components/writing/letter";
import { SeriesTiles } from "@/components/writing/series-tiles";
import { Verse } from "@/components/writing/verse";
import { getArtifact } from "@/lib/artifacts";
import { getAllBlogPosts, getSeries } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { blogCollectionJsonLd, buildPageMetadata, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { writing } from "@/lib/writing";

export const metadata: Metadata = buildPageMetadata({
  title: "Engineering Writing & Essays",
  description: `Technical essays by ${site.name} on AI-native software engineering, testing, TypeScript contracts, CI/CD pipelines, AWS architecture and shipping reliable software.`,
  path: "/blog",
  keywords: ["Software Engineering Blog", "AI-Native Engineering", "TypeScript", "CI/CD", "Testing", "LLM Evaluations", site.name],
});

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function Epigraph() {
  const codex = getArtifact("relic-codex-cylinder");
  return (
    <Tile order={1} className="w-full gap-5 p-6 lg:w-[25rem]">
      <figure className="relative overflow-hidden rounded-xl bg-[#050506] ring-1 ring-foreground/[0.08] dark:ring-white/[0.08]">
        <div className="relative aspect-[16/8.2] w-full">
          <Image
            src={codex.src}
            alt={codex.alt}
            fill
            preload
            quality={85}
            sizes="(min-width: 1024px) 24rem, 100vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover/tile:scale-[1.04]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_95%_at_50%_50%,transparent_54%,oklch(0.05_0_0/0.65)_100%)]"
          />
        </div>
        <figcaption className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-black/70 px-3 py-1.5 text-[0.625rem] tracking-[0.16em] text-[oklch(0.92_0_0/0.7)] uppercase">
          <span className="text-vermilion">{codex.plate}</span>
          <span className="font-serif text-[0.75rem] tracking-normal normal-case italic text-[oklch(0.92_0_0/0.78)]">
            {codex.title}
          </span>
        </figcaption>
      </figure>
      <span aria-hidden className="font-serif text-[4rem] leading-[0.55] text-vermilion">
        “
      </span>
      <blockquote className="-mt-2 font-serif text-[1.45rem] leading-snug text-balance italic">{writing.epigraph.text}</blockquote>
      <div className="flex items-center justify-between gap-4 border-t border-rule pt-4">
        <p className="text-sm text-muted-foreground">
          {site.name} · <span className="italic">{writing.epigraph.attribution.toLowerCase()}</span>
        </p>
        <Monogram className="size-11 text-lg" />
      </div>
    </Tile>
  );
}

export default function WritingPage() {
  const posts = getAllBlogPosts();
  const latest = posts[0];
  // When a series lands in one day, "the latest" starts at its first part.
  const start = latest?.series ? (getSeries(latest.series).find((p) => p.date === latest.date) ?? latest) : latest;
  const series = writing.series.map((s) => ({ ...s, posts: getSeries(s.name) })).filter((s) => s.posts.length > 0);
  const inSeries = series.reduce((n, s) => n + s.posts.length, 0);
  const minutes = posts.reduce((n, p) => n + p.readingMinutes, 0);
  const archiveHall = getArtifact("city-library-ruins");

  const essays: EssayRow[] = posts.map((p, i) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    date: formatDate(p.date),
    readingMinutes: p.readingMinutes,
    number: posts.length - i,
    series: p.series,
    part: p.part,
    cover: p.cover,
    coverAlt: p.coverAlt,
    plate: p.plate,
  }));

  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogCollectionJsonLd(posts)) }}
      />
      <PageHeader
        index={1}
        eyebrow={writing.eyebrow}
        title={writing.title}
        lead={writing.lead}
        actions={
          <>
            {start && (
              <Button asChild size="lg">
                <Link href={`/blog/${start.slug}`}>
                  Read the latest
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            )}
            <Button asChild size="lg" variant="ghost">
              <a href="#correspondence">
                <MailIcon data-icon="inline-start" />
                Write to me
              </a>
            </Button>
          </>
        }
        aside={<Epigraph />}
      />

      <FactGrid
        className="mt-16 md:mt-20 lg:w-full lg:grid-cols-4"
        facts={[
          { label: "Essays", value: posts.length, pad: 2, caption: "Published so far, newest first" },
          { label: "Reading", value: minutes, caption: "Minutes, if you read every word" },
          { label: "Latest", value: latest ? shortDate.format(new Date(latest.date)) : "—", caption: latest?.title },
          { label: "In a series", value: inSeries, pad: 2, caption: series.length === 1 ? series[0].name : `Across ${series.length} series`, ink: true },
        ]}
      />

      {series.map((s, i) => (
        <section key={s.name} aria-labelledby={`series-${i + 1}`} className="mt-24 flex flex-col gap-10 md:mt-32">
          <SectionHeading id={`series-${i + 1}`} index={2 + i} title={s.name} description={s.blurb} />
          <SeriesTiles posts={s.posts} />
        </section>
      ))}

      <section aria-labelledby="essays" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading id="essays" index={2 + series.length} title="Every essay" description="Hover or focus a title to read its opening." />
        <EssayList essays={essays} />
      </section>

      <section aria-labelledby="verse" className="mt-24 grid gap-10 md:mt-32 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="verse" index={3 + series.length} title={writing.verse.title} description="Why I write before I build." />
          <Reveal delay={0.2} className="hidden lg:block">
            <figure className="overflow-hidden rounded-2xl bg-ink-surface shadow-paper ring-1 ring-foreground/[0.08] dark:ring-white/[0.08]">
              <div className="relative aspect-[3/4] w-full bg-[#060607]">
                <Image
                  src={archiveHall.src}
                  alt={archiveHall.alt}
                  fill
                  quality={85}
                  sizes="18rem"
                  className="object-cover"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_95%_at_50%_45%,transparent_55%,oklch(0.06_0_0/0.6)_100%)]"
                />
              </div>
              <figcaption className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 text-ink-surface-foreground">
                <span className="text-[0.625rem] font-medium tracking-[0.16em] text-vermilion uppercase">
                  {archiveHall.plate} · {archiveHall.title}
                </span>
                <span className="font-serif text-xs italic text-[oklch(0.92_0_0/0.7)]">
                  One reader at the lectern before the first stone is laid.
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
        <Verse stanzas={writing.verse.stanzas} attribution={site.name} />
      </section>

      <section id="correspondence" aria-labelledby="correspondence-title" className="mt-24 flex scroll-mt-28 flex-col gap-10 md:mt-32">
        <SectionHeading id="correspondence-title" index={4 + series.length} title="Correspondence" description="Every letter gets an answer." />
        <Letter />
      </section>
    </Container>
  );
}
