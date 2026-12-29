import { showreel } from "@/lib/films";
import manifest from "@/lib/reels.json";
import type { Chapter, Reel, WorkItem } from "@/types/content";

/** The versions scripts/reels.mjs cuts of each film, best first. */
export type Picture = "wide-av1" | "wide-hevc" | "wide-h264" | "tall-av1" | "tall-hevc";

type Media = {
  dir: string;
  seconds: number;
  poster: number;
  /** Pictures on the scrubber's sheet, one a second. */
  frames: number;
  tall: boolean;
  /** Loudness along the film, one base-36 digit a bar. */
  wave: string;
  rate: Partial<Record<Picture, number>>;
  /** Folder of the quick reel, inside `dir`. */
  reel?: string;
};

/** A film and where its files are: all a player needs, and small enough to hand to the browser. */
export type Film = {
  slug: string;
  name: string;
  line: string;
  chapters: Chapter[];
  note?: string;
  credit?: string;
  /** The title card has words in the middle: the play button waits below them. */
  discLow?: boolean;
  base: string;
  /** Folder of the title card. Its name has the poster's second, so another choice gets another address. */
  title: string;
} & Pick<Media, "seconds" | "frames" | "tall" | "wave" | "rate">;

/** The files can move to a bucket of their own later: set this to its address. */
const HOST = (process.env.NEXT_PUBLIC_REELS_URL ?? "/films").replace(/\/$/, "");
const mediaOf = (key: string): Media | undefined => (manifest as Record<string, Media>)[key];

function withMedia(key: string, text: Pick<Film, "slug" | "name" | "line" | "chapters" | "note" | "credit" | "discLow">): Film | null {
  const media = mediaOf(key);
  if (!media) return null;
  const { dir, seconds, poster, frames, tall, wave, rate } = media;
  return { ...text, seconds, frames, tall, wave, rate, base: `${HOST}/${dir}`, title: `${HOST}/${dir}/title-${Math.round(poster * 100)}` };
}

export function getShowreel() {
  const { slug, name, line, note, credit, discLow, chapters } = showreel;
  return withMedia(showreel.media, { slug, name, line, note, credit, discLow, chapters });
}

/** A work's film, ready to play. */
export function filmOf({ slug, title, film }: Pick<WorkItem, "slug" | "title" | "film">): Film | null {
  if (!film) return null;
  const { line, chapters, note, credit } = film;
  return withMedia(slug, { slug, name: title, line, chapters, note, credit });
}

/** The quick reel that stands in for a work's cover. */
export function reelOf(slug: string): Reel | undefined {
  const media = mediaOf(slug);
  return media?.reel ? { base: `${HOST}/${media.dir}/${media.reel}`, film: media.seconds } : undefined;
}
