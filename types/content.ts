export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  readingMinutes: number;
  /** Optional series this essay belongs to, and its place in it. */
  series?: string;
  part?: number;
  /** Optional archival cover plate path under /public/artifacts. */
  cover?: string;
  coverAlt?: string;
  plate?: string;
  /** Optional isolated dark-void relic plate shown alongside the essay. */
  relic?: string;
  relicAlt?: string;
  relicCaption?: string;
}

/** The shelves of the works index. */
export type WorkField = "ai" | "teams" | "money" | "places";

/** A line the film puts on screen, and the second it appears. */
export type Chapter = {
  at: number;
  title: string;
  /** The work this moment is about, in a film of several. */
  work?: string;
};

/** A product's film. The media is made from it by scripts/reels.mjs, which writes lib/reels.json. */
export interface WorkFilm {
  /** The line the film opens with. */
  line: string;
  /** Second of the film shown before it plays. */
  poster: number;
  /** The quick reel: four two-second moments. `focus` is where its crop looks, 0 left to 1 right. */
  moments: { at: number; focus: number }[];
  /** The films have music and no speech, so the chapters double as a transcript. */
  chapters: Chapter[];
  /** What is invented for the film. */
  note?: string;
  /** Credits owed to others for what is on screen. */
  credit?: string;
}

export type WorkKind = "mobile" | "web" | "dashboard" | "commerce" | "sites" | "system";

/** One shipped project, with everything its dedicated page tells. Data lives in content/works/*.json. */
export interface WorkItem {
  slug: string;
  /** Position in the index; lower comes first. */
  order: number;
  title: string;
  /** One line: what it is. */
  description: string;
  /** Eyebrow, e.g. "Fintech · Crypto trading". */
  category: string;
  field: WorkField;
  /** Cover scene drawn when there is no screenshot. */
  kind: WorkKind;
  /** Any CSS colour: the project's accent on its cover and page. */
  accent: string;
  /** Text on the accent, when white would be too faint. */
  onAccent?: string;
  /** The product's real logo: a square SVG under /public/brands. */
  logo?: string;
  /** A cover drawn after the real product, in place of the one for its kind. */
  scene?: "ledger" | "survey" | "weave";
  /** Real screens of the product, shown on its page. */
  shots?: { src: string; alt: string; caption: string; width: number; height: number }[];
  start: number;
  end?: number;
  ongoing?: boolean;
  /** Display range derived from start, end and ongoing, e.g. "2023–24". */
  year: string;
  /** Where it was built. */
  company: string;
  role: string;
  platforms: string[];
  status: string;
  url?: string;
  /** Optional real screenshot; replaces the drawn cover. */
  image?: string;
  /** Short labels for index rows. */
  tags: string[];
  /** Stack ids from lib/stack.ts; render as chips that open the tech sheet. */
  stack: string[];
  /** Other main tools, by name: they have no sheet of their own. */
  also?: string[];
  /** Words drawn on the cover's mock screen. */
  screen: { heading: string; metric: string; items: string[] };
  brief: string[];
  architecture: { label: string; detail: string }[];
  decisions: { title: string; body: string }[];
  care: { risk: string; safeguard: string }[];
  phases: { name: string; detail: string }[];
  lessons: { title: string; body: string }[];
  skills: string[];
  outcome: string;
  film?: WorkFilm;
  /** Where the film's quick reel is, once it has been made. */
  reel?: Reel;
}

/** A quick reel: eight silent seconds of a product. */
export type Reel = {
  /** Folder of the clip and its first frame. */
  base: string;
  /** Length of the whole film, in seconds. */
  film: number;
};

/** A work without its long text: what cards, lists and sheets need in the browser. */
export type WorkCard = Omit<WorkItem, "film" | "architecture" | "care" | "phases" | "lessons" | "skills">;
