import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Milestones } from "@/components/about/milestones";
import { Tile, TileHeader } from "@/components/home/tile";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { ReadingProgress } from "@/components/site/article-tools";
import { InkCta } from "@/components/site/ink-cta";
import { Container, SectionHeading } from "@/components/site/primitives";
import { ReelPlayer } from "@/components/reels/reel-player";
import { PlainChip, TechChip, TechSheetProvider } from "@/components/stack/tech-sheet";
import { splitAlso } from "@/lib/stack";
import { Decisions } from "@/components/works/decisions";
import { ArchitectureFlow, CareRegister, LessonTiles, SkillsUnlocked } from "@/components/works/project-parts";
import { SectionDock } from "@/components/works/section-dock";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkLogo } from "@/components/works/work-logo";
import { StageMorph } from "@/components/works/work-morph";
import { NextWork, WorkPagerLink } from "@/components/works/work-pager";
import { WorkShots } from "@/components/works/work-shots";
import { madeBy, pad } from "@/lib/format";
import { filmOf } from "@/lib/reels";
import { buildPageMetadata, serializeJsonLd, workDetailJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getWork, getWorks, toCard, worksByTech } from "@/lib/works";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWorks().map((w) => ({ slug: w.slug }));
}

export const dynamicParams = false;

const listFormat = new Intl.ListFormat("en-GB", { type: "conjunction" });

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return { title: "Work" };
  const made = madeBy(work.company);
  return buildPageMetadata({
    title: `${work.title} — ${work.category} Case Study${work.film ? " & Film" : ""}`,
    description: `${work.description} ${made.label === "Made as" ? `${made.value} (${work.year}).` : `Built as ${work.role} (${work.year}) at ${work.company}.`} ${work.outcome}`,
    path: `/works/${work.slug}`,
    useDefaultImage: false,
    keywords: [work.title, work.category, work.role, ...work.tags, ...work.platforms, ...work.skills, site.name],
  });
}

