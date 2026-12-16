import { getBlogPost, getBlogSlugs } from "@/lib/blog";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

/** An essay's markdown, so the landing page can open one without carrying every essay itself. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getBlogPost((await params).slug);
  if (!post) return new Response("Not found", { status: 404 });
  return new Response(post.content, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
