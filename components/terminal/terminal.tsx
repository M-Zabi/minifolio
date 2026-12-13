"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { navItems } from "@/lib/nav";
import { resume, yearsOfExperience } from "@/lib/resume";
import { site, socialLinks } from "@/lib/site";

const USER = site.name.toLowerCase();
const PROMPT_HOST = `${USER}@intermini`;

type Line = { id: number; kind: "input" | "output"; content: ReactNode };

const PAGES: Record<string, string> = Object.fromEntries(
  navItems
    .filter((n) => n.href !== "/intermini")
    .flatMap((n) => {
      const key = n.href === "/" ? "home" : n.href.slice(1);
      const aliases = [key, n.label.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")];
      return aliases.map((a) => [a, n.href] as const);
    })
);

const COMMANDS: Record<string, string> = {
  help: "List commands",
  ls: "List pages",
  cd: "Go to a page, e.g. cd resume",
  whoami: "Who runs this place",
  resume: "Résumé summary (add --open to view)",
  email: "Copy my email address",
  socials: "Where else to find me",
  date: `Local time in ${site.location.city}`,
  theme: "theme light | dark | system",
  history: "Commands you have run",
  clear: "Clear the screen (Ctrl+L)",
  exit: "Back to the site",
};

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.location.timeZone,
  dateStyle: "full",
  timeStyle: "short",
});

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-[oklch(0.7_0_0)]">{children}</span>;
}

function Accent({ children }: { children: ReactNode }) {
  return <span className="text-[oklch(0.72_0.16_36)]">{children}</span>;
}

function Table({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-6 gap-y-0.5">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <Accent>{k}</Accent>
          <Muted>{v}</Muted>
        </div>
      ))}
    </div>
  );
}

function Prompt() {
  return (
    <span className="shrink-0 select-none">
      <Accent>{PROMPT_HOST}</Accent>
      <Muted> ~ </Muted>
      <span className="text-[oklch(0.94_0_0)]">$</span>{" "}
    </span>
  );
}

const WELCOME = (
  <div className="flex flex-col gap-1">
    <p>
      Welcome to <Accent>intermini</Accent>, a small shell for {site.name}&apos;s site.
    </p>
    <Muted>
      Type <Accent>help</Accent> to see what it can do. Tab completes, ↑ ↓ walk your history.
    </Muted>
  </div>
);

