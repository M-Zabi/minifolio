import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugify } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Plain text of rendered markdown children, for heading anchors. */
function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in node) return textOf((node.props as { children?: ReactNode }).children);
  return "";
}

/** Section headings in an essay, in order, with the anchors `Prose` gives them. */
export function headingsOf(markdown: string) {
  return Array.from(markdown.matchAll(/^##\s+(.+?)\s*#*\s*$/gm), (m) => {
    const title = (m[1] ?? "").replace(/[*_`]/g, "");
    return { id: slugify(title), title };
  });
}

/** Long-form markdown in the editorial reading style (see `.prose-editorial`). */
export function Prose({ content, dropCap = false, className }: { content: string; dropCap?: boolean; className?: string }) {
  return (
    <div className={cn("prose-editorial", dropCap && "has-dropcap", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href = "", children, ...props }) => {
            const external = /^https?:\/\//.test(href);
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
                {children}
              </a>
            );
          },
          h1: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
          h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
          // Wide tables scroll inside their own frame instead of the page.
          table: ({ children }) => (
            <div className="prose-table" role="region" aria-label="Table" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
