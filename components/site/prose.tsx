import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { LightboxItem } from "@/components/site/lightbox";
import { ProseFigure, ProseLightboxProvider } from "@/components/site/prose-figure";
import { slugify } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Known natural dimensions for local editorial diagrams, preventing layout shift and sizing Lightbox zoom accurately. */
const FIGURE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  "/images/blog/ai-native-day-loop.webp": { width: 1440, height: 840 },
  "/images/blog/ai-native-hours-shift.webp": { width: 1440, height: 680 },
  "/images/blog/trust-verification-pipeline.webp": { width: 1440, height: 860 },
  "/images/blog/trust-both-sides.webp": { width: 1440, height: 680 },
  "/images/blog/product-crm-workflows.webp": { width: 1440, height: 760 },
  "/images/blog/product-eval-flywheel.webp": { width: 1440, height: 900 },
  "/images/blog/how-it-started-arc.webp": { width: 1440, height: 760 },
  "/images/blog/shell-and-core-architecture.webp": { width: 1440, height: 860 },
  "/images/blog/shell-confidence-routing.webp": { width: 1440, height: 720 },
  "/images/blog/context-read-path.webp": { width: 1440, height: 840 },
  "/images/blog/context-dual-evals.webp": { width: 1440, height: 680 },
  "/images/blog/agents-durable-workflow.webp": { width: 1440, height: 880 },
  "/images/blog/agents-security-boundary.webp": { width: 1440, height: 760 },
};

/** Extract inline markdown figures in order so the essay's Lightbox can step through them. */
function figuresOf(markdown: string): LightboxItem[] {
  const items: LightboxItem[] = [];
  const pattern = /!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)/g;
  for (const m of markdown.matchAll(pattern)) {
    const alt = m[1] ?? "";
    const src = m[2] ?? "";
    const rawTitle = m[3];
    if (!src.startsWith("/")) continue;
    const dims = FIGURE_DIMENSIONS[src] ?? { width: 1440, height: 840 };
    const sep = rawTitle?.indexOf(" · ") ?? -1;
    const label = rawTitle && sep !== -1 ? rawTitle.slice(0, sep) : undefined;
    const caption = rawTitle && sep !== -1 ? rawTitle.slice(sep + 3) : rawTitle;
    items.push({
      src,
      alt,
      width: dims.width,
      height: dims.height,
      title: caption ?? alt,
      caption: alt,
      meta: label ? [{ label: "Figure", value: label }] : undefined,
    });
  }
  return items;
}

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
  const figures = figuresOf(content);

  const markdown = (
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
          // Unwrap standalone markdown images so <figure> is never nested inside <p>.
          p: ({ node, children, ...props }) => {
            const onlyChild = node?.children?.length === 1 ? node.children[0] : null;
            if (onlyChild && onlyChild.type === "element" && onlyChild.tagName === "img") {
              return <>{children}</>;
            }
            return <p {...props}>{children}</p>;
          },
          img: ({ src, alt = "", title }) => {
            const url = typeof src === "string" ? src : "";
            if (!url) return null;
            if (url.startsWith("/")) {
              const dims = FIGURE_DIMENSIONS[url] ?? { width: 1440, height: 840 };
              return <ProseFigure src={url} alt={alt} title={title} width={dims.width} height={dims.height} />;
            }
            // eslint-disable-next-line @next/next/no-img-element
            return <img src={url} alt={alt} title={title} loading="lazy" decoding="async" />;
          },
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

  if (figures.length === 0) return markdown;
  return <ProseLightboxProvider items={figures}>{markdown}</ProseLightboxProvider>;
}
