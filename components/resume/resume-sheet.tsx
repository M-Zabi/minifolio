import Link from "next/link";
import type { ReactNode } from "react";
import { GlobeIcon, MailIcon, MapPinIcon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Fold } from "@/components/resume/fold";
import { highlight } from "@/components/resume/metrics";
import { brandIcons } from "@/components/site/primitives";
import { Tricolor } from "@/components/site/tricolor";
import { formatDate, formatDuration, formatRange, formatYearMonth } from "@/lib/format";
import type { Resume, ResumeEducation } from "@/lib/resume";
import { socialLinks } from "@/lib/site";
import { cn } from "@/lib/utils";

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** "2012 – 2014", or just "2018" when only the end is known. */
function educationDates(edu: ResumeEducation) {
  if (edu.start) return formatRange(edu.start, edu.end);
  return edu.end ? formatYearMonth(edu.end) : null;
}

function Section({ id, label, children, className }: { id: string; label: string; children: ReactNode; className?: string }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-label`}
      className={cn(
        "grid scroll-mt-32 gap-4 border-b border-rule py-9 last:border-b-0 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-8 print:grid-cols-[7.5rem_minmax(0,1fr)] print:gap-6 print:py-5",
        className
      )}
    >
      <h2 id={`${id}-label`} className="eyebrow pt-1 break-after-avoid text-foreground/70">
        {label}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-2">
      {items.map((item) => (
        <li key={item} className="relative pl-5 leading-relaxed text-pretty text-muted-foreground">
          <span aria-hidden className="absolute top-[0.8em] left-0 h-px w-2.5 bg-vermilion" />
          {highlight(item)}
        </li>
      ))}
    </ul>
  );
}

export function ResumeSheet({ resume, preview = false }: { resume: Resume; preview?: boolean }) {
  const Name = preview ? "p" : "h1";
  const { basics } = resume;
  const contact = [
    { icon: MailIcon, label: basics.email, href: `mailto:${basics.email}` },
    { icon: GlobeIcon, label: hostOf(basics.website), href: basics.website },
    { icon: MapPinIcon, label: basics.location },
  ];

  return (
    <Reveal immediate delay={0.15} y={24}>
      <article
        data-print-root
        className="crop-marks rounded-[3px] bg-card px-6 py-10 text-[0.9375rem] shadow-sheet ring-1 ring-foreground/[0.05] sm:px-12 sm:py-14 lg:px-16 lg:py-16 print:rounded-none print:px-0 print:py-0 print:text-[1rem] print:shadow-none print:ring-0"
      >
        {/* Masthead */}
        <header className="grid gap-8 border-b border-foreground/80 pb-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end print:pb-5">
          <div>
            <Name className="font-serif text-[clamp(2.5rem,1.8rem+2.6vw,3.75rem)] leading-[0.95] tracking-[-0.03em] text-balance print:text-[2.5rem]">
              {basics.name}
              <span className="text-vermilion" aria-hidden>.</span>
              <span className="sr-only">, résumé</span>
            </Name>
            <p className="mt-3 text-lead text-pretty print:mt-2 print:text-[1.125rem]">
              {basics.label}
              <span className="text-muted-foreground"> · {basics.focus}</span>
            </p>
          </div>
          <ul className="flex flex-col gap-1.5 text-sm sm:items-end sm:text-right">
            {contact.map(({ icon: Icon, label, href }) => (
              <li key={label} className="flex items-center gap-2 sm:flex-row-reverse">
                <Icon className="size-3.5 shrink-0 text-muted-foreground print:hidden" aria-hidden />
                {href ? (
                  <a href={href} className="link-ink">
                    {label}
                  </a>
                ) : (
                  <span className="flex items-center gap-2 sm:flex-row-reverse">
                    {label}
                    {Icon === MapPinIcon && <Tricolor className="h-[2.5px]" />}
                  </span>
                )}
              </li>
            ))}
            {socialLinks
              .filter((s) => s.key === "github" || s.key === "linkedin")
              .map(({ key, label, href, handle }) => {
                const Icon = brandIcons[key];
                return (
                  <li key={key} className="flex items-center gap-2 sm:flex-row-reverse">
                    <Icon className="size-3.5 shrink-0 text-muted-foreground print:hidden" stroke={1.75} aria-hidden />
                    <a href={href} className="link-ink" aria-label={`${label}: ${handle}`}>
                      {handle}
                    </a>
                  </li>
                );
              })}
          </ul>
        </header>

        <Section id="summary" label="Profile">
          <p className="max-w-[62ch] font-serif text-[1.25rem] leading-[1.55] tracking-[-0.005em] text-pretty print:text-[1.0625rem]">
            {basics.summary}
          </p>
        </Section>

        <Section id="experience" label="Experience">
          <ol className="-mt-3 -mb-4 flex flex-col divide-y divide-rule print:my-0">
            {resume.work.map((job, i) => (
              <li key={`${job.company}-${job.start}`}>
                <Reveal delay={i * 0.05}>
                  <Fold
                    title={
                      <>
                        <span className="block font-serif text-[1.3125rem] leading-tight tracking-tight print:text-[1.1875rem]">{job.role}</span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          <span className="font-medium text-foreground/80">{job.company}</span>
                          {job.focus && <> · {job.focus}</>}
                          <span className="numerals sm:hidden"> · {formatRange(job.start, job.end)}</span>
                        </span>
                      </>
                    }
                    aside={<span className="text-sm whitespace-nowrap text-muted-foreground numerals max-sm:hidden">{formatRange(job.start, job.end)}</span>}
                  >
                    <p className="text-xs text-muted-foreground">
                      {job.location} · {job.type} · <span className="numerals">{formatDuration(job.start, job.end)}</span>
                      {job.url && (
                        <>
                          {" · "}
                          <a href={job.url} className="link-ink">
                            {hostOf(job.url)}
                          </a>
                        </>
                      )}
                    </p>
                    <p className="mt-3 max-w-[64ch] leading-relaxed text-pretty">{job.summary}</p>
                    <Bullets items={job.highlights} />
                    <p className="mt-4 text-xs text-muted-foreground">
                      <span className="sr-only">Stack: </span>
                      {job.stack.join("  ·  ")}
                    </p>
                  </Fold>
                </Reveal>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="strengths" label="Strengths">
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 print:grid-cols-3 print:gap-y-4">
            {resume.strengths.map((s, i) => (
              <li key={s.title} className="break-inside-avoid">
                <Reveal delay={i * 0.04} className="flex flex-col gap-1">
                  <h3 className="font-medium">{s.title}</h3>
                  <p className="leading-relaxed text-pretty text-muted-foreground">{s.detail}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="projects" label="Selected work">
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 print:gap-y-3">
            {resume.projects.map((project, i) => (
              <li key={project.name} className="break-inside-avoid">
                <Reveal delay={i * 0.04} className="flex flex-col gap-1">
                  <h3 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="font-serif text-lg leading-tight">
                      {project.href ? (
                        <Link href={project.href} className="link-ink">
                          {project.name}
                        </Link>
                      ) : (
                        project.name
                      )}
                    </span>
                    <span className="text-[0.6875rem] font-medium tracking-[0.08em] text-muted-foreground uppercase">{project.tags}</span>
                  </h3>
                  <p className="leading-relaxed text-pretty text-muted-foreground">{project.summary}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="skills" label="Skills">
          <dl className="flex flex-col">
            {resume.skills.map((group) => (
              <div
                key={group.group}
                className="grid gap-1 border-b border-dashed border-rule py-3 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 print:grid-cols-[9rem_minmax(0,1fr)] print:py-1.5"
              >
                <dt className="text-sm font-medium">{group.group}</dt>
                <dd className="leading-relaxed">
                  {group.items.map((item, i) => (
                    <span key={item.name}>
                      <span className={item.core ? "font-medium text-foreground" : "text-muted-foreground"}>{item.name}</span>
                      {i < group.items.length - 1 && <span className="text-rule" aria-hidden>{"  /  "}</span>}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-muted-foreground print:hidden">
            <span className="font-medium text-foreground">Ink</span> marks daily drivers; the rest is solid working knowledge.
          </p>
        </Section>

        <Section id="education" label="Education">
          <ol className="-mt-3 -mb-4 flex flex-col divide-y divide-rule print:my-0">
            {resume.education.map((edu) => {
              const dates = educationDates(edu);
              return (
                <li key={edu.institution}>
                  <Fold
                    title={
                      <>
                        <span className="block font-serif text-lg leading-tight">
                          {edu.area}
                          <span className="text-muted-foreground italic"> · {edu.studyType}</span>
                        </span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          {edu.institution}
                          {dates && <span className="numerals sm:hidden"> · {dates}</span>}
                        </span>
                      </>
                    }
                    aside={dates && <span className="text-sm whitespace-nowrap text-muted-foreground numerals max-sm:hidden">{dates}</span>}
                  >
                    <p className="max-w-[64ch] leading-relaxed text-muted-foreground">{edu.summary}</p>
                    {edu.highlights && edu.highlights.length > 0 && (
                      <ul className="mt-2.5 flex flex-col gap-1.5">
                        {edu.highlights.map((h) => (
                          <li key={h} className="relative pl-5 leading-relaxed text-pretty text-muted-foreground">
                            <span aria-hidden className="absolute top-[0.7em] left-0 h-px w-2.5 bg-vermilion" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Fold>
                </li>
              );
            })}
          </ol>
        </Section>

        <Section id="more" label="Also">
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 print:grid-cols-4 print:gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">Recognition</h3>
              <ul className="flex flex-col gap-1.5 text-muted-foreground">
                {resume.awards.map((a) => (
                  <li key={a.title}>
                    {a.title}
                    <span className="block text-xs numerals">
                      {a.awarder} · {formatYearMonth(a.date)}
                    </span>
                  </li>
                ))}
                {resume.certificates.map((c) => (
                  <li key={c.name}>
                    {c.name}
                    <span className="block text-xs numerals">
                      {c.issuer} · {formatYearMonth(c.date)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">Languages</h3>
              <p className="leading-relaxed text-muted-foreground">
                {resume.languages.map((l, i) => (
                  <span key={l.language}>
                    {i > 0 && <span aria-hidden> · </span>}
                    {l.language}
                    {l.fluency && <span className="text-xs"> ({l.fluency.toLowerCase()})</span>}
                  </span>
                ))}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">Beyond the code</h3>
              <ul className="flex flex-col gap-1.5 text-muted-foreground">
                {resume.activities.map((a) => (
                  <li key={a.name}>
                    {a.name}
                    <span className="block text-xs">{a.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium">Interests</h3>
              <p className="leading-relaxed text-muted-foreground">{resume.interests.join("; ")}.</p>
            </div>
          </div>
        </Section>

        {/* The last section closes on the footer's rule, so it draws none of its own. */}
        <Section id="availability" label="Availability" className="border-b-0">
          <p className="flex items-baseline gap-2.5 font-medium text-pretty">
            <span aria-hidden className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-vermilion" />
            {resume.availability}
          </p>
        </Section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/80 pt-4 text-xs text-muted-foreground">
          <span>
            {hostOf(basics.website)}/resume · Updated <span className="numerals">{formatDate(resume.meta.lastUpdated)}</span>
          </span>
          <span>References available on request</span>
        </footer>
      </article>
    </Reveal>
  );
}
