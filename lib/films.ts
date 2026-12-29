import type { Chapter } from "@/types/content";

/** The day the films went up, for search engines. */
export const FILMS_PUBLISHED = "2026-12-29";

/** The film of all the products together. Each product's own film is described with its work, in content/works. */
export const showreel = {
  slug: "showreel",
  /** Its key in lib/reels.json. */
  media: "montage",
  name: "Fifteen products, after dark",
  line: "One night drive through a wet city whose only lamps are the products’ own pages, from the first shop window to first light.",
  /** Its title card has words in the middle, so the play button waits below them. */
  discLow: true,
  note: "People, companies and figures shown are samples.",
  credit: "Maps © OpenStreetMap contributors, OpenMapTiles, OpenFreeMap. Imagery © Esri.",
  chapters: [
    { at: 0, title: "Thinqer", work: "thinqer" },
    { at: 12.8, title: "Andelf", work: "andelf" },
    { at: 18.8, title: "OpNex", work: "opnex" },
    { at: 25, title: "Ooru", work: "ooru" },
    { at: 31, title: "Arcline", work: "arcline" },
    { at: 36.2, title: "Every lamp is a page" },
    { at: 39.4, title: "Durov", work: "durov" },
    { at: 45, title: "Nandeska", work: "nandeska" },
    { at: 51.8, title: "Progzon", work: "progzon" },
    { at: 63.4, title: "jobdilwa", work: "jobdilwa" },
    { at: 69.4, title: "scalai", work: "scalai" },
    { at: 74.8, title: "Triflora", work: "triflora" },
    { at: 86.2, title: "Jamkhandi", work: "jamkhandi" },
    { at: 91.6, title: "Parseus", work: "parseus" },
    { at: 97, title: "Personfinan", work: "personfinan" },
    { at: 102, title: "UnitedSaplings", work: "unitedsaplings" },
    { at: 107.4, title: "All this light is work" },
  ] satisfies Chapter[],
};
