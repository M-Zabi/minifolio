import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { CopyLinkButton, CurtainImage, ReadingProgress } from "@/components/site/article-tools";
import { Container, SectionHeading } from "@/components/site/primitives";
import { headingsOf, Prose } from "@/components/site/prose";
import { ChapterContents } from "@/components/writing/chapter-contents";
import { EssayBody } from "@/components/writing/essay-outline";
import { Letter, Monogram } from "@/components/writing/letter";
import { SeriesTiles } from "@/components/writing/series-tiles";
import { getAllBlogPosts, getBlogPost, getBlogSlugs, getSeries } from "@/lib/blog";
import { formatDate, toRoman } from "@/lib/format";
import { blogPostJsonLd, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Writing" };
  const images = post.cover
    ? [{ url: post.cover, alt: post.coverAlt ?? post.title, width: 1344, height: 756 }]
    : undefined;
  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: site.name, url: site.url }],
    keywords: [post.title, ...(post.series ? [post.series] : []), "Software Engineering", "AI Engineering", site.name],
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      siteName: `${site.name} · Writing`,
      title: `${post.title} · ${site.name}`,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      authors: [site.name],
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} · ${site.name}`,
      description: post.excerpt,
      ...(post.cover ? { images: [post.cover] } : {}),
    },
  };
}

/** Set the title's last word in the italic, proof-marked emphasis. */
function emphasiseLastWord(title: string) {
  const match = title.match(/^(.*?)(\S+?)([.!?…]*)$/);
  if (!match) return title;
  const [, head, last, punct] = match;
  return `${head}*${last}*${punct}`;
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function EssayPage({ params }: Params) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const posts = getAllBlogPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  const number = posts.length - i;
  const newer = i > 0 ? posts[i - 1] : undefined;
  const older = i >= 0 && i < posts.length - 1 ? posts[i + 1] : undefined;
  const series = post.series ? getSeries(post.series) : [];
  const sections = headingsOf(post.content);

  const meta = [
    { label: "Published", value: formatDate(post.date) },
    { label: "Reading", value: `${post.readingMinutes} min` },
    post.series ? { label: "Series", value: `${post.series} · Part ${toRoman(post.part ?? 1)} of ${toRoman(series.length)}` } : null,
    { label: "By", value: site.name },
  ].filter((m): m is { label: string; value: string } => m !== null);

  return (
    <>
      <ReadingProgress />
      <ChapterContents
        number={number}
        sections={sections}
        chapters={posts
          .map((p, idx) => ({ slug: p.slug, title: p.title, number: posts.length - idx }))
          .filter((c) => c.slug !== post.slug)}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogPostJsonLd(post)) }}
      />
      <Container>
        <Reveal immediate y={6} className="flex items-center justify-between gap-4">
          <Button asChild variant="ghost" className="-ml-2.5 text-muted-foreground">
            <Link href="/blog">
              <ArrowLeftIcon data-icon="inline-start" />
              Writing
            </Link>
          </Button>
          <span className="text-xs text-muted-foreground numerals">
            Essay {pad(number)} of {pad(posts.length)}
          </span>
        </Reveal>

        <header className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
          <div className="flex flex-col gap-6">
            <Reveal immediate y={8} className="flex items-center gap-3">
              <span className="eyebrow">{post.series ? `${post.series} · Part ${toRoman(post.part ?? 1)}` : "Essay"}</span>
              <span aria-hidden className="hairline max-w-24" />
            </Reveal>
            <SplitText
              text={emphasiseLastWord(post.title)}
              delay={0.1}
              className="max-w-[18ch] font-serif text-display font-normal text-balance"
            />
            {post.excerpt && (
              <Reveal immediate delay={0.4} className="max-w-[54ch] text-lead text-muted-foreground">
                {post.excerpt}
              </Reveal>
            )}
          </div>
          <Reveal immediate delay={0.5}>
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

        {post.cover && (
          <div className="mt-12 md:mt-16">
            <CurtainImage
              src={post.cover}
              alt={post.coverAlt ?? post.title}
              preload
              plate={post.plate}
            />
          </div>
        )}

        <div className="mt-14 md:mt-20">
          <EssayBody
            sections={sections}
            aside={
              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <p className="eyebrow">Share</p>
                  <CopyLinkButton label="Copy link" />
                </div>
                {post.relic && (
                  <figure className="overflow-hidden rounded-xl bg-ink-surface shadow-paper ring-1 ring-foreground/[0.08] dark:ring-white/[0.08]">
                    <div className="relative aspect-[4/4.3] w-full bg-[#050506]">
                      <Image
                        src={post.relic}
                        alt={post.relicAlt ?? post.title}
                        fill
                        quality={85}
                        sizes="15rem"
                        className="object-cover"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_95%_at_50%_45%,transparent_52%,oklch(0.05_0_0/0.65)_100%)]"
                      />
                    </div>
                    {post.relicCaption && (
                      <figcaption className="border-t border-white/10 px-3.5 py-2.5 font-serif text-xs leading-relaxed italic text-[oklch(0.92_0_0/0.75)]">
                        {post.relicCaption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </div>
            }
          >
            <Prose content={post.content} dropCap className="prose-essay" />

            {/* Signed */}
            <Reveal className="mt-16 flex items-center gap-5 border-t border-rule pt-8">
              <Monogram />
              <div className="flex flex-col gap-1">
                <p className="font-serif text-2xl italic">{site.name}</p>
                <p className="text-sm text-muted-foreground">
                  Written in {site.location.city} · <span className="numerals">{formatDate(post.date)}</span>
                </p>
              </div>
            </Reveal>
          </EssayBody>
        </div>

        {series.length > 1 && (
          <section aria-labelledby="series" className="mt-24 flex flex-col gap-10 md:mt-32">
            <SectionHeading id="series" index={1} title={`The series: ${post.series}`} description="Read in order, or wherever you like." />
            <SeriesTiles posts={series} current={post.slug} />
          </section>
        )}

        <section aria-labelledby="reply" className="mt-24 flex flex-col gap-10 md:mt-32">
          <SectionHeading id="reply" index={series.length > 1 ? 2 : 1} title="Write back" description="Replies to this essay land in my inbox." />
          <Letter subject={`Re: ${post.title}`} />
        </section>

        {(newer || older) && (
          <nav aria-label="More essays" className="mt-24 grid gap-8 border-t border-rule pt-8 sm:grid-cols-2">
            {older && (
              <Link href={`/blog/${older.slug}`} className="group/nav flex flex-col gap-1">
                <span className="eyebrow">Older essay</span>
                <span className="font-serif text-title text-balance transition-colors group-hover/nav:text-vermilion">{older.title}</span>
              </Link>
            )}
            {newer && (
              <Link href={`/blog/${newer.slug}`} className="group/nav flex flex-col gap-1 sm:col-start-2 sm:items-end sm:text-right">
                <span className="eyebrow">Newer essay</span>
                <span className="font-serif text-title text-balance transition-colors group-hover/nav:text-vermilion">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}
      </Container>
    </>
  );
}
