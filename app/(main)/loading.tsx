import { Container } from "@/components/site/primitives";

function Bar({ className }: { className: string }) {
  return <span aria-hidden className={`skeleton block rounded-lg ${className}`} />;
}

/** Route-level loading UI: a skeleton in the shape of the page that is about to arrive. */
export default function Loading() {
  return (
    <Container aria-busy="true">
      <p role="status" className="sr-only">
        Loading page
      </p>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-end lg:gap-16">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <Bar className="h-3 w-8" />
            <Bar className="h-3 w-24" />
          </div>
          <div className="flex flex-col gap-3">
            <Bar className="h-[clamp(2.5rem,1.4rem+4vw,5rem)] w-[88%] rounded-2xl" />
            <Bar className="h-[clamp(2.5rem,1.4rem+4vw,5rem)] w-[62%] rounded-2xl" />
          </div>
          <div className="flex max-w-[58ch] flex-col gap-2.5">
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-[92%]" />
            <Bar className="h-4 w-[70%]" />
          </div>
          <div className="flex gap-2">
            <Bar className="h-9 w-36 rounded-lg" />
            <Bar className="h-9 w-28 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex min-h-36 flex-col justify-between rounded-2xl bg-card p-5 shadow-paper ring-1 ring-foreground/[0.06]">
              <Bar className="h-2.5 w-16" />
              <Bar className="h-9 w-20" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-24 flex flex-col gap-8">
        <span aria-hidden className="hairline" />
        <Bar className="h-8 w-56" />
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-4 rounded-2xl bg-card p-5 shadow-paper ring-1 ring-foreground/[0.06]">
              <Bar className="aspect-[4/3] w-full rounded-xl" />
              <Bar className="h-5 w-2/3" />
              <Bar className="h-3.5 w-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Pressroom indicator */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center print:hidden">
        <div className="flex items-center gap-3 rounded-full bg-card/90 px-4 py-2 shadow-lift ring-1 ring-foreground/[0.07] backdrop-blur-md">
          <span className="relative h-px w-14 overflow-hidden bg-rule">
            <span className="absolute inset-y-0 left-0 w-1/3 animate-ink-run bg-vermilion" />
          </span>
          <span className="eyebrow">Setting type</span>
        </div>
      </div>
    </Container>
  );
}
