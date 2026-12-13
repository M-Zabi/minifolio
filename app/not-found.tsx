import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { Tile, TileHeader } from "@/components/home/tile";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MemeCard } from "@/components/site/meme-card";
import { MissingNumerals, SearchSiteButton } from "@/components/site/not-found-parts";
import { Container, SectionHeading } from "@/components/site/primitives";
import { navItems } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const SUGGESTED = ["/works", "/resume", "/developer", "/intermini"];

export default function NotFound() {
  const suggestions = SUGGESTED.map((href) => navItems.find((n) => n.href === href)).filter(
    (n): n is (typeof navItems)[number] => Boolean(n)
  );

  return (
    <>
      <Header />
      <main id="content" className="pt-28 md:pt-36">
        <Container>
          <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="flex flex-col gap-7">
              <Reveal immediate y={8} className="flex items-center gap-3">
                <span className="font-serif text-sm text-vermilion italic">Error 404</span>
                <span className="eyebrow">Missing proof</span>
                <span aria-hidden className="hairline max-w-24" />
              </Reveal>
              <SplitText
                text="This page is *missing* from the proofs."
                delay={0.1}
                className="max-w-[15ch] font-serif text-display font-normal"
              />
              <Reveal immediate delay={0.4} className="max-w-[50ch] text-lead text-muted-foreground">
                The link may be old, or mistyped. Search the site, or start from one of the pages below.
              </Reveal>
              <Reveal immediate delay={0.55} className="flex flex-wrap items-center gap-2">
                <Button asChild size="lg">
                  <Link href="/">
                    <ArrowLeftIcon data-icon="inline-start" />
                    Back home
                  </Link>
                </Button>
                <SearchSiteButton />
              </Reveal>
            </div>
            <div className="px-6 lg:px-10">
              <MissingNumerals />
            </div>
          </div>

          <section aria-labelledby="consolation" className="mt-24 grid gap-10 md:mt-32 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                id="consolation"
                title="A small consolation"
                description="The page is gone, but here is a developer meme. A different one every time you get lost."
              />
            </div>
            <MemeCard />
          </section>

          <section aria-labelledby="try" className="mt-24 flex flex-col gap-8 md:mt-32">
            <SectionHeading id="try" title="Try one of these" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {suggestions.map((s, i) => (
                <Tile key={s.href} order={i} className="p-0">
                  <Link href={s.href} className="group/s flex h-full min-h-40 flex-col justify-between gap-6 p-5">
                    <TileHeader
                      label={s.label}
                      aside={
                        <ArrowUpRightIcon className="size-4 text-muted-foreground transition-all duration-300 ease-out-expo group-hover/s:translate-x-0.5 group-hover/s:-translate-y-0.5 group-hover/s:text-vermilion" />
                      }
                    />
                    <span className="font-serif text-xl leading-snug transition-colors group-hover/s:text-vermilion">
                      {s.description}
                    </span>
                  </Link>
                </Tile>
              ))}
            </div>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
