"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { BracesIcon, DownloadIcon, LinkIcon, MailIcon, PrinterIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ProofTick } from "@/components/motion/proof-mark";
import { useCopy, useScrollSpy } from "@/hooks/use-client";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export type ResumeSectionLink = { id: string; label: string };

export function ResumeToolbar({ updated }: { updated: string }) {
  const { copied, copy } = useCopy();

  // /resume?print=1 (from the home tile) opens the print dialog once the sheet has settled.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("print") !== "1") return;
    const id = window.setTimeout(() => {
      window.history.replaceState(null, "", window.location.pathname);
      window.print();
    }, 900);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="flex flex-col gap-4 border-b border-rule pb-5 sm:flex-row sm:items-end sm:justify-between print:hidden">
      <div className="flex flex-col gap-1">
        <p className="font-serif text-title">Résumé</p>
        <p className="text-sm text-muted-foreground">
          Last updated <time className="numerals">{updated}</time> · Three pages, as a PDF or printed from here
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button asChild size="lg">
          <a href={site.resumePdf} download>
            <DownloadIcon data-icon="inline-start" />
            Download PDF
          </a>
        </Button>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon-lg" onClick={() => window.print()} aria-label="Print this page" className="max-sm:hidden">
              <PrinterIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Print this page</TooltipContent>
        </Tooltip>
        <Button
          variant="outline"
          size="lg"
          onClick={() => void copy(`${window.location.origin}${window.location.pathname}`)}
          aria-live="polite"
          className="max-sm:aspect-square max-sm:px-0"
        >
          {copied ? <ProofTick className="size-4" /> : <LinkIcon data-icon="inline-start" />}
          <span className="max-sm:sr-only">{copied ? "Link copied" : "Copy link"}</span>
        </Button>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-lg" asChild>
              <a href="/resume.json" aria-label="Machine-readable résumé (JSON Resume)">
                <BracesIcon />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>JSON Resume format</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-lg" asChild>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent("Regarding your résumé")}`} aria-label="Email about this résumé">
                <MailIcon />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Email {site.name}</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

export function ResumeRail({
  sections,
  glance,
}: {
  sections: ResumeSectionLink[];
  glance: { label: string; value: string }[];
}) {
  const active = useScrollSpy(sections.map((s) => s.id));

  return (
    <aside className="hidden lg:block print:hidden">
      <div className="sticky top-28 flex flex-col gap-10">
        <nav aria-label="Résumé sections" className="flex flex-col gap-3">
          <p className="eyebrow">Contents</p>
          <ol className="flex flex-col">
            {sections.map((section, i) => {
              const isActive = active === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "group/toc relative flex items-baseline gap-3 py-1.5 text-sm transition-colors duration-200",
                      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className={cn("w-5 font-serif text-xs italic numerals", isActive && "text-vermilion")}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {section.label}
                    {isActive && (
                      <motion.span
                        layoutId="resume-toc"
                        className="absolute top-1/2 -left-3 size-1.5 -translate-y-1/2 rounded-full bg-vermilion"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-col gap-3 xl:hidden">
          <p className="eyebrow">At a glance</p>
          <dl className="flex flex-col gap-3 text-sm">
            {glance.map((item) => (
              <div key={item.label} className="flex flex-col gap-0.5 border-t border-rule pt-3">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>
  );
}

/** Right-hand column on extra-wide screens: quick facts and direct contact. */
export function ResumeAside({ glance }: { glance: { label: string; value: string }[] }) {
  return (
    <aside className="hidden xl:block print:hidden">
      <div className="sticky top-28 flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <p className="eyebrow">At a glance</p>
          <dl className="flex flex-col gap-3 text-sm">
            {glance.map((item) => (
              <div key={item.label} className="flex flex-col gap-0.5 border-t border-rule pt-3">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl bg-paper-shade p-4 text-sm ring-1 ring-foreground/[0.05]">
          <p className="flex items-center gap-2 font-medium">
            <span className="size-1.5 rounded-full bg-vermilion" aria-hidden />
            {site.availability.label}
          </p>
          <a href={`mailto:${site.email}`} className="link-ink break-all text-muted-foreground">
            {site.email}
          </a>
          <a href={site.resumePdf} download className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <DownloadIcon className="size-3.5" aria-hidden />
            Download the PDF
          </a>
          <a href="/resume.json" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <BracesIcon className="size-3.5" aria-hidden />
            Also as JSON Resume
          </a>
        </div>
      </div>
    </aside>
  );
}
