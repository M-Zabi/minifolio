import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Geist_Mono, Petrona, Reddit_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { BootLoader } from "@/components/site/boot-loader";
import { RouteProgress } from "@/components/site/route-progress";
import { bootScript } from "@/lib/boot";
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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.role}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} · ${site.role}`,
    description: site.description,
    url: site.url,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · ${site.role}`,
    description: site.description,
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
