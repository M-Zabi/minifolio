import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getWorks } from "@/lib/works";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header projects={getWorks().map((w) => ({ slug: w.slug, title: w.title, category: w.category }))} />
      <main id="content" className="pt-28 md:pt-36 print:pt-0">
        {children}
      </main>
      <Footer />
    </>
  );
}
