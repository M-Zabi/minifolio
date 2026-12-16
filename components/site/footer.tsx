import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { SplitText } from "@/components/motion/split-text";
import { CookieChoiceButton } from "@/components/consent/consent";
import { CreditsButton, CreditsHost } from "@/components/site/credits";
import { BackToTop, CopyEmailButton, LocalTime } from "@/components/site/islands";
import { brandIcons, Container, StatusDot, Wordmark } from "@/components/site/primitives";
import { Tricolor } from "@/components/site/tricolor";
import { navItems } from "@/lib/nav";
import { site, socialLinks } from "@/lib/site";

const indexLinks = navItems.filter((n) => n.href !== "/");

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-32 border-t border-rule print:hidden">
      <Container className="pt-16 pb-10 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div className="flex flex-col gap-8">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <StatusDot active={site.availability.open} />
              {site.availability.label}. {site.availability.note}.
            </p>
            <SplitText
              as="h2"
              immediate={false}
              text="Let’s make something *careful.*"
              className="font-serif text-headline font-normal"
            />
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${site.email}`}
                className="group inline-flex items-center gap-2 font-serif text-xl tracking-tight md:text-2xl"
              >
                <span className="link-ink">{site.email}</span>
                <ArrowUpRightIcon className="size-5 text-muted-foreground transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-vermilion" />
              </a>
              <CopyEmailButton />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:grid-cols-2">
            <nav aria-label="Footer" className="flex flex-col gap-3">
              <p className="eyebrow">Index</p>
              <ul className="flex flex-col gap-2">
                {indexLinks.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="text-muted-foreground transition-colors hover:text-foreground">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-col gap-3">
              <p className="eyebrow">Elsewhere</p>
              <ul className="flex flex-col gap-2">
                {socialLinks.map(({ key, label, href }) => {
                  const Icon = brandIcons[key];
                  return (
                    <li key={key}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Icon className="size-4" stroke={1.6} aria-hidden />
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="col-span-2 flex flex-col gap-3 sm:col-span-1 lg:col-span-2">
              <p className="eyebrow">Colophon</p>
              <p className="max-w-[38ch] text-muted-foreground">
                Set in <span className="font-serif text-foreground italic">Petrona</span> and Reddit Sans.
                Built with Next.js, React, Motion and shadcn/ui. It is{" "}
                <LocalTime className="text-foreground" /> in {site.location.city}.
              </p>
              <p className="flex flex-wrap gap-x-5 gap-y-2">
                <CreditsButton />
                <CookieChoiceButton />
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-4 border-t border-rule pt-6 sm:flex-row sm:items-center">
          <p className="flex items-center gap-3 text-xs text-muted-foreground">
            <Wordmark className="text-base" />
            <span>
              © {year}. Made with care in {site.location.city}, {site.location.country}.
            </span>
            <Tricolor className="h-[3px]" />
          </p>
          <BackToTop />
        </div>
      </Container>
      <CreditsHost />
    </footer>
  );
}
