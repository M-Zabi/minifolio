import type { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/lib/blog";
import { navItems } from "@/lib/nav";
import { resume } from "@/lib/resume";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";

export default function sitemap(): MetadataRoute.Sitemap {
  const resumeUpdated = new Date(resume.meta.lastUpdated);
  const priority: Record<string, number> = {
    "/": 1.0,
    "/resume": 0.95,
    "/developer": 0.9,
    "/works": 0.9,
    "/contact": 0.85,
    "/about": 0.8,
    "/blog": 0.8,
    "/designer": 0.7,
  };

  const posts = getAllBlogPosts();
  const latestPostDate = posts[0]?.date ? new Date(posts[0].date) : resumeUpdated;

  const pages: MetadataRoute.Sitemap = navItems
    .filter((n) => n.href !== "/intermini")
    .map((n) => ({
      url: `${site.url}${n.href === "/" ? "" : n.href}`,
      lastModified: n.href === "/blog" ? latestPostDate : resumeUpdated,
      changeFrequency: n.href === "/blog" || n.href === "/" ? "weekly" : "monthly",
      priority: priority[n.href] ?? 0.7,
    }));

  const postEntries: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${site.url}/blog/${p.slug}`,
    lastModified: p.date ? new Date(p.date) : resumeUpdated,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const workEntries: MetadataRoute.Sitemap = getWorks().map((w) => ({
    url: `${site.url}/works/${w.slug}`,
    lastModified: w.ongoing ? resumeUpdated : new Date(`${w.end ?? w.start}-12-01`),
    changeFrequency: "yearly",
    priority: 0.8,
  }));

  // The PDF is the résumé people forward; let it be found too.
  const resumePdf: MetadataRoute.Sitemap = [{ url: `${site.url}${site.resumePdf}`, lastModified: resumeUpdated, changeFrequency: "monthly", priority: 0.6 }];

  return [...pages, ...resumePdf, ...workEntries, ...postEntries];
}
