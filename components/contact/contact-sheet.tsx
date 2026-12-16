"use client";

import { useEffect, useState, type ComponentProps, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactFormLoader } from "@/components/contact/contact-form-loader";
import { CopyEmailButton, LocalTime } from "@/components/site/islands";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { brandIcons, StatusDot } from "@/components/site/primitives";
import { site, socialLinks } from "@/lib/site";

const OPEN_CONTACT_SHEET = "contact-sheet:open";

/** Open the contact sheet from anywhere. */
export function openContactSheet() {
  window.dispatchEvent(new Event(OPEN_CONTACT_SHEET));
}

/**
 * A real link to /contact (middle-click, new tab and no-JS all still work),
 * but a plain click opens the contact sheet over the current page instead.
 */
export function ContactLink({ onClick, ...props }: Omit<ComponentProps<typeof Link>, "href">) {
  const pathname = usePathname();
  return (
    <Link
      href="/contact"
      data-no-progress
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || pathname === "/contact") return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openContactSheet();
      }}
      {...props}
    />
  );
}

export function ContactSheet() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_CONTACT_SHEET, onOpen);
    return () => window.removeEventListener(OPEN_CONTACT_SHEET, onOpen);
  }, []);

  return (
    <PaperSheet
      open={open}
      onOpenChange={setOpen}
      size="lg"
      eyebrow={
        <span className="flex items-center gap-2">
          <StatusDot active={site.availability.open} />
          {site.availability.label}
        </span>
      }
      title={
        <>
          Let’s <span className="italic">talk</span>
          <span className="text-vermilion">.</span>
        </>
      }
      description="Replies within two working days."
    >
      <div className="flex flex-col gap-8">
        <SheetItem className="flex flex-wrap items-center justify-between gap-3">
          <a href={`mailto:${site.email}`} className="group/mail inline-flex items-baseline gap-2 font-serif text-xl tracking-tight sm:text-2xl">
            <span className="link-ink">{site.email}</span>
            <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform duration-300 ease-out-expo group-hover/mail:translate-x-0.5 group-hover/mail:-translate-y-0.5" />
          </a>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            It’s <LocalTime className="text-foreground" /> in {site.location.city}
            <CopyEmailButton />
          </span>
        </SheetItem>

        <SheetItem>
          <ContactFormLoader bare onLeave={() => setOpen(false)} />
        </SheetItem>

        <SheetItem className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6">
          <ul className="flex items-center gap-1">
            {socialLinks.map(({ key, label, href }) => {
              const Icon = brandIcons[key];
              return (
                <li key={key}>
                  <Button variant="ghost" size="icon" asChild className="rounded-full">
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                      <Icon className="size-4" stroke={1.6} />
                    </a>
                  </Button>
                </li>
              );
            })}
          </ul>
          <Link href="/contact" onClick={() => setOpen(false)} className="link-ink text-sm">
            Open the full contact page
          </Link>
        </SheetItem>
      </div>
    </PaperSheet>
  );
}
