import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, FileTextIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommitGraph } from "@/components/developer/commit-graph";
import { ExperienceTimeline } from "@/components/developer/experience-timeline";
import { RecentBuilds } from "@/components/developer/recent-builds";
import { Tile, TileHeader } from "@/components/home/tile";
import { RevealImage } from "@/components/motion/reveal-image";
import { ReelPlayer } from "@/components/reels/reel-player";
import { FactGrid } from "@/components/site/fact-grid";
import { InkCta } from "@/components/site/ink-cta";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { getArtifact } from "@/lib/artifacts";
import { commitYear } from "@/lib/commit-year";
import { disciplines } from "@/lib/disciplines";
import { formatRange } from "@/lib/format";
import { getShowreels } from "@/lib/reels";
import { resume, yearsOfExperience } from "@/lib/resume";
import { breadcrumbJsonLd, buildPageMetadata, recruiterKeywords, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { stackGroups, stackItems } from "@/lib/stack";
import { getWork, toCard, worksByTech } from "@/lib/works";
import { TechChip, TechSheetProvider } from "@/components/stack/tech-sheet";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "Senior Full-Stack Engineer · Stack & Experience",
  description: `Engineering stack, architecture experience and career timeline of ${site.name}: ${yearsOfExperience()}+ years shipping React, Next.js, Vue, React Native, Node.js, Python, Ruby on Rails, payments and AI assistants.`,
  path: "/developer",
  useDefaultImage: false,
  keywords: recruiterKeywords(["Engineering Stack", "System Architecture", "Cloud Infrastructure"]),
});

const APPROACH = [
  {
    title: "Own it end to end",
    body: "From the schema to the store listing. Fewer hand-offs means fewer gaps and much faster feedback.",
  },
  {
    title: "Infrastructure is code",
    body: "Every environment is reproducible, reviewed and deployed from a merge, never from a console click.",
  },
  {
    title: "Tests where it hurts",
    body: "End-to-end coverage on money and identity paths, focused unit tests on logic, and CI that fails loudly.",
  },
  {
    title: "AI in the loop, judgement in charge",
    body: "Models draft, refactor and test alongside me. I own the architecture, the review and the result.",
  },
];

