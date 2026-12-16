import type { Metadata, Viewport } from "next";
import { Geist_Mono, Petrona, Reddit_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { BootLoader } from "@/components/site/boot-loader";
import { RouteProgress } from "@/components/site/route-progress";
import { bootScript } from "@/lib/boot";
import { resume, yearsOfExperience } from "@/lib/resume";
import { recruiterKeywords } from "@/lib/seo";
import { site } from "@/lib/site";
import { getWorks } from "@/lib/works";
import "./globals.css";

const petrona = Petrona({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-petrona",
  display: "swap",
});

const bricolage = Reddit_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const YEARS = yearsOfExperience();
const DEFAULT_TITLE = `${site.name} · Senior Full-Stack Software Engineer (Mobile, Web, AWS & AI)`;
const DEFAULT_DESCRIPTION = `Hire ${site.name}: senior full-stack software engineer in ${site.location.city} (remote/hybrid) with ${YEARS}+ years shipping React Native, Next.js, TypeScript, Node.js, Laravel, AWS, Terraform, CI/CD and AI-native products.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${site.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: `${site.name} — Portfolio`,
  category: "technology",
  keywords: recruiterKeywords(),
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
    types: {
      "application/json": "/resume.json",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    siteName: `${site.name} · ${resume.basics.label}`,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
    locale: "en_GB",
    alternateLocale: ["en_US"],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0d" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${petrona.variable} ${bricolage.variable} ${geistMono.variable}`}
    >
      <head>
        {/* Decides before first paint whether the first-visit boot sequence shows. */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {/* TinyAnalytics. Follows in-app navigation by itself. */}
        <script src="https://dash.tinyanalytics.io/script.js?siteId=323" defer></script>
      </head>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Providers>
          <BootLoader projects={getWorks().length} />
          <RouteProgress />
          {children}
        </Providers>
      </body>
    </html>
  );
}
