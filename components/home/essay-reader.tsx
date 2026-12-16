"use client";

import { useEffect, useState } from "react";
import { Prose } from "@/components/site/prose";

const cache = new Map<string, string>();

/** Fetches an essay's markdown the first time it's opened and sets it in the site's reading style. */
export default function EssayReader({ slug }: { slug: string }) {
  const [loaded, setLoaded] = useState<{ slug: string; text: string | null } | null>(null);
  const text = cache.get(slug) ?? (loaded?.slug === slug ? loaded.text : undefined);

  useEffect(() => {
    if (cache.has(slug)) return;
    const controller = new AbortController();
    fetch(`/blog/${slug}/essay.md`, { signal: controller.signal })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
      .then((markdown) => {
        cache.set(slug, markdown);
        setLoaded({ slug, text: markdown });
      })
      .catch(() => !controller.signal.aborted && setLoaded({ slug, text: null }));
    return () => controller.abort();
  }, [slug]);

  if (text === null) return <p className="text-muted-foreground">The essay didn’t load. The full page has it.</p>;
  if (text === undefined) {
    return (
      <div role="status" className="flex flex-col gap-3.5">
        <span className="sr-only">Loading the essay</span>
        {[96, 100, 92, 98, 64, 0, 94, 100, 88, 72].map((width, i) => (
          <span key={i} aria-hidden className={width ? "skeleton block h-4 rounded" : "h-3"} style={{ width: `${width}%` }} />
        ))}
      </div>
    );
  }
  return <Prose content={text} dropCap className="prose-essay max-sm:text-[1.0625rem] max-sm:leading-[1.75]" />;
}
