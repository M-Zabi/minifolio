"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon, DownloadIcon, MailIcon } from "lucide-react";
import { openContactSheet } from "@/components/contact/contact-sheet";
import { FullPageLink, homeScroller, type SheetData, type SheetNav, type View } from "@/components/home/home-sheets";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { highlight } from "@/components/resume/metrics";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { TechBody } from "@/components/stack/tech-sheet";
import { Button } from "@/components/ui/button";
import { ShowMore, useArrivals, useMore } from "@/components/works/ledger";
import { ProjectBody } from "@/components/works/project-sheet";
import { WorkVisual } from "@/components/works/work-cover";
import { WorkName } from "@/components/works/work-logo";
import { formatDate, formatDuration, formatRange, pad, toRoman } from "@/lib/format";
import { CAREER_START, resume, yearsOfExperience } from "@/lib/resume";
import { site } from "@/lib/site";
import { stackGroups, stackItems } from "@/lib/stack";
import { techEntry } from "@/lib/tech";

const EssayReader = dynamic(() => import("@/components/home/essay-reader"), { ssr: false });

const ROW =
  "group/row flex w-full items-center gap-4 py-4 text-left outline-none transition-colors duration-300 focus-visible:bg-muted active:bg-muted/60";
const CHEVRON = "size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo group-hover/row:translate-x-0.5 group-hover/row:text-vermilion";

/** Which view, if any, shows what a link inside the sheet points to. */
function viewFor(href: string, { works, posts }: SheetData): View | null {
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  const [, section, slug] = url.pathname.split("/");
  if (section === "works") return !slug ? { kind: "works" } : works.some((w) => w.slug === slug) ? { kind: "project", slug } : null;
  if (section === "blog") return !slug ? { kind: "writing" } : posts.some((p) => p.slug === slug) ? { kind: "essay", slug } : null;
  return null;
}

/* ---------------------------------------------------------------------------
 * Views
 * ------------------------------------------------------------------------- */

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.045 } } };

