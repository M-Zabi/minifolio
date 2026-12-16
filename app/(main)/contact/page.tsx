import type { Metadata } from "next";
import Image from "next/image";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { EmailTile, NextSteps, SocialTiles } from "@/components/contact/channels";
import { ContactFormLoader } from "@/components/contact/contact-form-loader";
import { Reveal } from "@/components/motion/reveal";
import { Tile } from "@/components/home/tile";
import { FactGrid } from "@/components/site/fact-grid";
import { LocalTime } from "@/components/site/islands";
import { PageHeader } from "@/components/site/page-header";
import { Container, SectionHeading } from "@/components/site/primitives";
import { getArtifact } from "@/lib/artifacts";
import { contact } from "@/lib/contact";
import { buildPageMetadata, contactFaqJsonLd, recruiterKeywords, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Hire & Contact · Senior Full-Stack Engineer",
  description: `Hire ${site.name} for senior or staff full-stack, mobile, AWS cloud and AI engineering roles or contracts. Based in ${site.location.city} (IST) with Europe & US-East overlap; replies within 48 hours.`,
  path: "/contact",
  keywords: recruiterKeywords(["Hire Software Engineer", "Remote Full-Stack Engineer", "Engineering Contract", "Contact"]),
});

export default function ContactPage() {
  const messenger = getArtifact("relic-messengers-desk");
  return (
    <Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactFaqJsonLd()) }}
      />
      <PageHeader
        index={1}
        eyebrow="Contact"
        title="Let’s *talk.*"
        lead="Roles, contracts, collaborations, or a reply to something I wrote. Write it like a letter; I read every one myself."
        aside={
          <FactGrid
            facts={[
              { label: "Replies", value: "48h", caption: "Two working days, often sooner" },
              {
                label: "Zone",
                value: "IST",
                caption: (
                  <>
                    It’s <LocalTime className="text-foreground" /> in {site.location.city}
                  </>
                ),
              },
              { label: "Open to", value: "Roles", caption: site.availability.label },
              { label: "Booking", value: "Q1 ’27", caption: site.availability.note, ink: true },
            ]}
          />
        }
      />

      <div className="mt-16 grid gap-4 md:mt-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)] lg:items-start lg:gap-5">
        <div className="flex flex-col gap-4 lg:gap-5">
          <EmailTile />
          <SocialTiles />
          <NextSteps />
        </div>
        <div className="lg:sticky lg:top-24">
          <ContactFormLoader />
        </div>
      </div>

      <section aria-labelledby="before" className="mt-24 grid gap-10 md:mt-32 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)] lg:gap-16">
        <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="before" index={2} title="Before you write" />
          <Reveal className="max-w-[40ch] text-muted-foreground">
            The questions people usually ask first. If yours isn’t here, it belongs in the letter.
          </Reveal>
          <Reveal delay={0.15} className="hidden lg:block">
            <figure className="overflow-hidden rounded-2xl bg-ink-surface shadow-paper ring-1 ring-foreground/[0.08] dark:ring-white/[0.08]">
              <div className="relative aspect-[4/4.6] w-full bg-[#060607]">
                <Image
                  src={messenger.src}
                  alt={messenger.alt}
                  fill
                  quality={85}
                  sizes="26rem"
                  className="object-cover"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_95%_at_50%_45%,transparent_55%,oklch(0.06_0_0/0.6)_100%)]"
                />
              </div>
              <figcaption className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 text-ink-surface-foreground">
                <span className="text-[0.625rem] font-medium tracking-[0.16em] text-vermilion uppercase">
                  {messenger.plate} · {messenger.title}
                </span>
                <span className="font-serif text-xs italic text-[oklch(0.92_0_0/0.72)]">
                  {messenger.note}
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
        <Tile className="p-2 sm:p-3">
          <Accordion type="single" collapsible defaultValue="q-0" className="divide-y divide-rule">
            {contact.faq.map((item, i) => (
              <AccordionItem key={item.q} value={`q-${i}`} className="border-0 px-3 sm:px-5">
                <AccordionTrigger className="gap-4 py-5 font-serif text-[1.25rem] leading-snug font-normal hover:no-underline">
                  <span className="flex items-baseline gap-4">
                    <span className="font-serif text-sm text-vermilion italic numerals">{String(i + 1).padStart(2, "0")}</span>
                    {item.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-5 pl-9 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Tile>
      </section>
    </Container>
  );
}
