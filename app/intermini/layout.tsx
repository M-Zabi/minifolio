import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terminal",
  description: "Navigate the site from a tiny shell.",
};

export default function InterminiLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[oklch(0.14_0_0)] p-3 md:p-8">
      <main id="content" className="flex flex-1 flex-col">
        {children}
      </main>
    </div>
  );
}
