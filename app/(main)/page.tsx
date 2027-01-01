import type { Metadata } from "next";
import { CareerTile, ResumeTile } from "@/components/home/career-tiles";
import { FieldNotes } from "@/components/home/field-notes";
import { GlobeTile } from "@/components/home/globe-tile";
import { HomeSheets } from "@/components/home/home-sheets";
import { IntroTile } from "@/components/home/intro-tile";
import { MusicTile } from "@/components/home/music-tile";
import { ProfileTile } from "@/components/home/profile-tile";
import { ResumeSheet } from "@/components/resume/resume-sheet";
import { ContactTile, StackTile, ThemeTile, WritingTile } from "@/components/home/small-tiles";
import { TimeTile } from "@/components/home/time-tile";
import { WorkTile } from "@/components/home/work-tile";
import { Container } from "@/components/site/primitives";
import { getAllBlogPosts } from "@/lib/blog";
import { disciplines } from "@/lib/disciplines";
import { formatDate, formatYearMonth } from "@/lib/format";
import { CAREER_START, resume, yearsOfExperience } from "@/lib/resume";
import { homeGraphJsonLd, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { stackItems } from "@/lib/stack";
import { getWorks, toCard } from "@/lib/works";

/** The works on the landing card, in order. */
const SELECTED = ["parseus", "smartledger-ai", "opnex", "kubeguardian", "andelf", "zigurat", "minutecrm", "jamkhandi", "rasa", "arcline", "ooru", "personfinan"];

export const metadata: Metadata = {
  title: { absolute: `${site.name} (${site.fullName}) · Full-Stack Engineer & Frontend Lead, ${site.location.city}` },
  alternates: {
    canonical: "/",
    types: { "application/json": "/resume.json" },
  },
};

export default function HomePage() {
  const works = getWorks();
  const cards = works.map(toCard);
  const selected = SELECTED.flatMap((slug) => cards.find((w) => w.slug === slug) ?? []);
  const posts = getAllBlogPosts();
  const latest = posts[0];
  const currentRole = resume.work.find((w) => !w.end);
  const years = yearsOfExperience();
  const thisYear = new Date().getFullYear();
  const shipLog = Array.from({ length: thisYear - Number(CAREER_START.slice(0, 4)) + 1 }, (_, i) => {
    const year = Number(CAREER_START.slice(0, 4)) + i;
    const count = works.filter((w) => w.start <= year && year <= (w.ongoing ? thisYear : (w.end ?? w.start))).length;
    return { year, count };
  });
  const firstEducation = resume.education[0];

  const career = resume.work.map((w) => ({
    role: w.role,
    company: w.company,
    range: `${formatYearMonth(w.start)} – ${w.end ? formatYearMonth(w.end) : "Present"}`,
    current: !w.end,
  }));

  const sheets = {
    works: cards,
    posts: posts.map(({ slug, title, date, excerpt, readingMinutes, series, part }) => ({ slug, title, date, excerpt, readingMinutes, series, part })),
    name: resume.basics.name,
    updated: formatDate(resume.meta.lastUpdated),
    pages: 2,
    resume: <ResumeSheet resume={resume} preview />,
  };

  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeGraphJsonLd()) }}
      />
      <HomeSheets data={sheets}>
        <div className="bento">
          <IntroTile years={years} company={currentRole?.company} />
          <ProfileTile level={years} careerStart={CAREER_START} layers={disciplines.length} tools={stackItems.length} log={shipLog} />
          <TimeTile />
          <GlobeTile />
          <WorkTile works={selected} />
          <CareerTile
            entries={career}
            years={years}
            education={firstEducation ? `${firstEducation.area}, ${firstEducation.institution}` : undefined}
          />
          <MusicTile />
          <ResumeTile
            name={resume.basics.name}
            updated={formatDate(resume.meta.lastUpdated)}
            pages={2}
          />
          <StackTile />
          <WritingTile
            post={
              latest
                ? {
                    slug: latest.slug,
                    title: latest.title,
                    date: latest.date,
                    excerpt: latest.excerpt,
                    readingMinutes: latest.readingMinutes,
                  }
                : null
            }
            total={posts.length}
          />
          <ContactTile />
          <ThemeTile />
        </div>
      </HomeSheets>
      <FieldNotes />
    </Container>
  );
}
