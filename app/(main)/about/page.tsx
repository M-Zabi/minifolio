import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, FileTextIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Formation, type FormationItem } from "@/components/about/formation";
import { Milestones, type Milestone } from "@/components/about/milestones";
import { PhotoStack } from "@/components/about/photo-stack";
import { RelicArchive } from "@/components/about/relic-archive";
import { SideQuests } from "@/components/about/side-quests";
import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { TechChip, TechSheetProvider } from "@/components/stack/tech-sheet";
import { Tile, TileHeader } from "@/components/home/tile";
import { FactGrid } from "@/components/site/fact-grid";
import { InkCta } from "@/components/site/ink-cta";
import { LocalTime } from "@/components/site/islands";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { getArtifact } from "@/lib/artifacts";
import { disciplines } from "@/lib/disciplines";
import { CAREER_START, resume, yearsOfExperience } from "@/lib/resume";
import { breadcrumbJsonLd, buildPageMetadata, PERSON_ID, serializeJsonLd, WEBSITE_ID } from "@/lib/seo";
import { site } from "@/lib/site";
import { stackGroups } from "@/lib/stack";
import { worksByTech } from "@/lib/works";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: `About ${site.fullName}`,
  description: `About ${site.name} (${site.fullName}), a senior full-stack engineer and frontend lead in ${site.location.city} (Bangalore): B.E. in Electronics & Communication, ${yearsOfExperience()}+ years across web, mobile, backend and AI, and the principles behind the work.`,
  path: "/about",
  type: "profile",
  keywords: [site.name, site.fullName, `About ${site.name}`, "Senior Full-Stack Engineer", "Frontend Lead", "Progton Software", "Electronics & Communication Engineering", site.location.city, "Bangalore"],
});

const PRINCIPLES = [
  {
    title: "The whole workflow ships the product",
    body: "A successful product takes the full spectrum: requirement, design, data, code, tests, infrastructure, release and support. Skip a stage and the product feels it, so I learned to stand in every room.",
  },
  {
    title: "Measure, then believe",
    body: "Physics taught me that a perspective is only useful once it makes things measurable. Profiles before optimisations, metrics before opinions, tests before confidence.",
  },
  {
    title: "Plan the moves",
    body: "Map the board, sequence the work, make each step set up the next. Strategy is preparation that compounds, in a codebase and in a career.",
  },
  {
    title: "Put in the work",
    body: "No shortcut beats showing up. The migration, the flaky test, the late rollback: the unglamorous parts are where products are won, and I am ready to do them.",
  },
];

const year = (ym: string) => ym.slice(0, 4);

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
/** Sentence-opening numbers read better as words. */
const spelled = (n: number) => WORDS[n] ?? String(n);

function milestones(): Milestone[] {
  const firstWork = [...resume.work].sort((a, b) => a.start.localeCompare(b.start))[0];
  const items: (Milestone & { sort: string })[] = [
    ...resume.education
      .filter((e) => e.start ?? e.end)
      .map((e) => {
        // Schools count from when they began; a degree with only an end date, from when it was earned.
        const when = (e.start ?? e.end)!;
        return { sort: when, year: year(when), title: e.institution, detail: e.studyType };
      }),
    ...resume.work.map((w) => ({ sort: w.start, year: year(w.start), title: w.company, detail: w.role })),
    { sort: "9999", year: "Now", title: site.now[0]?.value ?? "Building", detail: "AI-native, full-stack, shipping" },
  ];
  if (!firstWork || year(firstWork.start) !== year(CAREER_START)) {
    items.push({ sort: CAREER_START, year: year(CAREER_START), title: "First professional code", detail: "The career begins" });
  }
  return items.sort((a, b) => a.sort.localeCompare(b.sort)).map(({ year: y, title, detail }) => ({ year: y, title, detail }));
}

function formation(): FormationItem[] {
  const college = resume.education.find((e) => /engineering/i.test(e.studyType));
  const school = resume.education.find((e) => e !== college);
  return [
    {
      plate: "atom",
      label: "Higher secondary",
      title: "Physics & chemistry",
      place: school?.institution ?? "School",
      body: "Where it started: the moment a new perspective turns the world calculable, measurable and scientific. I have been chasing that moment ever since.",
    },
    {
      plate: "signal",
      label: "Bachelor of Engineering",
      title: "Electronics & Communication",
      place: college?.institution ?? "College",
      credential: "BE",
      body: "Signals, circuits and systems: how information moves through hardware before it ever reaches software. An engineer’s grounding for everything since.",
    },
    {
      plate: "voice",
      label: "On stage & on paper",
      title: "Speeches, talks and writing",
      place: college?.institution ?? "College",
      credential: "Speech writer & presenter",
      body: "College gave me a voice. I wrote and delivered speeches, presented and wrote constantly, and learned that an idea is only as good as its explanation.",
    },
  ];
}