export default function DeveloperPage() {
  const current = resume.work.find((w) => !w.end);
  const foundry = getArtifact("monolith-clockwork-foundry");
  const reel = getShowreels().find((film) => film.works.length > 0);
  const builds = (reel?.works ?? []).flatMap((slug) => {
    const work = getWork(slug);
    if (!work) return [];
    const named = work.stack.flatMap((id) => stackItems.find((item) => item.id === id)?.label ?? []);
    return [{ ...toCard(work), tools: [...(work.also ?? []), ...named].slice(0, 6) }];
  });

  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Developer", path: "/developer" },
            ])
          ),
        }}
      />
      <PageHeader
        index={1}
        eyebrow="Developer"
        title="The whole stack, *built to last.*"
        lead={`${yearsOfExperience()}+ years shipping across every layer: mobile apps, CRM platforms, APIs and data, AWS infrastructure, DevOps and CI, with AI built into how the work gets done.`}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/resume">
                <FileTextIcon data-icon="inline-start" />
                Résumé
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/contact">
                Hire me
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
          </>
        }
        aside={
          <FactGrid
            facts={[
              { label: "Experience", value: yearsOfExperience(), suffix: "+", caption: "Years in production" },
              { label: "Disciplines", value: disciplines.length, pad: 2, caption: "Mobile to cloud to AI" },
              { label: "Toolbelt", value: stackItems.length, caption: "Tools used weekly" },
              {
                label: "Currently",
                value: current?.company ?? "Open",
                caption: current?.role ?? site.availability.label,
                ink: true,
              },
            ]}
          />
        }
      />

      {/* Spectrum */}
      <section id="spectrum" aria-labelledby="spectrum-title" className="mt-24 flex scroll-mt-28 flex-col gap-10 md:mt-36">
        <SectionHeading
          id="spectrum-title"
          index={2}
          title="The spectrum"
          description="Every layer of a modern product, from the App Store to the AWS console. I go where the problem is."
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {disciplines.map((d, i) => (
            <Tile key={d.id} order={i} className="min-h-52 justify-between gap-6 p-5">
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-paper-shade text-foreground ring-1 ring-foreground/[0.06] transition-colors duration-300 group-hover/tile:bg-vermilion group-hover/tile:text-vermilion-foreground">
                  <d.Icon className="size-[1.15rem]" strokeWidth={1.75} aria-hidden />
                </span>
                <span aria-hidden className="font-serif text-xs text-muted-foreground/80 italic numerals">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-serif text-[1.375rem] leading-tight">{d.label}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{d.detail}</p>
                <p className="font-mono text-[0.6875rem] text-muted-foreground/80">{d.tools}</p>
              </div>
            </Tile>
          ))}
        </div>
      </section>

      {/* Recent builds */}
      {reel && (
        <section aria-labelledby="builds" className="mt-24 flex flex-col gap-10 md:mt-32">
          <SectionHeading
            id="builds"
            index={3}
            title="Recent engineering"
            description="A Rust app in the Windows tray, an agent that repairs a cluster, sealed records on a phone, and money that always adds up. Watch them run, then read how each was built."
          />
          <div className="flex flex-col gap-4">
            <ReelPlayer film={reel} />
            <p className="max-w-[80ch] text-xs leading-relaxed text-pretty text-muted-foreground">
              {reel.note} {reel.credit}
            </p>
          </div>
          <RecentBuilds builds={builds} />
        </section>
      )}

      {/* Stack */}
      <section id="stack" aria-labelledby="stack-title" className="mt-24 flex scroll-mt-28 flex-col gap-10 md:mt-32">
        <SectionHeading
          id="stack-title"
          index={4}
          title="The toolbelt"
          description="What I reach for weekly. Open any tool to see how it earned its place."
        />
        <TechSheetProvider builtWith={worksByTech()}>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {stackGroups.map((group, i) => (
              <Tile key={group.id} order={i} className={cn("gap-5 p-6", i === 1 && "lg:col-span-2")}>
                <TileHeader label={group.label} folio={i + 1} />
                <p className="max-w-[40ch] text-sm text-muted-foreground">{group.note}</p>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map(({ id }) => (
                    <li key={id}>
                      <TechChip id={id} />
                    </li>
                  ))}
                </ul>
              </Tile>
            ))}
          </div>
        </TechSheetProvider>
      </section>

      {/* Atmospheric Plate */}
      <figure className="mt-20 flex flex-col gap-3 md:mt-24">
        <div className="relative overflow-hidden rounded-2xl bg-ink-surface shadow-lift ring-1 ring-foreground/[0.08]">
          <RevealImage
            src={foundry.src}
            alt={foundry.alt}
            sizes="(min-width: 1152px) 72rem, 100vw"
            className="aspect-[16/10] w-full md:aspect-[21/9]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_95%_at_50%_50%,transparent_58%,oklch(0.08_0_0/0.35)_100%)]"
          />
        </div>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1">
          <span className="eyebrow text-vermilion">
            {foundry.plate} · {foundry.title}
          </span>
          <span className="font-serif text-sm italic text-muted-foreground">{foundry.note}</span>
        </figcaption>
      </figure>

      {/* Commit graph */}
      <section aria-labelledby="commits" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="commits"
          index={5}
          title="A working year in commits"
          description="One working year, from my work GitHub account. It’s company code, so it doesn’t show on my public profile."
        />
        <CommitGraph year={commitYear} />
      </section>

      {/* Experience */}
      <section aria-labelledby="experience" className="mt-24 flex flex-col gap-12 md:mt-32">
        <SectionHeading
          id="experience"
          index={6}
          title="Experience"
          action={
            <Button asChild variant="ghost">
              <Link href="/resume#experience">
                Full detail in the résumé
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
          }
        />
        <ExperienceTimeline work={resume.work} />
      </section>

      {/* Approach */}
      <section aria-labelledby="approach" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading id="approach" index={7} title="How I work" />
        <div className="grid gap-3 md:grid-cols-2">
          {APPROACH.map((item, i) => (
            <Tile key={item.title} order={i} className={cn("gap-4 p-7 md:p-8", i === 3 && "bg-ink-surface text-ink-surface-foreground ring-0")}>
              <span className="font-serif text-4xl leading-none text-vermilion italic numerals">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-serif text-2xl leading-tight">{item.title}</h3>
              <p className={cn("max-w-[46ch]", i === 3 ? "text-[oklch(0.92_0_0/0.7)]" : "text-muted-foreground")}>{item.body}</p>
            </Tile>
          ))}
        </div>
      </section>

      {/* Education */}
      <section aria-labelledby="education" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading id="education" index={8} title="Education" />
        <div className="grid gap-3 md:grid-cols-2">
          {resume.education.map((edu, i) => (
            <Tile key={edu.institution} order={i} className="gap-3 p-7">
              <TileHeader label={edu.start ? formatRange(edu.start, edu.end) : edu.studyType} folio={i + 1} />
              <h3 className="font-serif text-2xl leading-tight">{edu.area}</h3>
              <p className="text-sm">
                {edu.institution}
                {edu.start && <span className="text-muted-foreground"> · {edu.studyType}</span>}
              </p>
              <p className="max-w-[52ch] text-muted-foreground">{edu.summary}</p>
              {edu.highlights && edu.highlights.length > 0 && (
                <ul className="mt-1 flex flex-col gap-1.5 text-sm">
                  {edu.highlights.map((h) => (
                    <li key={h} className="relative pl-5 text-pretty text-muted-foreground">
                      <span aria-hidden className="absolute top-[0.7em] left-0 h-px w-2.5 bg-vermilion" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </Tile>
          ))}
        </div>
      </section>

      <InkCta
        title="Need someone who can *own the whole thing?*"
        body="From the mobile app to the AWS bill: I ship features end to end and leave behind systems the team can run without me."
        primary={{ href: "/contact", label: "Start a conversation" }}
        secondary={{ href: "/resume", label: "Read the résumé" }}
        watermark="Build."
      />
    </Container>
  );
}
