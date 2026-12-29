"use client";

import type { ReactNode } from "react";
import { ArrowUpRightIcon, ScrollTextIcon } from "lucide-react";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { Button } from "@/components/ui/button";
import credits from "@/lib/credits.json";
import { site } from "@/lib/site";
import { spotifyUrl, tracks } from "@/lib/tracks";

type Row = { name: string; detail: string; note?: string; url: string };

const TYPE: Row[] = [
  { name: "Petrona", detail: "OFL 1.1", note: "The Petrona Project Authors", url: "https://github.com/RingoSeeber/Petrona" },
  { name: "Reddit Sans", detail: "OFL 1.1", note: "Reddit, Inc.", url: "https://github.com/reddit/redditsans" },
  { name: "Geist Mono", detail: "OFL 1.1", note: "The Geist Project Authors", url: "https://github.com/vercel/geist-font" },
  { name: "Noto", detail: "OFL 1.1", note: "The Noto Project Authors: the old scripts behind the home cards", url: "https://github.com/notofonts" },
];

const SERVICES: Row[] = [
  { name: "Cloudflare", detail: "Hosting", note: "Serves the site, keeps the messages you send, and counts visits without a cookie", url: "https://www.cloudflare.com" },
  { name: "TinyAnalytics", detail: "Statistics", note: "Counts visits without a cookie, and more only if you accept all", url: "https://tinyanalytics.io" },
  { name: "Spotify", detail: "Music", note: "Contacted only once you press play", url: "https://www.spotify.com" },
];

const library = ({ name, version, licence, url }: { name: string; version: string; licence: string; url: string }): Row => ({ name, detail: licence, note: version, url });

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {rows.map(({ name, detail, note, url }) => (
        <li key={name}>
          <a href={url} target="_blank" rel="noopener noreferrer" className="group/row flex min-h-11 items-baseline gap-4 py-2.5 outline-none focus-visible:bg-muted">
            <span className="min-w-0 flex-1">
              <span className="break-words transition-colors group-hover/row:text-vermilion">{name}</span>
              {note && <span className="block text-xs text-muted-foreground numerals">{note}</span>}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">{detail}</span>
            <ArrowUpRightIcon aria-hidden className="size-3.5 shrink-0 self-center text-muted-foreground" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children, rows }: { title: string; children?: ReactNode; rows?: Row[] }) {
  return (
    <SheetItem className="flex flex-col gap-3">
      <h3 className="font-serif text-xl leading-tight">{title}</h3>
      {children && <p className="max-w-[56ch] text-sm leading-relaxed text-pretty text-muted-foreground">{children}</p>}
      {rows && <Rows rows={rows} />}
    </SheetItem>
  );
}

export default function CreditsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <PaperSheet
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Credits and licences"
      title={
        <>
          Other people’s <span className="italic">good work</span>
        </>
      }
      description="Everything this site borrows, and on what terms."
      footer={
        <>
          <p className="text-xs text-muted-foreground numerals">
            © {new Date().getFullYear()} {site.name}, for the rest.
          </p>
          <Button asChild variant="outline">
            <a href="/licenses.txt" target="_blank" rel="noopener">
              <ScrollTextIcon data-icon="inline-start" />
              Full licence texts
            </a>
          </Button>
        </>
      }
      className="max-sm:h-[92dvh]"
    >
      <div className="flex flex-col gap-10">
        <Section
          title="Music"
          rows={tracks.map((track) => ({
            name: track.title,
            detail: track.studio,
            note: `${track.composer} · ${track.game}${track.release ? ` · “${track.release}”` : ""}`,
            url: spotifyUrl(track),
          }))}
        >
          Streamed by Spotify’s own player, to share music I love. Nothing is stored here or offered for download. All rights
          stay with the composers, labels and studios, none of whom are affiliated with this site.
        </Section>
        <Section title="Type" rows={TYPE} />
        <Section title="Libraries" rows={credits.libraries.map(library)}>
          The packages this site is made of. Counting what they depend on in turn, there are {credits.shipped}.
        </Section>
        <Section title="Tools" rows={credits.tools.map(library)}>
          Used to build, check and deploy it.
        </Section>
        <Section title="Pictures">
          The emblems, project covers, starship alphabet, Mesoamerican motifs and Blot are drawn in code for this site. The
          archive plates are generated images: none of those places or relics exist. Company and product logos belong to
          their owners.
        </Section>
        <Section title="Services" rows={SERVICES} />
      </div>
    </PaperSheet>
  );
}