export default function AboutPage() {
  const citadel = getArtifact("city-sunken-citadel");
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        url: `${site.url}/about`,
        name: `About ${site.name}`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
    ],
  };
  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutJsonLd) }}
      />
      <PageHeader
        index={1}
        eyebrow="About"
        title="An engineer *at heart.*"
        lead={`Physics first, then circuits, then code. ${yearsOfExperience()}+ years in, I build software across the whole workflow, plan the moves that get a product shipped, and put in the work to land them.`}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/resume">
                <FileTextIcon data-icon="inline-start" />
                Read the résumé
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/contact">
                Get in touch
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
          </>
        }
        aside={<PhotoStack />}
      />

      <FactGrid
        className="mt-16 md:mt-20 lg:w-full lg:grid-cols-4"
        facts={[
          { label: "Experience", value: yearsOfExperience(), suffix: "+", caption: `Years shipping software, since ${year(CAREER_START)}` },
          { label: "Trained as", value: "BE", caption: "Electronics & Communication Engineering" },
          { label: "Range", value: disciplines.length, pad: 2, caption: "Disciplines, from mobile apps to AI" },
          { label: "Building", value: "Now", caption: site.now[0]?.value, ink: true },
        ]}
      />

      {/* Story */}
      <section aria-labelledby="story" className="mt-24 grid gap-10 md:mt-32 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col gap-10 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="story" index={2} title="The story so far" />
          <Reveal delay={0.2} className="hidden border-l-2 border-vermilion pl-5 lg:block">
            <p className="font-serif text-[1.375rem] leading-snug text-balance italic">
              “A good perspective makes the world calculable, measurable, scientific.”
            </p>
            <p className="mt-3 eyebrow">What physics taught me</p>
          </Reveal>
        </div>
        <Reveal className="prose-editorial has-dropcap text-[1.125rem]">
          <p>
            It started with physics. At school I fell for physics and chemistry, for the moment a new way of looking at
            the world makes it calculable, measurable and scientific. A falling apple becomes an equation; a reaction
            becomes a balance. I have been chasing that moment ever since.
          </p>
          <p>
            That pull took me to a Bachelor of Engineering in Electronics &amp; Communication: signals, circuits,
            microprocessors, the hardware that information travels through before it ever reaches software. College also
            gave me a voice. I wrote and delivered speeches, presented, and wrote constantly, and learned that an idea is
            only as good as your ability to explain it.
          </p>
          <p>
            I started working in {year(CAREER_START)} and have not stopped. Progton Technologies taught me to ship for real
            clients, from PSD designs to apps in the App Store and Play, and named me its best newcomer that first year.
            CognitiveClouds taught me real-time products: live crypto prices, video and food delivery. At Progton
            Software, since 2020, I lead the frontend team and own modules end to end, from React Native apps and
            Next.js and Vue products to the AI assistant, token metering and payments in SmartLedger.AI.
          </p>
          <p>
            {spelled(yearsOfExperience())} years in, the lesson that matters most is that it takes the full spectrum of the software
            workflow to ship a successful product: requirements, design, data, code, tests, infrastructure, release and
            support. Skip one and the product feels it. So I learned them all, and today I work AI-native, with models and
            agents drafting, testing and chasing regressions alongside me while I keep the judgement.
          </p>
          <p>
            Away from the keyboard you will usually find me deep in an RPG. Long games reward preparation, patience and
            choices with consequences, which is how I approach a career too: plan the moves strategically, then put in
            the work to make them land.
          </p>
        </Reveal>
      </section>

      {/* Atmospheric Plate */}
      <figure className="mt-20 flex flex-col gap-3 md:mt-24">
        <div className="relative overflow-hidden rounded-2xl bg-ink-surface shadow-lift ring-1 ring-foreground/[0.08]">
          <RevealImage
            src={citadel.src}
            alt={citadel.alt}
            sizes="(min-width: 1152px) 72rem, 100vw"
            className="aspect-[16/10] w-full md:aspect-[21/9]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_95%_at_50%_50%,transparent_58%,oklch(0.08_0_0/0.35)_100%)]"
          />
        </div>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1">
          <span className="eyebrow text-vermilion">{citadel.plate} · {citadel.title}</span>
          <span className="font-serif text-sm italic text-muted-foreground">{citadel.note}</span>
        </figcaption>
      </figure>

      {/* Formation */}
      <section aria-labelledby="formation" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="formation"
          index={3}
          title="Formation"
          description="Before the code: the science, the engineering and the speeches that shaped how I work."
        />
        <Formation items={formation()} />
      </section>

      {/* Milestones */}
      <section aria-labelledby="milestones" className="mt-24 flex flex-col gap-12 md:mt-32">
        <SectionHeading
          id="milestones"
          index={4}
          title="Milestones"
          description={`From the first professional code in ${year(CAREER_START)} to owning products end to end.`}
        />
        <Milestones items={milestones()} />
      </section>

      {/* Principles */}
      <section aria-labelledby="principles" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading id="principles" index={5} title="What I hold to" />
        <div className="grid gap-3 md:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <Tile key={p.title} order={i} className="gap-4 p-7 md:p-8">
              <span className="font-serif text-4xl leading-none text-vermilion italic numerals">{i + 1}</span>
              <h3 className="font-serif text-[1.625rem] leading-tight">{p.title}</h3>
              <p className="max-w-[48ch] text-muted-foreground">{p.body}</p>
            </Tile>
          ))}
        </div>
      </section>

      {/* Side quests */}
      <section aria-labelledby="side-quests" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="side-quests"
          index={6}
          title="Side quests"
          description="Games help. Long RPGs are practice in patience, preparation and choices that carry consequences."
        />
        <SideQuests />
      </section>

      {/* Field archive */}
      <section aria-labelledby="archive" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="archive"
          index={7}
          title="Field archive"
          description="Relics, hovering monoliths and carved fragments from an unmapped horizon. Select a plate to inspect."
        />
        <RelicArchive />
      </section>

      {/* Now */}
      <section aria-labelledby="now" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="now"
          index={8}
          title="Now"
          description={
            <>
              What has my attention this season. It is <LocalTime className="text-foreground" /> in {site.location.city}.
            </>
          }
        />
        <div className="grid gap-3 md:grid-cols-4">
          {[...site.now, { label: "Open to", value: site.availability.label }].map(({ label, value }, i) => (
            <Tile key={label} order={i} className={cn("min-h-40 justify-between gap-6 p-6", i === 3 && "bg-ink-surface text-ink-surface-foreground ring-0")}>
              <TileHeader label={<span className={i === 3 ? "text-[oklch(0.92_0_0/0.65)]" : undefined}>{label}</span>} folio={i + 1} />
              <p className="font-serif text-xl leading-snug">{value}</p>
            </Tile>
          ))}
        </div>
      </section>

      {/* Toolbox */}
      <section aria-labelledby="toolbox" className="mt-24 flex flex-col gap-10 md:mt-32">
        <SectionHeading
          id="toolbox"
          index={9}
          title="Toolbox"
          description="Every tool here earned its place on a real product. Open one to see how."
          action={
            <Button asChild variant="ghost">
              <Link href="/developer#stack">
                The full toolbelt
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
          }
        />
        <TechSheetProvider builtWith={worksByTech()}>
          <Reveal className="flex flex-col divide-y divide-rule border-y border-rule">
            {stackGroups.map((group, i) => (
              <div key={group.id} className="grid gap-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-sm text-vermilion italic numerals">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-medium">{group.label}</h3>
                    <p className="text-sm text-muted-foreground">{group.note}</p>
                  </div>
                </div>
                <ul className="flex flex-wrap content-start gap-2">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <TechChip id={item.id} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
        </TechSheetProvider>
      </section>

      <InkCta
        title="Let’s plan the *next move.*"
        body="Roles, contracts or a product that needs one engineer who can carry it from the first sketch to the production pager, and plan the route there."
        primary={{ href: "/contact", label: "Get in touch" }}
        secondary={{ href: "/resume", label: "Read the résumé" }}
      />
    </Container>
  );
}
