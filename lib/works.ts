import fs from "node:fs";
import path from "node:path";
import { reelOf } from "@/lib/reels";
import { stackItems } from "@/lib/stack";
import type { WorkCard, WorkField, WorkItem } from "@/types/content";

const worksDir = path.join(process.cwd(), "content/works");

/** The shelves of the index, in order. */
export const fields: { id: WorkField; label: string }[] = [
  { id: "ai", label: "AI" },
  { id: "teams", label: "Teams & business" },
  { id: "money", label: "Money & shops" },
  { id: "places", label: "People & places" },
];

const isStrings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
const isObjects = (v: unknown, keys: string[]) =>
  Array.isArray(v) && v.every((x) => x && typeof x === "object" && keys.every((k) => typeof (x as Record<string, unknown>)[k] === "string"));

/** Checks the shape of a work file, so a typo in content fails loudly at build time, not on a page. */
function validate(file: string, v: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const k of ["slug", "title", "description", "category", "kind", "accent", "company", "role", "status", "outcome"]) {
    if (typeof v[k] !== "string") problems.push(`${k} must be a string`);
  }
  if (typeof v.start !== "number") problems.push("start must be a year");
  if (v.logo !== undefined && !/^\/brands\/[\w-]+\.svg$/.test(String(v.logo))) problems.push("logo must be an SVG in /brands");
  if (v.scene !== undefined && !["ledger", "survey", "weave"].includes(String(v.scene))) problems.push(`unknown scene "${v.scene}"`);
  if (v.shots !== undefined && !isObjects(v.shots, ["src", "alt", "caption"])) problems.push("shots need src, alt and caption");
  for (const k of ["platforms", "tags", "stack", "brief", "skills"]) if (!isStrings(v[k])) problems.push(`${k} must be a list of strings`);
  if (!isObjects(v.architecture, ["label", "detail"])) problems.push("architecture needs label and detail");
  if (!isObjects(v.decisions, ["title", "body"])) problems.push("decisions need title and body");
  if (!isObjects(v.care, ["risk", "safeguard"])) problems.push("care needs risk and safeguard");
  if (!isObjects(v.phases, ["name", "detail"])) problems.push("phases need name and detail");
  if (!isObjects(v.lessons, ["title", "body"])) problems.push("lessons need title and body");
  if (!fields.some((f) => f.id === v.field)) problems.push(`unknown field "${v.field}"`);
  if (v.also !== undefined && !isStrings(v.also)) problems.push("also must be a list of strings");
  if (v.film !== undefined) {
    const film = v.film as Partial<WorkItem["film"] & object>;
    if (typeof film.line !== "string") problems.push("film.line must be a string");
    if (typeof film.poster !== "number") problems.push("film.poster must be a second");
    if (film.moments?.length !== 4 || !film.moments.every((m) => typeof m.at === "number" && m.focus >= 0 && m.focus <= 1)) problems.push("film.moments needs four of { at, focus }");
    if (film.chapters?.[0]?.at !== 0 || !film.chapters.every((c, i, all) => typeof c.title === "string" && (i === 0 || c.at > all[i - 1].at))) problems.push("film.chapters must start at 0 and rise");
  }
  const known = new Set(stackItems.map((i) => i.id));
  for (const id of (v.stack as string[] | undefined) ?? []) if (!known.has(id)) problems.push(`unknown stack id "${id}"`);
  return problems.map((p) => `content/works/${file}: ${p}`);
}

function yearLabel(start: number, end?: number, ongoing?: boolean) {
  if (ongoing && (!end || end <= start)) return `${start}–now`;
  if (end && end !== start) return `${start}–${String(end).slice(2)}`;
  return String(start);
}

let cache: WorkItem[] | null = null;

/** Every project, in index order. */
export function getWorks(): WorkItem[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  if (!fs.existsSync(worksDir)) return [];
  const works = fs
    .readdirSync(worksDir)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const raw = JSON.parse(fs.readFileSync(path.join(worksDir, file), "utf-8")) as Record<string, unknown>;
      const problems = validate(file, raw);
      if (problems.length) throw new Error(`Invalid work data:\n${problems.join("\n")}`);
      const w = raw as unknown as Omit<WorkItem, "year">;
      return { ...w, order: typeof w.order === "number" ? w.order : 999, year: yearLabel(w.start, w.end, w.ongoing), ...(w.film && { reel: reelOf(w.slug) }) } as WorkItem;
    })
    .sort((a, b) => a.order - b.order || b.start - a.start);
  cache = works;
  return works;
}

export function getWork(slug: string) {
  return getWorks().find((w) => w.slug === slug);
}

/** The part of a work that cards, lists and sheets show. The rest stays on its own page. */
export function toCard(work: WorkItem): WorkCard {
  const card: Partial<WorkItem> & WorkCard = { ...work };
  for (const key of ["film", "architecture", "care", "phases", "lessons", "skills"] as const) delete card[key];
  return card;
}

/** For each stack id, the projects built with it: feeds the "Built with it" list in tech sheets. */
export function worksByTech(): Record<string, { name: string; href: string }[]> {
  const map: Record<string, { name: string; href: string }[]> = {};
  for (const w of getWorks()) {
    for (const id of w.stack) (map[id] ??= []).push({ name: w.title, href: `/works/${w.slug}` });
  }
  return map;
}
