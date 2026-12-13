import type { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/lib/blog";
import { navItems } from "@/lib/nav";
import { resume } from "@/lib/resume";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const priority: Record<string, number> = { "/": 1, "/resume": 0.9, "/works": 0.9 };

  const pages: MetadataRoute.Sitemap = navItems.map((n) => ({
    url: `${site.url}${n.href === "/" ? "" : n.href}`,
    lastModified: n.href === "/resume" ? new Date(resume.meta.lastUpdated) : now,
    changeFrequency: n.href === "/blog" ? "weekly" : "monthly",
    priority: priority[n.href] ?? (n.href === "/intermini" ? 0.3 : 0.7),
  }));

  const posts: MetadataRoute.Sitemap = getAllBlogPosts().map((p) => ({
    url: `${site.url}/blog/${p.slug}`,
    lastModified: p.date ? new Date(p.date) : now,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const works: MetadataRoute.Sitemap = getWorks().map((w) => ({
    url: `${site.url}/works/${w.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...pages, ...posts, ...works];
}
