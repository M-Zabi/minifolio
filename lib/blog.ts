import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { readingMinutes } from "@/lib/format";
import type { BlogPost } from "@/types/content";

const contentDir = path.join(process.cwd(), "content/blog");

export function getBlogSlugs(): string[] {
  if (!fs.existsSync(contentDir)) return [];
  return fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

export function getBlogPost(slug: string): BlogPost | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const fullPath = path.join(contentDir, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;
  const { data, content: raw } = matter(fs.readFileSync(fullPath, "utf-8"));
  const excerpt = String(data.excerpt ?? "");
  // The header already shows the excerpt; drop it if the body repeats it verbatim.
  const content = excerpt && raw.trimStart().startsWith(excerpt) ? raw.trimStart().slice(excerpt.length) : raw;
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    excerpt,
    content,
    readingMinutes: readingMinutes(content),
    ...(data.series ? { series: String(data.series), part: Number(data.part) || undefined } : {}),
    ...(data.cover ? { cover: String(data.cover) } : {}),
    ...(data.coverAlt ? { coverAlt: String(data.coverAlt) } : {}),
    ...(data.plate ? { plate: String(data.plate) } : {}),
    ...(data.relic ? { relic: String(data.relic) } : {}),
    ...(data.relicAlt ? { relicAlt: String(data.relicAlt) } : {}),
    ...(data.relicCaption ? { relicCaption: String(data.relicCaption) } : {}),
  };
}

export function getAllBlogPosts(): BlogPost[] {
  return getBlogSlugs()
    .map(getBlogPost)
    .filter((p): p is BlogPost => p !== null)
    // Newest first; essays of a series published together keep their order, the last part on top.
    .sort((a, b) => b.date.localeCompare(a.date) || (b.part ?? 0) - (a.part ?? 0) || a.slug.localeCompare(b.slug));
}

/** Essays in a series, in reading order. */
export function getSeries(name: string): BlogPost[] {
  return getAllBlogPosts()
    .filter((p) => p.series === name)
    .sort((a, b) => (a.part ?? 0) - (b.part ?? 0));
}