export default async function WorkPage({ params }: Params) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();

  const works = getWorks();
  const i = works.findIndex((w) => w.slug === slug);
  const prev = works[(i - 1 + works.length) % works.length];
  const next = works[(i + 1) % works.length];
  const film = filmOf(work);
  const tools = splitAlso(work.also);
  /** The next work with a film, offered when this one's ends. */
  const nextFilm = film && [...works.slice(i + 1), ...works.slice(0, i)].map(filmOf).find((f) => f !== null);
  const external = work.url && /^https?:/.test(work.url);

  const meta = [
    { label: "Year", value: work.year },
    { label: "Role", value: work.role },
    madeBy(work.company),
    { label: "Platforms", value: work.platforms.join(", ") },
    { label: "Status", value: work.status },
  ];

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(workDetailJsonLd(work, film)) }}
      />
      <Container>
        <Reveal immediate y={6} className="flex items-center justify-between gap-4">
          <Button asChild variant="ghost" className="-ml-2.5 text-muted-foreground">
            <Link href="/works">
              <ArrowLeftIcon data-icon="inline-start" />
              Work
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground numerals">
              Project {pad(i + 1)} of {pad(works.length)}
            </span>
            <div className="flex gap-1">
              <WorkPagerLink work={prev} back />
              <WorkPagerLink work={next} />
            </div>
          </div>
        </Reveal>

        <header className="mt-8 grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-end">
          <div className="flex flex-col gap-5">
            <Reveal immediate y={8} className="flex items-center gap-3">
              {work.logo ? <WorkLogo work={work} className="mr-1 size-12 md:size-14" /> : <span aria-hidden className="size-2 rounded-full" style={{ background: work.accent }} />}
              <span className="eyebrow">{work.category}</span>
              <span aria-hidden className="hairline max-w-24" />
            </Reveal>
            <SplitText text={work.title} delay={0.1} className="font-serif text-display font-normal text-balance" />
          </div>
          <div className="flex flex-col gap-5 lg:pb-3">
            <Reveal immediate delay={0.3} className="max-w-[54ch] text-lead text-pretty text-muted-foreground">
              {work.description}
            </Reveal>
            <Reveal immediate delay={0.4} className="flex flex-wrap items-center gap-2">
              {work.tags.map((t) => (
                <span key={t} className="rounded-full bg-paper-shade px-3 py-1 text-xs text-muted-foreground ring-1 ring-foreground/[0.06]">
                  {t}
                </span>
              ))}
              {work.url && (
                <Button asChild variant="ghost" size="sm">
                  <a href={work.url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    Visit
                    <ArrowUpRightIcon data-icon="inline-end" />
                  </a>
                </Button>
              )}
            </Reveal>
          </div>
        </header>

        {/* The film, or the cover. It isn't faded in: the picture may be arriving from the page before. */}
        <section id="film" aria-label={film ? `The film of ${work.title}` : `${work.title}, drawn`} className="mt-10 md:mt-12">
          {film ? (
            <ReelPlayer film={film} next={nextFilm} chapters priority />
          ) : (
            <StageMorph slug={work.slug}>
              <div className="overflow-hidden rounded-[1.5rem] bg-card/40 p-2 shadow-paper ring-1 ring-foreground/[0.07] md:p-3">
                <WorkVisual work={work} priority className="aspect-[16/10] rounded-2xl md:aspect-[16/8]" />
              </div>
            </StageMorph>
          )}
        </section>

        <Reveal className="mt-10 md:mt-12">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-rule py-5 text-sm md:flex md:flex-wrap md:justify-between md:gap-x-10">
            {meta.map(({ label, value }) => (
              <div key={label} className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-pretty numerals">{value}</dd>
              </div>
            ))}
          </dl>
          {film && (
            <p className="mt-4 max-w-[80ch] text-xs leading-relaxed text-pretty text-muted-foreground">
              {film.note ?? "The film shows the real interface, filled with sample data."} {film.credit}
            </p>
          )}
        </Reveal>

        {/* 01 · The brief */}
        <section aria-labelledby="brief" className="mt-20 grid gap-10 md:mt-28 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading id="brief" index={1} title="The brief" />
          </div>
          <div className="flex flex-col gap-10">
            <Reveal className="prose-editorial has-dropcap text-[1.125rem]">
              {work.brief.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Reveal>
            <Tile className="gap-3 overflow-hidden p-6 pl-7 md:p-7 md:pl-8" plain>
              <span aria-hidden className="absolute inset-y-6 left-0 w-0.5 rounded-full" style={{ background: work.accent }} />
              <TileHeader label="The outcome" />
              <p className="max-w-[52ch] font-serif text-[1.375rem] leading-snug text-pretty">{work.outcome}</p>
            </Tile>
          </div>
        </section>

        {work.shots && <WorkShots name={work.title} shots={work.shots} className="mt-16 md:mt-24" />}

        {/* 02 · How it was built */}
        <section aria-labelledby="built" className="mt-24 flex flex-col gap-10 md:mt-32">
          <SectionHeading
            id="built"
            index={2}
            title="How it was built"
            description="The shape of the system first, then the decisions that mattered most."
          />
          <ArchitectureFlow nodes={work.architecture} accent={work.accent} />
          <div className="mt-6 grid gap-x-16 gap-y-6 lg:mt-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="flex flex-col gap-2 lg:sticky lg:top-28 lg:self-start">
              <h3 className="font-serif text-title">What I decided, and why</h3>
              <p className="text-sm text-pretty text-muted-foreground">Open one to read the reasoning.</p>
            </div>
            <Decisions items={work.decisions} />
          </div>
        </section>

        {/* 03 · Built with care */}
        <section aria-labelledby="care" className="mt-24 flex flex-col gap-10 md:mt-32">
          <SectionHeading
            id="care"
            index={3}
            title="Built with care"
            description="What could have gone wrong, taken seriously before it did, and the safeguard that answered each risk."
          />
          <CareRegister items={work.care} accent={work.accent} />
        </section>

        {/* 04 · Stack */}
        <section aria-labelledby="stack" className="mt-24 flex flex-col gap-8 md:mt-32">
          <SectionHeading id="stack" index={4} title="The stack" description={`Open any ${tools.base.length ? "shaded " : ""}tool to see how it earned its place.`} />
          <TechSheetProvider builtWith={worksByTech()}>
            <ul className="flex flex-wrap gap-2">
              {tools.base.map((name) => (
                <li key={name}>
                  <PlainChip name={name} />
                </li>
              ))}
              {work.stack.map((id) => (
                <li key={id}>
                  <TechChip id={id} />
                </li>
              ))}
            </ul>
          </TechSheetProvider>
          {tools.others.length > 0 && (
            <p className="-mt-3 max-w-[70ch] text-sm text-pretty text-muted-foreground">
              Also built with <span className="text-foreground">{listFormat.format(tools.others)}</span>.
            </p>
          )}
        </section>

        {/* 05 · Delivery */}
        <section aria-labelledby="delivery" className="mt-24 flex flex-col gap-12 md:mt-32">
          <SectionHeading id="delivery" index={5} title="How it was delivered" />
          <Milestones items={work.phases.map((p, n) => ({ year: pad(n + 1), title: p.name, detail: p.detail }))} />
        </section>

        {/* 06 · What it taught me */}
        <section aria-labelledby="taught" className="mt-24 flex flex-col gap-10 md:mt-32">
          <SectionHeading
            id="taught"
            index={6}
            title="What it taught me"
            description="Every project changes the engineer who builds it. This is what this one changed."
          />
          <LessonTiles lessons={work.lessons} />
          <div className="flex flex-col gap-4 pt-2">
            <p className="eyebrow">Skills unlocked · {pad(work.skills.length)}</p>
            <SkillsUnlocked skills={work.skills} accent={work.accent} />
          </div>
        </section>

        <NextWork prev={toCard(prev)} next={toCard(next)} />

        <InkCta
          title="Have a product that needs *this kind of care?*"
          body="Mobile, web, backend, cloud or the AI layer on top. I can own it end to end, or slot into the team that does."
          primary={{ href: "/contact", label: "Start a conversation" }}
          secondary={{ href: "/works", label: "All projects" }}
          watermark="Ship."
        />
      </Container>
      <SectionDock
        film={film !== null}
        until="more-work"
        sections={[
          { id: "film", label: film ? "Film" : "Cover" },
          { id: "brief", label: "Brief" },
          { id: "built", label: "How it was built" },
          { id: "care", label: "Care" },
          { id: "stack", label: "Stack" },
          { id: "delivery", label: "Delivery" },
          { id: "taught", label: "Lessons" },
        ]}
      />
    </>
  );
}
