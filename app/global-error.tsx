"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Petrona, Reddit_Sans } from "next/font/google";
import { Misprint } from "@/components/site/misprint";
import { site } from "@/lib/site";
import "./globals.css";

const serif = Petrona({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-petrona", display: "swap" });
const sans = Reddit_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-bricolage", display: "swap" });

/** Last-resort boundary when the root layout itself fails. Renders its own document. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error && typeof error === "object" && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";

  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-10 px-6 py-16 md:px-10">
          <p className="font-serif text-xl italic">
            {site.name}
            <span className="text-vermilion not-italic">.</span>
          </p>
          <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div className="flex flex-col gap-6">
              <p className="eyebrow">Error 500 · The whole press stopped</p>
              <h1 className="max-w-[14ch] font-serif text-display font-normal">
                Something went <span className="italic">badly</span> wrong.
              </h1>
              <p className="max-w-[52ch] text-lead text-muted-foreground">
                The site could not finish loading. Please try again in a moment.
                {digest && <span className="mt-2 block font-mono text-xs">Reference {digest}</span>}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => retry()}
                  className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Try again
                </button>
                <Link
                  href="/"
                  className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium ring-1 ring-border transition-colors hover:bg-muted"
                >
                  Back home
                </Link>
              </div>
            </div>
            <Misprint text="500" />
          </div>
        </main>
      </body>
    </html>
  );
}
