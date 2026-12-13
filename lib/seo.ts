import type { Metadata } from "next";
import { contact } from "@/lib/contact";
import { getAllBlogPosts } from "@/lib/blog";
import { resume, yearsOfExperience } from "@/lib/resume";
import { site, socialLinks } from "@/lib/site";
import { getWorks } from "@/lib/works";
import type { BlogPost, WorkItem } from "@/types/content";

export const PERSON_ID = `${site.url}/#person`;
export const WEBSITE_ID = `${site.url}/#website`;

/** Only emit external profile URLs that point to a specific profile path (avoid claiming bare domains like https://github.com). */
export function validSocialUrls(): string[] {
  return socialLinks
    .map((s) => s.href)
    .filter((href) => {
      try {
        const u = new URL(href);
        return u.pathname.length > 1;
      } catch {
        return false;
      }
    });
}

/** High-intent technical & hiring keywords derived from the résumé single source of truth. */
export function recruiterKeywords(extra: string[] = []): string[] {
  const skills = resume.skills.flatMap((g) => g.items.map((i) => i.name));
  const base = [
    site.name,
    "Senior Software Engineer",
    "Senior Full-Stack Engineer",
    "Full-Stack Software Engineer",
    "AI Software Engineer",
    "Mobile App Engineer",
    "React Native Developer",
    "Next.js Engineer",
    "TypeScript Engineer",
    "AWS Cloud Engineer",
    "DevOps & CI/CD",
    `Software Engineer ${site.location.city}`,
    "Remote Senior Software Engineer",
    "Hire Full-Stack Developer",
    ...site.disciplines,
    ...skills,
    ...extra,
  ];
  return Array.from(new Set(base));
}

/** Safely serialize JSON-LD for inline <script type="application/ld+json">. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Shared Metadata builder so every page carries canonical, Open Graph, Twitter and keywords consistently. */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  type = "website",
  images,
  useDefaultImage = true,
  alternatesTypes,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article" | "profile";
  images?: { url: string; alt: string; width?: number; height?: number }[];
  /** Set false on routes with a colocated opengraph-image.tsx so Next.js wires the colocated image instead. */
  useDefaultImage?: boolean;
  alternatesTypes?: Record<string, string>;
  noIndex?: boolean;
}): Metadata {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  const fullTitle = `${title} · ${site.name}`;
  const resolvedImages =
    images ??
    (useDefaultImage
      ? [
          {
            url: "/opengraph-image",
            alt: `${site.name} — Senior Full-Stack Software Engineer`,
            width: 1200,
            height: 630,
          },
        ]
      : undefined);
  return {
    title,
    description,
    keywords: keywords.length ? keywords : undefined,
    alternates: {
      canonical,
      ...(alternatesTypes ? { types: alternatesTypes } : {}),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: { index: false, follow: true },
          },
        }
      : {}),
    openGraph: {
      type,
      siteName: `${site.name} · ${resume.basics.label}`,
      title: fullTitle,
      description,
      url: canonical,
      locale: "en_GB",
      alternateLocale: ["en_US"],
      ...(resolvedImages ? { images: resolvedImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(resolvedImages ? { images: resolvedImages.map((i) => i.url) } : {}),
    },
  };
}

/* ---------------------------------------------------------------------------
 * Structured Data (Schema.org JSON-LD) builders
 * ------------------------------------------------------------------------- */

