import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import type { WorkItem } from "@/types/content";

/** What the work is made of, by kind. Each is a skill named in a project's own story, and leads there. */
const CRAFTS = [
  { name: "Systems and safety", skills: ["Kernel observability", "Policy as code", "Applied cryptography", "End-to-end encryption", "Sandboxing", "Rust"] },
  { name: "AI that can be checked", skills: ["Human approval design", "Prompt-injection defence", "Running models locally", "LLM evals", "Document extraction", "Vercel AI SDK"] },
  { name: "Data and money", skills: ["Ledger design", "Concurrency control", "Exact decimal arithmetic", "Usage-based billing", "Full-text search", "Data provenance"] },
  { name: "Interface and motion", skills: ["Live collaboration", "WebRTC calls", "Playback sync", "Interactive maps", "Inverse kinematics", "Mobile motion"] },
];

export function CraftMap({ works }: { works: Pick<WorkItem, "slug" | "title" | "skills">[] }) {
  const crafts = CRAFTS.map(({ name, skills }) => ({
    name,
    rows: skills.flatMap((skill) => {
      const work = works.find((w) => w.skills.includes(skill));
      return work ? [{ skill, work }] : [];
    }),
  })).filter((craft) => craft.rows.length);

  return (
    <div className="grid gap-x-16 gap-y-12 md:grid-cols-2 lg:gap-x-24">
      {crafts.map(({ name, rows }) => (
        <Reveal key={name} className="flex flex-col gap-3">
          <h3 className="font-serif text-[1.375rem] leading-tight">{name}</h3>
          <ul className="border-t border-rule">
            {rows.map(({ skill, work }) => (
              <li key={skill} className="border-b border-rule">
                <Link
                  href={`/works/${work.slug}`}
                  className="group/craft flex items-baseline justify-between gap-6 py-3 text-[0.9375rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
                >
                  <span className="transition-colors duration-300 group-hover/craft:text-vermilion">{skill}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
                    {work.title}
                    <ArrowUpRightIcon aria-hidden className="size-3.5 transition-transform duration-500 ease-out-expo group-hover/craft:translate-x-0.5 group-hover/craft:-translate-y-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}
