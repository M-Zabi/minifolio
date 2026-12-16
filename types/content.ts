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
}
