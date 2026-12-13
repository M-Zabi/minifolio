"use client";

import dynamic from "next/dynamic";

function Bar({ className }: { className: string }) {
  return <span aria-hidden className={`skeleton block rounded-lg ${className}`} />;
}

/** Form-shaped placeholder while the (client-only) form loads its saved draft. */
function FormSkeleton() {
  return (
    <div className="rounded-2xl bg-card shadow-paper ring-1 ring-foreground/[0.07]" aria-busy="true">
      <p role="status" className="sr-only">
        Loading the contact form
      </p>
      <div className="flex items-center justify-between border-b border-rule px-8 py-4">
        <Bar className="h-2.5 w-24" />
        <Bar className="h-2 w-20" />
      </div>
      <div className="flex flex-col gap-5 px-8 py-10">
        <Bar className="h-7 w-[92%]" />
        <Bar className="h-7 w-[78%]" />
        <Bar className="h-7 w-[60%]" />
        <Bar className="mt-6 h-40 w-full rounded-xl" />
      </div>
      <div className="flex items-center justify-between border-t border-rule px-8 py-5">
        <Bar className="h-3 w-40" />
        <Bar className="h-9 w-40" />
      </div>
    </div>
  );
}

/** Client-only so the saved draft can be restored without a hydration mismatch. */
export const ContactFormLoader = dynamic(() => import("./contact-form"), {
  ssr: false,
  loading: FormSkeleton,
});
