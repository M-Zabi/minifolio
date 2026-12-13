import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { Terminal } from "@/components/terminal/terminal";
import { site } from "@/lib/site";

export default function InterminiPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4">
      <h1 className="sr-only">Terminal</h1>
      <div className="flex items-center justify-between text-sm text-[oklch(0.7_0_0)]">
        <Link href="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-[oklch(0.94_0_0)]">
          <ArrowLeftIcon className="size-4" aria-hidden />
          Back to the site
        </Link>
        <span className="font-serif italic">
          {site.name}
          <span className="text-[oklch(0.72_0.16_36)] not-italic">.</span>
        </span>
      </div>
      <section
        aria-label="Terminal"
        className="flex min-h-[70dvh] flex-1 flex-col overflow-hidden rounded-2xl bg-[oklch(0.18_0_0)] shadow-[0_40px_120px_-40px_oklch(0_0_0/0.8)] ring-1 ring-[oklch(1_0_0/0.07)]"
      >
        <div className="flex items-center gap-2 border-b border-[oklch(1_0_0/0.07)] px-4 py-3">
          <span className="size-3 rounded-full bg-[oklch(0.62_0.17_30)]" aria-hidden />
          <span className="size-3 rounded-full bg-[oklch(0.78_0.13_80)]" aria-hidden />
          <span className="size-3 rounded-full bg-[oklch(0.72_0.13_145)]" aria-hidden />
          <span className="ml-3 font-mono text-xs text-[oklch(0.7_0_0)]">{site.name.toLowerCase()} — intermini — zsh</span>
        </div>
        <Terminal />
      </section>
    </div>
  );
}