export function personSchema() {
  const current = resume.work.find((w) => !w.end);
  const sameAs = validSocialUrls();
  const allSkills = resume.skills.flatMap((g) => g.items.map((i) => i.name));
  const degree = resume.education.find((e) => /engineering/i.test(e.studyType));

  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: resume.basics.name,
    alternateName: `${resume.basics.name} (${site.title})`,
    jobTitle: "Senior Full-Stack Software Engineer",
    description: resume.basics.summary,
    email: `mailto:${resume.basics.email}`,
    url: site.url,
    image: `${site.url}/opengraph-image`,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.countryCode,
    },
    homeLocation: {
      "@type": "Place",
      name: `${site.location.city}, ${site.location.region}, ${site.location.country}`,
    },
    knowsLanguage: resume.languages.map((l) => l.language),
    knowsAbout: allSkills,
    hasOccupation: {
      "@type": "Occupation",
      name: "Senior Full-Stack Software Engineer",
      occupationalCategory: "15-1252.00",
      description:
        "End-to-end software engineering across web, mobile (React Native, iOS, Android), backend APIs, AWS cloud infrastructure, DevOps/CI and AI engineering.",
      skills: allSkills.join(", "),
      occupationLocation: [
        { "@type": "City", name: site.location.city },
        { "@type": "Country", name: site.location.country },
      ],
    },
    ...(site.availability.open
      ? {
          seeks: {
            "@type": "Demand",
            name: site.availability.label,
            description: `${site.availability.label} (remote or hybrid from ${site.location.city}, IST with EU/US-East overlap).`,
          },
        }
      : {}),
    ...(current
      ? {
          worksFor: {
            "@type": "Organization",
            name: current.company,
            ...(current.url ? { url: current.url } : {}),
          },
        }
      : {}),
    alumniOf: resume.education.map((e) => ({
      "@type": "EducationalOrganization",
      name: e.institution,
    })),
    ...(degree
      ? {
          hasCredential: {
            "@type": "EducationalOccupationalCredential",
            name: `${degree.studyType} in ${degree.area}`,
            credentialCategory: "degree",
            recognizedBy: { "@type": "EducationalOrganization", name: degree.institution },
          },
        }
      : {}),
    workExample: resume.projects.map((p) => ({
      "@type": "CreativeWork",
      name: p.name,
      description: p.summary,
      url: p.href ? `${site.url}${p.href}` : p.url,
    })),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function homeGraphJsonLd() {
  const years = yearsOfExperience();
  return {
    "@context": "https://schema.org",
    "@graph": [
      personSchema(),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: site.url,
        name: `${site.name} — Senior Full-Stack Software Engineer`,
        description: `${site.name} is a senior full-stack software engineer with ${years}+ years shipping mobile apps, CRM platforms, APIs, AWS infrastructure, CI/CD and AI-native products.`,
        inLanguage: "en",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#profilepage`,
        url: site.url,
        name: `${site.name} — Senior Full-Stack Software Engineer Portfolio`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        dateModified: resume.meta.lastUpdated,
        inLanguage: "en",
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${site.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function resumeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        url: `${site.url}/resume`,
        name: `${resume.basics.name} — Résumé (${resume.basics.label})`,
        dateModified: resume.meta.lastUpdated,
        mainEntity: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      personSchema(),
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Résumé", path: "/resume" },
      ]),
    ],
  };
}

export function worksCollectionJsonLd(works: WorkItem[] = getWorks()) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url: `${site.url}/works`,
        name: `Selected Engineering Work & Case Studies — ${site.name}`,
        description: `${works.length} shipped products across fintech, CRM, mobile, cloud infrastructure and AI.`,
        author: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: works.length,
          itemListElement: works.map((w, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: `${site.url}/works/${w.slug}`,
            name: w.title,
            description: w.description,
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Work", path: "/works" },
      ]),
    ],
  };
}

export function workDetailJsonLd(work: WorkItem) {
  const isApp = work.kind === "mobile" || work.kind === "web" || work.kind === "dashboard" || work.kind === "system";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": isApp ? "SoftwareApplication" : "CreativeWork",
        name: work.title,
        headline: `${work.title} — ${work.category}`,
        description: `${work.description} ${work.outcome}`,
        dateCreated: String(work.start),
        ...(isApp
          ? {
              applicationCategory: work.category,
              operatingSystem: work.platforms.join(", "),
            }
          : {}),
        author: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: site.url },
        creator: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: site.url },
        url: `${site.url}/works/${work.slug}`,
        image: `${site.url}/works/${work.slug}/opengraph-image`,
        keywords: [...work.tags, ...work.skills].join(", "),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Work", path: "/works" },
        { name: work.title, path: `/works/${work.slug}` },
      ]),
    ],
  };
}

export function blogCollectionJsonLd(posts: BlogPost[] = getAllBlogPosts()) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        url: `${site.url}/blog`,
        name: `Engineering Writing & Essays — ${site.name}`,
        description: `Essays by ${site.name} on full-stack software engineering, testing, CI/CD, AWS and building AI-native software.`,
        author: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: site.url },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          description: p.excerpt,
          datePublished: p.date,
          url: `${site.url}/blog/${p.slug}`,
          ...(p.cover ? { image: `${site.url}${p.cover}` } : {}),
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Writing", path: "/blog" },
      ]),
    ],
  };
}

export function blogPostJsonLd(post: BlogPost) {
  const words = post.content.trim().split(/\s+/).filter(Boolean).length;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date,
        dateModified: post.date,
        inLanguage: "en",
        wordCount: words,
        timeRequired: `PT${Math.max(1, post.readingMinutes)}M`,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${site.url}/blog/${post.slug}`,
        },
        author: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: site.url },
        publisher: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: site.url },
        url: `${site.url}/blog/${post.slug}`,
        image: post.cover ? `${site.url}${post.cover}` : `${site.url}/opengraph-image`,
        ...(post.series ? { isPartOf: { "@type": "CreativeWorkSeries", name: post.series } } : {}),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Writing", path: "/blog" },
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
    ],
  };
}

export function contactFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        url: `${site.url}/contact`,
        name: `Contact ${site.name} — Hire a Senior Full-Stack Software Engineer`,
        description: `Reach ${site.name} for senior/staff software engineering roles, contracts and technical collaborations.`,
        mainEntity: { "@id": PERSON_ID },
      },
      {
        "@type": "FAQPage",
        mainEntity: contact.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  };
}