export function Terminal() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: "output", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const print = (content: ReactNode) => setLines((l) => [...l, { id: nextId.current++, kind: "output", content }]);

  function run(raw: string) {
    const line = raw.trim();
    setLines((l) => [...l, { id: nextId.current++, kind: "input", content: line }]);
    if (!line) return;
    setHistory((h) => [...h, line]);
    const [cmd = "", ...args] = line.split(/\s+/);
    const name = cmd.toLowerCase();
    const arg = args.join(" ").toLowerCase();

    switch (name) {
      case "help":
        print(<Table rows={Object.entries(COMMANDS)} />);
        break;
      case "ls":
        print(
          <Table
            rows={navItems
              .filter((n) => n.href !== "/intermini")
              .map((n) => [n.href === "/" ? "home" : n.href.slice(1), n.description])}
          />
        );
        break;
      case "cd":
      case "open": {
        const target = arg.replace(/^\/+/, "") || "home";
        const href = target === "~" ? "/" : PAGES[target];
        if (href) {
          print(<Muted>→ opening {href}</Muted>);
          router.push(href);
        } else print(<span>cd: no such page: {arg}. Try <Accent>ls</Accent>.</span>);
        break;
      }
      case "whoami":
        print(
          <div className="flex flex-col gap-1">
            <p>
              <Accent>{site.name}</Accent>, {resume.basics.label.toLowerCase()} in {site.location.city}.
            </p>
            <Muted>
              {yearsOfExperience()}+ years · {site.availability.label.toLowerCase()}
            </Muted>
          </div>
        );
        break;
      case "resume":
        if (arg.includes("--open")) {
          router.push("/resume");
          break;
        }
        print(
          <div className="flex flex-col gap-2">
            <Muted>{resume.basics.summary}</Muted>
            <Table rows={resume.work.map((w) => [w.company, `${w.role} (${w.start} → ${w.end ?? "now"})`])} />
            <Muted>
              Full version: <Accent>resume --open</Accent>
            </Muted>
          </div>
        );
        break;
      case "email":
        void navigator.clipboard
          ?.writeText(site.email)
          .then(() => print(<span>Copied <Accent>{site.email}</Accent> to your clipboard.</span>))
          .catch(() => print(<span>{site.email}</span>));
        break;
      case "socials":
        print(<Table rows={socialLinks.map((s) => [s.label.toLowerCase(), s.href])} />);
        break;
      case "date":
        print(<span>{timeFormat.format(new Date())} ({site.location.timeZoneLabel})</span>);
        break;
      case "theme":
        if (arg === "light" || arg === "dark" || arg === "system") {
          setTheme(arg);
          print(<Muted>theme set to {arg}. (This window stays dark. It&apos;s a terminal.)</Muted>);
        } else print(<Muted>usage: theme light | dark | system</Muted>);
        break;
      case "history":
        print(<Table rows={[...history, line].map((h, i) => [String(i + 1).padStart(3, " "), h])} />);
        break;
      case "clear":
        setLines([]);
        break;
      case "exit":
        router.push("/");
        break;
      case "sudo":
        print(<Muted>Permission granted to nothing. Nice try though.</Muted>);
        break;
      default:
        print(
          <span>
            {name}: command not found. Type <Accent>help</Accent>.
          </span>
        );
    }
  }

  function complete() {
    const parts = input.split(/\s+/);
    if (parts.length <= 1) {
      const matches = Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0] ?? ""));
      if (matches.length === 1) setInput(`${matches[0]} `);
      else if (matches.length > 1) print(<Muted>{matches.join("   ")}</Muted>);
      return;
    }
    if (parts[0] === "cd" || parts[0] === "open") {
      const partial = parts[1] ?? "";
      const matches = Object.keys(PAGES).filter((p) => p.startsWith(partial));
      if (matches.length === 1) setInput(`${parts[0]} ${matches[0]}`);
      else if (matches.length > 1) print(<Muted>{matches.join("   ")}</Muted>);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      run(input);
      setInput("");
      setCursor(null);
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(history[next] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cursor === null) return;
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(null);
        setInput("");
      } else {
        setCursor(next);
        setInput(history[next] ?? "");
      }
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  }

  return (
    <div
      className="flex min-h-0 flex-1 cursor-text flex-col overflow-y-auto p-5 font-mono text-[0.8125rem] leading-relaxed text-[oklch(0.94_0_0)] md:p-7"
      onClick={() => inputRef.current?.focus()}
      role="log"
      aria-live="polite"
      aria-label="Terminal output"
    >
      {lines.map((line) => (
        <motion.div
          key={line.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="mb-2 break-words whitespace-pre-wrap"
        >
          {line.kind === "input" ? (
            <p className="flex flex-wrap">
              <Prompt />
              <span>{line.content}</span>
            </p>
          ) : (
            line.content
          )}
        </motion.div>
      ))}
      <label className="flex items-center">
        <Prompt />
        <span className="sr-only">Command</span>
        <span className="relative flex-1">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full bg-transparent caret-transparent outline-none"
          />
          <span aria-hidden className="pointer-events-none absolute top-0 left-0 whitespace-pre">
            <span className="invisible">{input}</span>
            <span className="inline-block h-[1.15em] w-[0.6em] translate-y-[0.2em] animate-blink bg-[oklch(0.72_0.16_36)]" />
          </span>
        </span>
      </label>
      <div ref={endRef} />
    </div>
  );
}
