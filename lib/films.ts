/** The day the first films went up, for search engines. A film added later carries its own date. */
export const FILMS_PUBLISHED = "2026-12-29";

/** A film of several products together. Each product's own film is described with its work, in content/works. */
export type Showreel = {
  slug: string;
  /** Its key in lib/reels.json. */
  media: string;
  name: string;
  line: string;
  /** What to watch for: the technology and the engineering in it. */
  about: string;
  /** The works in it, where a page lists them beside the film. */
  works: string[];
  note?: string;
  credit?: string;
  published?: string;
  /** Its title card has words in the middle, so the play button waits below them. */
  discLow?: boolean;
};

/** In the order they are offered. */
export const showreels: Showreel[] = [
  {
    slug: "after-dark",
    media: "montage",
    name: "Engineering, after dark",
    line: "One night drive through a wet city whose only lamps are working interfaces, from the first shop window to first light.",
    about: "Interfaces as architecture: assistants, ledgers, live maps and shops, filmed in use and lit by nothing but themselves. Every frame is drawn in code, with TypeScript and WebGL.",
    works: [],
    note: "People, companies and figures shown are samples.",
    credit: "Maps © OpenStreetMap contributors, OpenMapTiles, OpenFreeMap. Imagery © Esri.",
    discLow: true,
  },
  {
    slug: "end-to-end",
    media: "montage-six",
    name: "Built end to end",
    line: "From a Rust app in the Windows tray to an agent that repairs a cluster, with every layer in between.",
    about: "Systems work and product work in one cut: Rust, Kubernetes and LangGraph, encryption on the phone, typed APIs, and video recorded, trimmed and shared in the browser.",
    works: ["kubeguardian", "zigurat", "rasa", "cleanpulse", "bloom", "muel"],
    note: "The incident is a simulated replay. People and figures shown are samples.",
    credit: "Photographs: Unsplash. Footage: Blender Foundation, CC BY.",
    published: "2027-01-01",
  },
];
