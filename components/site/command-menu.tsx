"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRightIcon,
  CopyIcon,
  CornerDownLeftIcon,
  FileTextIcon,
  HeartHandshakeIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  TerminalIcon,
} from "lucide-react";
import { openCredits } from "@/components/site/credits";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { brandIcons } from "@/components/site/primitives";
import { useCopy, useIsMac } from "@/hooks/use-client";
import { useThemeTransition } from "@/hooks/use-theme-transition";
import { navItems } from "@/lib/nav";
import { site, socialLinks } from "@/lib/site";

export const OPEN_COMMAND_MENU = "command-menu:open";

/** Opens the command menu from anywhere (buttons, hints, terminal). */
export function openCommandMenu() {
  window.dispatchEvent(new Event(OPEN_COMMAND_MENU));
}

export function CommandMenu({ projects = [] }: { projects?: { slug: string; title: string; category: string }[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const isMac = useIsMac();
  const { copy } = useCopy();
  const { changeTheme } = useThemeTransition();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_COMMAND_MENU, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_COMMAND_MENU, onOpen);
    };
  }, []);

  const run = useCallback((fn: () => void) => {
    setOpen(false);
    fn();
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
        className="gap-2 text-muted-foreground"
      >
        <SearchIcon />
        <span className="hidden lg:inline">Jump to</span>
        <KbdGroup className="hidden lg:inline-flex">
          <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command menu"
        description="Jump to a page or run an action"
        className="sm:max-w-lg"
      >
        <Command loop>
          <CommandInput placeholder="Where to? Try “résumé” or “dark”…" />
          <CommandList className="max-h-[min(26rem,60vh)]">
            <CommandEmpty>Nothing matches. Try a page name or “email”.</CommandEmpty>

            <CommandGroup heading="Pages">
              {navItems.map((item) => (
                <CommandItem
                  key={item.href}
                  value={`${item.label} ${item.description}`}
                  onSelect={() => run(() => router.push(item.href))}
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="truncate text-muted-foreground">{item.description}</span>
                  <CommandShortcut>
                    <CornerDownLeftIcon className="size-3.5" />
                  </CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            {projects.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Projects">
                  {projects.map((p) => (
                    <CommandItem
                      key={p.slug}
                      value={`${p.title} ${p.category} project`}
                      onSelect={() => run(() => router.push(`/works/${p.slug}`))}
                    >
                      <span className="font-medium">{p.title}</span>
                      <span className="truncate text-muted-foreground">{p.category}</span>
                      <CommandShortcut>
                        <CornerDownLeftIcon className="size-3.5" />
                      </CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}

            <CommandSeparator />

            <CommandGroup heading="Actions">
              <CommandItem value="copy email address" onSelect={() => run(() => void copy(site.email))}>
                <CopyIcon />
                Copy email address
                <CommandShortcut className="normal-case tracking-normal">{site.email}</CommandShortcut>
              </CommandItem>
              <CommandItem value="resume cv download pdf print" onSelect={() => run(() => router.push("/resume"))}>
                <FileTextIcon />
                Open résumé (printable PDF)
              </CommandItem>
              <CommandItem value="credits licences licenses libraries fonts music" onSelect={() => run(openCredits)}>
                <HeartHandshakeIcon />
                Credits and licences
              </CommandItem>
              <CommandItem value="terminal shell intermini" onSelect={() => run(() => router.push("/intermini"))}>
                <TerminalIcon />
                Open terminal mode
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Theme">
              <CommandItem value="theme light paper" onSelect={() => run(() => changeTheme("light"))}>
                <SunIcon />
                Paper (light)
              </CommandItem>
              <CommandItem value="theme dark ink" onSelect={() => run(() => changeTheme("dark"))}>
                <MoonIcon />
                Ink (dark)
              </CommandItem>
              <CommandItem value="theme system auto" onSelect={() => run(() => changeTheme("system"))}>
                <MonitorIcon />
                Match system
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Elsewhere">
              {socialLinks.map(({ key, label, href, handle }) => {
                const Icon = brandIcons[key];
                return (
                  <CommandItem
                    key={key}
                    value={`${label} ${handle}`}
                    onSelect={() => run(() => window.open(href, "_blank", "noopener,noreferrer"))}
                  >
                    <Icon className="size-4" stroke={1.75} />
                    {label}
                    <span className="text-muted-foreground">{handle}</span>
                    <CommandShortcut>
                      <ArrowUpRightIcon className="size-3.5" />
                    </CommandShortcut>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
