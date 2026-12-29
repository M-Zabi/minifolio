"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRightIcon, MailIcon, MenuIcon } from "lucide-react";
import { AssistantHost } from "@/components/assistant/assistant-host";
import { Button } from "@/components/ui/button";
import { ContactLink, ContactSheet, openContactSheet } from "@/components/contact/contact-sheet";
import { PaperSheet, SheetItem } from "@/components/site/paper-sheet";
import { CommandMenu } from "@/components/site/command-menu";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { brandIcons, StatusDot, Wordmark } from "@/components/site/primitives";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { isActivePath, navItems } from "@/lib/nav";
import { site, socialLinks } from "@/lib/site";
import { cn } from "@/lib/utils";

const primaryNav = navItems.filter((item) => item.primary);

function DesktopNav({ pathname }: { pathname: string }) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <ul className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
      {primaryNav.map(({ href, label }) => {
        const active = isActivePath(pathname, href);
        return (
          <li key={href} className="relative">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              onMouseEnter={() => setHovered(href)}
              onFocus={() => setHovered(href)}
              className={cn(
                "relative block rounded-lg px-3 py-1.5 text-sm transition-colors duration-200",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {hovered === href && (
                <motion.span
                  layoutId="nav-hover"
                  className="absolute inset-0 rounded-lg bg-muted"
                  transition={{ type: "spring", stiffness: 520, damping: 42 }}
                />
              )}
              <span className="relative">{label}</span>
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-vermilion"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuIcon />
      </Button>
      <PaperSheet
        open={open}
        onOpenChange={setOpen}
        size="sm"
        eyebrow={
          <span className="flex items-center gap-2">
            <StatusDot active={site.availability.open} />
            {site.availability.label}
          </span>
        }
        title={
          <>
            Where <span className="italic">to?</span>
          </>
        }
        footer={
          <>
            <div className="flex gap-1">
              {socialLinks.map(({ key, label, href }) => {
                const Icon = brandIcons[key];
                return (
                  <Button key={key} variant="ghost" size="icon" asChild className="rounded-full">
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                      <Icon className="size-4" stroke={1.75} />
                    </a>
                  </Button>
                );
              })}
            </div>
            <Button
              onClick={() => {
                setOpen(false);
                window.setTimeout(openContactSheet, 320);
              }}
            >
              <MailIcon data-icon="inline-start" />
              Write to me
            </Button>
          </>
        }
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {navItems.map(({ href, label, description }, i) => {
            const active = isActivePath(pathname, href);
            return (
              <SheetItem key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="group flex items-baseline gap-4 border-b border-rule py-3.5"
                >
                  <span className="w-6 font-serif text-xs text-muted-foreground italic numerals">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span
                      className={cn(
                        "font-serif text-[1.75rem] leading-none tracking-tight transition-colors",
                        active ? "text-vermilion italic" : "group-hover:text-vermilion"
                      )}
                    >
                      {label}
                    </span>
                    <span className="text-xs text-muted-foreground">{description}</span>
                  </span>
                  <ArrowUpRightIcon className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              </SheetItem>
            );
          })}
        </nav>
      </PaperSheet>
    </>
  );
}

export type ProjectLink = { slug: string; title: string; category: string };

export function Header({ projects = [] }: { projects?: ProjectLink[] }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    setHidden(y > previous && y > 320);
  });

  return (
    <motion.header
      id="site-header"
      className="fixed inset-x-0 top-0 z-50 px-2 pt-3 md:px-3 md:pt-4 print:hidden"
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: hidden ? "-120%" : 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
    >
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex h-14 max-w-[calc(88rem-1.5rem)] items-center justify-between gap-2 rounded-2xl border pr-2 pl-4 transition-[background-color,border-color,box-shadow] duration-500 md:pr-3 md:pl-[calc(1.25rem-1px)] lg:pr-5 lg:pl-[calc(1.75rem-1px)]",
          scrolled
            ? "border-border/80 bg-background/80 shadow-paper backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-transparent"
        )}
      >
        <Wordmark />
        <DesktopNav pathname={pathname} />
        <div className="flex items-center gap-0.5">
          <CommandMenu projects={projects} />
          <ThemeToggle />
          <Button asChild size="sm" className="ml-1 hidden sm:inline-flex">
            <ContactLink>
              Contact
              <ArrowUpRightIcon data-icon="inline-end" />
            </ContactLink>
          </Button>
          <MobileNav pathname={pathname} />
        </div>
      </nav>
      <ContactSheet />
      <AssistantHost />
    </motion.header>
  );
}
