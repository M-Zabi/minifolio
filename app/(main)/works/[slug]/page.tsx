import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Milestones } from "@/components/about/milestones";
import { Tile, TileHeader } from "@/components/home/tile";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { ReadingProgress } from "@/components/site/article-tools";
import { InkCta } from "@/components/site/ink-cta";
import { Container, SectionHeading } from "@/components/site/primitives";
import { TechChip, TechSheetProvider } from "@/components/stack/tech-sheet";
import { ArchitectureFlow, CareRegister, LessonTiles, SkillsUnlocked } from "@/components/works/project-parts";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkLogo, WorkName } from "@/components/works/work-logo";
import { WorkShots } from "@/components/works/work-shots";
import { buildPageMetadata, serializeJsonLd, workDetailJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getWork, getWorks, worksByTech } from "@/lib/works";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWorks().map((w) => ({ slug: w.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return { title: "Work" };
  return buildPageMetadata({
    title: `${work.title} — ${work.category} Case Study`,
    description: `${work.description} Built as ${work.role} (${work.year}) at ${work.company}. ${work.outcome}`,
    path: `/works/${work.slug}`,
    useDefaultImage: false,
    keywords: [work.title, work.category, work.role, ...work.tags, ...work.platforms, ...work.skills, site.name],
  });
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function WorkPage({ params }: Params) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();

  const works = getWorks();
  const i = works.findIndex((w) => w.slug === slug);
  const prev = works[(i - 1 + works.length) % works.length];
  const next = works[(i + 1) % works.length];
  const external = work.url && /^https?:/.test(work.url);

  const meta = [
    { label: "Year", value: work.year },
    { label: "Role", value: work.role },
    { label: "Built at", value: work.company },
    { label: "Platforms", value: work.platforms.join(", ") },
    { label: "Status", value: work.status },
  ];

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(workDetailJsonLd(work)) }}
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
              <Button asChild variant="outline" size="icon-sm" aria-label={`Previous project: ${prev.title}`}>
                <Link href={`/works/${prev.slug}`}>
                  <ArrowLeftIcon />
                </Link>
              </Button>
              <Button asChild variant="outline" size="icon-sm" aria-label={`Next project: ${next.title}`}>
                <Link href={`/works/${next.slug}`}>
                  <ArrowRightIcon />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>

        <header className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
          <div className="flex flex-col gap-6">
            <Reveal immediate y={8} className="flex items-center gap-3">
              {work.logo ? <WorkLogo work={work} className="mr-1 size-14 md:size-16" /> : <span aria-hidden className="size-2 rounded-full" style={{ background: work.accent }} />}
              <span className="eyebrow">{work.category}</span>
              <span aria-hidden className="hairline max-w-24" />
            </Reveal>
            <SplitText text={work.title} delay={0.1} className="font-serif text-display font-normal text-balance" />
            <Reveal immediate delay={0.4} className="max-w-[54ch] text-lead text-muted-foreground">
              {work.description}
            </Reveal>
            <Reveal immediate delay={0.5} className="flex flex-wrap items-center gap-2">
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
          <Reveal immediate delay={0.55}>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule pt-4 text-sm lg:grid-cols-1">
              {meta.map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="numerals">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </header>

        <Reveal immediate delay={0.35} y={24} className="mt-12 md:mt-16">
          <div className="overflow-hidden rounded-[1.5rem] p-2 shadow-paper ring-1 ring-foreground/[0.07] md:p-3">
            <WorkVisual work={work} priority className="aspect-[16/10] rounded-2xl md:aspect-[16/8]" />
          </div>
        </Reveal>

        {/* 01 · The brief */}
        <section aria-labelledby="brief" className="mt-24 grid gap-10 md:mt-32 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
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
            description="The shape of the system, then the decisions that mattered most."
          />
          <ArchitectureFlow nodes={work.architecture} accent={work.accent} />
          <div className="grid gap-3 md:grid-cols-2">
            {work.decisions.map((d, n) => (
              <Tile key={d.title} order={n} className="gap-3 p-6 md:p-7">
                <TileHeader label={`Decision ${pad(n + 1)}`} />
                <h3 className="font-serif text-[1.5rem] leading-tight text-balance">{d.title}</h3>
                <p className="text-pretty text-muted-foreground">{d.body}</p>
              </Tile>
            ))}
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
          <SectionHeading id="stack" index={4} title="The stack" description="Open any tool to see how it earned its place." />
          <TechSheetProvider builtWith={worksByTech()}>
            <ul className="flex flex-wrap gap-2">
              {work.stack.map((id) => (
                <li key={id}>
                  <TechChip id={id} />
                </li>
              ))}
            </ul>
          </TechSheetProvider>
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

        {/* Next */}
        <nav aria-label="More projects" className="mt-24 grid gap-3 md:mt-32 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Tile className="p-0">
            <Link href={`/works/${prev.slug}`} className="group/prev flex h-full flex-col justify-between gap-8 p-6 md:p-7">
              <span className="eyebrow flex items-center gap-2">
                <ArrowLeftIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/prev:-translate-x-0.5" />
                Previous project
              </span>
              <span className="font-serif text-title text-balance transition-colors group-hover/prev:text-vermilion">
                <WorkName work={prev} />
              </span>
            </Link>
          </Tile>
          <Tile className="p-0">
            <Link href={`/works/${next.slug}`} className="group/next grid h-full gap-6 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-center">
              <span className="flex flex-col gap-3 p-3 sm:p-4">
                <span className="eyebrow flex items-center gap-2">
                  Next project
                  <ArrowRightIcon className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/next:translate-x-0.5" />
                </span>
                <span className="font-serif text-title text-balance transition-colors group-hover/next:text-vermilion">
                  <WorkName work={next} />
                </span>
                <span className="text-sm text-pretty text-muted-foreground">{next.description}</span>
              </span>
              <WorkVisual work={next} still mark={false} sizes="24rem" className="aspect-[16/10] rounded-xl transition-transform duration-700 ease-out-expo group-hover/next:scale-[1.01]" />
            </Link>
          </Tile>
        </nav>

        <InkCta
          title="Have a product that needs *this kind of care?*"
          body="Mobile, web, backend, cloud or the AI layer on top. I can own it end to end, or slot into the team that does."
          primary={{ href: "/contact", label: "Start a conversation" }}
          secondary={{ href: "/works", label: "All projects" }}
          watermark="Ship."
        />
      </Container>
    </>
  );
}