function Works({ data, nav }: { data: SheetData; nav: SheetNav }) {
  const { shown, more } = useMore("panel");
  const rows = useRef<HTMLOListElement>(null);
  useArrivals(rows, String(shown));
  return (
    <div className="-my-4">
      <ol ref={rows}>
        {data.works.slice(0, shown).map((work) => (
          <li key={work.slug} className="ledger-row first:before:hidden">
            <button type="button" className={ROW} onClick={() => nav.open({ kind: "project", slug: work.slug })}>
              <span className="ledger-line block shrink-0">
                <WorkVisual work={work} still mark={false} sizes="9rem" className="aspect-[16/10] w-24 rounded-lg sm:w-36" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="ledger-line text-xs text-muted-foreground numerals">
                  {work.category} · {work.year}
                </span>
                <span className="-my-[0.14em] overflow-y-clip py-[0.14em] font-serif text-xl leading-tight sm:text-2xl">
                  <span className="ledger-title block">
                    <WorkName work={work} />
                  </span>
                </span>
                <span className="ledger-line line-clamp-2 text-sm text-muted-foreground [--n:1] max-sm:text-[0.8125rem] max-sm:leading-snug">{work.description}</span>
              </span>
              <ChevronRightIcon className={CHEVRON} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <div className="border-t border-rule">
        <ShowMore list={rows} next={data.works.slice(shown)} onMore={more} compact />
      </div>
    </div>
  );
}

function Career() {
  return (
    <div className="flex flex-col gap-10">
      <ol className="relative flex flex-col gap-10 pl-7">
        <span aria-hidden className="absolute top-2 bottom-0 left-[5px] w-px bg-rule" />
        <motion.span
          aria-hidden
          className="absolute top-2 bottom-0 left-[5px] w-px origin-top bg-vermilion"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.35 }}
        />
        {resume.work.map((job) => (
          <li key={`${job.company}-${job.start}`}>
            <SheetItem className="relative flex flex-col gap-3">
              <span aria-hidden className="absolute top-1.5 -left-7 grid size-[11px] place-items-center rounded-full border border-rule bg-card">
                <span className={job.end ? "size-[5px] rounded-full bg-muted-foreground/60" : "size-[7px] rounded-full bg-vermilion"} />
              </span>
              <p className="text-sm text-muted-foreground numerals">
                <span className="text-foreground">{formatRange(job.start, job.end)}</span> · {formatDuration(job.start, job.end)}
              </p>
              <h3 className="font-serif text-[1.5rem] leading-tight tracking-tight">
                {job.role} <span className="text-muted-foreground italic">at</span> {job.company}
              </h3>
              <p className="max-w-[58ch] text-pretty">{job.summary}</p>
              <ul className="flex flex-col gap-2.5">
                {job.highlights.map((item) => (
                  <li key={item} className="relative max-w-[60ch] pl-5 leading-relaxed text-pretty text-muted-foreground">
                    <span aria-hidden className="absolute top-[0.8em] left-0 h-px w-2.5 bg-vermilion" />
                    {highlight(item)}
                  </li>
                ))}
              </ul>
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="sr-only">Stack: </span>
                {job.stack.join(" · ")}
              </p>
            </SheetItem>
          </li>
        ))}
      </ol>
      <SheetItem className="flex flex-col gap-4 border-t border-rule pt-6">
        <p className="eyebrow">Before that</p>
        {resume.education.map((edu) => (
          <div key={edu.institution} className="flex flex-col gap-0.5">
            <h3 className="font-serif text-lg leading-snug">{edu.area}</h3>
            <p className="text-sm text-muted-foreground">
              {edu.institution} · {edu.studyType}
            </p>
          </div>
        ))}
      </SheetItem>
    </div>
  );
}

function Stack({ nav }: { nav: SheetNav }) {
  return (
    <div className="flex flex-col gap-8">
      {stackGroups.map((group) => (
        <SheetItem key={group.id} className="flex flex-col gap-3 border-b border-rule pb-8 last:border-b-0 last:pb-0">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-serif text-xl leading-tight">{group.label}</h3>
            <span className="font-serif text-sm text-muted-foreground italic numerals">{group.items.length}</span>
          </div>
          <p className="max-w-[52ch] text-sm text-muted-foreground">{group.note}</p>
          <ul className="flex flex-wrap gap-2 pt-1">
            {group.items.map(({ id, label, Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => nav.open({ kind: "tech", id })}
                  className="group/chip inline-flex h-11 items-center gap-2 rounded-full bg-paper-shade pr-4 pl-3 text-sm ring-1 ring-foreground/[0.06] transition-[background-color,box-shadow] duration-300 outline-none hover:bg-muted hover:ring-foreground/[0.12] focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:text-[0.8125rem]"
                >
                  <Icon className="size-[1.05rem] text-muted-foreground transition-colors duration-300 group-hover/chip:text-vermilion" stroke={1.5} aria-hidden />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </SheetItem>
      ))}
    </div>
  );
}

function Writing({ data, nav }: { data: SheetData; nav: SheetNav }) {
  return (
    <motion.ol variants={list} className="-my-4 divide-y divide-rule">
      {data.posts.map((post) => (
        <li key={post.slug}>
          <SheetItem>
            <button type="button" className={ROW} onClick={() => nav.open({ kind: "essay", slug: post.slug })}>
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-xs text-muted-foreground numerals">
                  {formatDate(post.date)} · {post.readingMinutes} min
                  {post.series && ` · ${post.series}, part ${toRoman(post.part ?? 1)}`}
                </span>
                <span className="font-serif text-[1.375rem] leading-tight text-balance sm:text-2xl">{post.title}</span>
                <span className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</span>
              </span>
              <ChevronRightIcon className={CHEVRON} aria-hidden />
            </button>
          </SheetItem>
        </li>
      ))}
    </motion.ol>
  );
}

/* ---------------------------------------------------------------------------
 * Frame
 * ------------------------------------------------------------------------- */

type Frame = {
  /** Short name, used by the Back button of whatever opens on top. */
  name: string;
  eyebrow: ReactNode;
  title: ReactNode;
  description?: string;
  body: ReactNode;
  actions?: ReactNode;
  page: { href: string; label: string };
};

/** Previous and next, for views that have siblings. */
function Pager({ what, onMove }: { what: string; onMove: (dir: 1 | -1) => void }) {
  return (
    <div className="flex gap-1.5">
      <Button variant="outline" size="icon" onClick={() => onMove(-1)} aria-label={`Previous ${what}`}>
        <ArrowLeftIcon />
      </Button>
      <Button variant="outline" size="icon" onClick={() => onMove(1)} aria-label={`Next ${what}`}>
        <ArrowRightIcon />
      </Button>
    </div>
  );
}

function frameOf(view: View, data: SheetData, nav: SheetNav): Frame | null {
  switch (view.kind) {
    case "resume":
      return {
        name: "Résumé",
        eyebrow: `Résumé · updated ${data.updated}`,
        title: (
          <>
            {data.name}
            <span className="text-vermilion">.</span> <span className="text-muted-foreground italic">on paper</span>
          </>
        ),
        description: `${data.pages} pages, typeset for A4 and US Letter.`,
        // On phones the paper fills the sheet; a page inside a page leaves no room to read.
        body: <SheetItem className="max-sm:-mx-5 max-sm:-my-6 max-sm:overflow-x-clip min-[400px]:max-sm:-mx-6 sm:rounded-xl sm:bg-paper-shade sm:p-6">{data.resume}</SheetItem>,
        actions: (
          <Button asChild variant="outline">
            <a href={site.resumePdf} download>
              <DownloadIcon data-icon="inline-start" />
              PDF
            </a>
          </Button>
        ),
        page: { href: "/resume", label: "Open full page" },
      };
    case "works":
      return {
        name: "Selected work",
        eyebrow: "Selected work",
        title: (
          <>
            Built, <span className="italic">end to end</span>
          </>
        ),
        description: "Open one for the short version.",
        body: <Works data={data} nav={nav} />,
        page: { href: "/works", label: "Open full index" },
      };
    case "project": {
      const index = data.works.findIndex((work) => work.slug === view.slug);
      const work = data.works[index];
      if (!work) return null;
      const move = (dir: 1 | -1) => nav.swap({ kind: "project", slug: data.works[(index + dir + data.works.length) % data.works.length].slug }, dir);
      return {
        name: work.title,
        eyebrow: "Selected work",
        title: <WorkName work={work} />,
        body: <ProjectBody work={work} onTech={(id) => nav.open({ kind: "tech", id })} onLeave={nav.leave} />,
        actions: (
          <>
            <Pager what="project" onMove={move} />
            <Button variant="ghost" onClick={() => nav.close(openContactSheet)} aria-label="Ask about this project" className="max-sm:px-3">
              <MailIcon data-icon="inline-start" />
              <span className="max-sm:hidden">Ask about it</span>
            </Button>
          </>
        ),
        page: { href: `/works/${work.slug}`, label: "Full story" },
      };
    }
    case "career":
      return {
        name: "Career",
        eyebrow: `Career · since ${CAREER_START}`,
        title: (
          <>
            {yearsOfExperience()}+ years, <span className="italic">in order</span>
          </>
        ),
        body: <Career />,
        actions: (
          <Button variant="ghost" onClick={() => nav.open({ kind: "resume" })}>
            Résumé
          </Button>
        ),
        page: { href: "/developer", label: "Open full page" },
      };
    case "stack":
      return {
        name: "The toolbelt",
        eyebrow: "Stack",
        title: (
          <>
            The <span className="italic">toolbelt</span>
          </>
        ),
        description: `${stackItems.length} tools. Open any to see how it earned its place.`,
        body: <Stack nav={nav} />,
        page: { href: "/developer#stack", label: "Open full page" },
      };
    case "tech": {
      const builtWith = data.works.filter((work) => work.stack.includes(view.id)).map((work) => ({ name: work.title, href: `/works/${work.slug}` }));
      const entry = techEntry(view.id, builtWith);
      if (!entry) return null;
      const index = stackItems.findIndex((item) => item.id === view.id);
      const pick = (id: string) => nav.swap({ kind: "tech", id });
      return {
        name: entry.label,
        eyebrow: `${entry.group.label} · ${pad(index + 1)} of ${stackItems.length}`,
        title: entry.label,
        description: entry.note?.role,
        body: <TechBody entry={entry} onPick={pick} />,
        actions: <Pager what="tool" onMove={(dir) => nav.swap({ kind: "tech", id: stackItems[(index + dir + stackItems.length) % stackItems.length].id }, dir)} />,
        page: { href: "/developer#stack", label: "Full toolbelt" },
      };
    }
    case "writing":
      return {
        name: "Writing",
        eyebrow: "Writing",
        title: (
          <>
            {data.posts.length} essays, <span className="italic">so far</span>
          </>
        ),
        description: "Read one right here.",
        body: <Writing data={data} nav={nav} />,
        page: { href: "/blog", label: "Open full page" },
      };
    case "essay": {
      const post = data.posts.find((p) => p.slug === view.slug);
      if (!post) return null;
      return {
        name: "Essay",
        eyebrow: `${formatDate(post.date)} · ${post.readingMinutes} min read`,
        title: post.title,
        body: (
          <div className="flex flex-col gap-8">
            <SheetItem>
              <p className="max-w-[54ch] border-b border-rule pb-6 text-lead text-pretty text-muted-foreground">{post.excerpt}</p>
            </SheetItem>
            <SheetItem>
              <EssayReader slug={post.slug} />
            </SheetItem>
          </div>
        ),
        actions: data.posts.length > 1 && nav.stack.length === 1 && (
          <Button variant="ghost" onClick={() => nav.open({ kind: "writing" })}>
            All {data.posts.length} essays
          </Button>
        ),
        page: { href: `/blog/${post.slug}`, label: "Open full page" },
      };
    }
  }
}

const slide: Variants = {
  hidden: (from: number) => ({ opacity: 0, x: 36 * from }),
  show: { opacity: 1, x: 0, transition: { duration: 0.42, ease: EASE_OUT_EXPO, staggerChildren: 0.05, delayChildren: 0.04 } },
  exit: (from: number) => ({ opacity: 0, x: -28 * from, transition: { duration: 0.16 } }),
};

/** One view's content. Going back returns to where the reader had scrolled to. */
function Page({ direction, scroll, children }: { direction: number; scroll: number; children: ReactNode }) {
  const [top] = useState(scroll);
  useLayoutEffect(() => {
    homeScroller()?.scrollTo({ top, behavior: "instant" });
  }, [top]);
  return (
    <motion.div custom={direction} variants={slide} initial="hidden" animate="show" exit="exit">
      {children}
    </motion.div>
  );
}

const keyOf = (view: View) => view.kind + ("slug" in view ? view.slug : "id" in view ? view.id : "");

export default function HomeSheet({ data, nav }: { data: SheetData; nav: SheetNav }) {
  const { stack, direction } = nav;
  const level = stack.length;
  const view = stack[level - 1];
  const frame = view ? frameOf(view, data, nav) : null;
  const below = level > 1 ? frameOf(stack[level - 2], data, nav) : null;

  /** Links inside a view open the matching view instead of leaving the landing page. */
  const follow = (e: MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = (e.target as Element).closest("a");
    const next = anchor && anchor.target !== "_blank" && !("fullPage" in anchor.dataset) ? viewFor(anchor.href, data) : null;
    if (!next) return;
    e.preventDefault();
    nav.open(next);
  };

  return (
    <PaperSheet
      open={frame !== null}
      onOpenChange={(open) => !open && nav.close()}
      size={stack[0]?.kind === "resume" ? "xl" : "lg"}
      eyebrow={
        below ? (
          <button
            type="button"
            onClick={nav.back}
            className="-my-2 -ml-2 inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm tracking-normal text-foreground normal-case transition-colors outline-none hover:text-vermilion focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeftIcon className="size-3.5" aria-hidden />
            <span className="sr-only">Back to </span>
            {below.name}
          </button>
        ) : (
          frame?.eyebrow
        )
      }
      title={frame?.title}
      description={frame?.description}
      footer={
        frame && (
          <>
            <div className="flex items-center gap-1.5">{frame.actions}</div>
            <Button asChild>
              <FullPageLink nav={nav} href={frame.page.href}>
                {frame.page.label}
                <ArrowUpRightIcon data-icon="inline-end" />
              </FullPageLink>
            </Button>
          </>
        )
      }
      className="max-sm:h-[92dvh]"
    >
      <div data-home-view data-no-progress onClickCapture={follow}>
        <AnimatePresence mode="wait" custom={direction}>
          {frame && view && (
            <Page key={`${level}-${keyOf(view)}`} direction={direction} scroll={nav.scroll}>
              {frame.body}
            </Page>
          )}
        </AnimatePresence>
      </div>
    </PaperSheet>
  );
}
