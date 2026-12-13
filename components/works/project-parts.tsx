"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { PlusIcon, ShieldCheckIcon, TriangleAlertIcon } from "lucide-react";
import { Tile } from "@/components/home/tile";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useBooted } from "@/hooks/use-boot";
import { cn } from "@/lib/utils";
import type { WorkItem } from "@/types/content";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The system as a left-to-right flow: a rail draws across, each part lights up in turn,
 * and a packet travels the rail while it is on screen.
 */
export function ArchitectureFlow({ nodes, accent }: { nodes: WorkItem["architecture"]; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const booted = useBooted();
  const seenRaw = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const live = useInView(ref);
  const reduce = useReducedMotion();
  const seen = seenRaw && booted;

  return (
    <div ref={ref} className="relative" style={{ "--accent": accent, "--n": nodes.length } as CSSProperties}>
      {/* rails: vertical on small screens, horizontal on large */}
      <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-rule lg:hidden" />
      <motion.span
        aria-hidden
        className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-[var(--accent)] lg:hidden"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: seen ? 1 : 0 }}
        transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
      />
      <div aria-hidden className="@container absolute top-[7px] right-0 left-0 hidden h-px lg:block">
        <span className="absolute inset-0 bg-rule" />
        <motion.span
          className="absolute inset-0 origin-left bg-[var(--accent)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: seen ? 1 : 0 }}
          transition={{ duration: 1.6, ease: EASE_OUT_EXPO }}
        />
        {!reduce && seen && (
          <span
            className="absolute -top-[3px] left-0 h-[7px] w-10 rounded-full bg-[linear-gradient(to_right,transparent,var(--accent))] animate-[packet_3.2s_cubic-bezier(0.65,0,0.35,1)_1.6s_infinite]"
            style={{ animationPlayState: live ? "running" : "paused" }}
          />
        )}
      </div>

      <ol className="relative grid gap-5 pl-9 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:gap-4 lg:pl-0">
        {nodes.map((node, i) => (
          <motion.li
            key={node.label}
            className="relative lg:pt-9"
            initial={{ opacity: 0, y: 16 }}
            animate={seen ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.15 + i * 0.12 }}
          >
            <motion.span
              aria-hidden
              className="absolute top-1 -left-9 grid size-[15px] place-items-center rounded-full border-2 border-[var(--accent)] bg-background lg:top-0 lg:left-0"
              initial={{ scale: 0.6 }}
              animate={seen ? { scale: 1 } : undefined}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.3 + i * 0.14 }}
            >
              <motion.span
                className="size-[5px] rounded-full bg-[var(--accent)]"
                initial={{ opacity: 0 }}
                animate={seen ? { opacity: 1 } : undefined}
                transition={{ duration: 0.4, delay: 0.5 + i * 0.14 }}
              />
            </motion.span>
            <div className="flex h-full flex-col gap-2 rounded-2xl bg-card p-5 shadow-paper ring-1 ring-foreground/[0.07]">
              <span className="font-serif text-sm text-muted-foreground italic numerals">{pad(i + 1)}</span>
              <h3 className="font-medium leading-snug">{node.label}</h3>
              <p className="text-sm text-pretty text-muted-foreground">{node.detail}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/** Risks taken seriously, each with the safeguard that answered it. */
export function CareRegister({ items, accent }: { items: WorkItem["care"]; accent: string }) {
  return (
    <ol className="grid gap-3 md:grid-cols-2" style={{ "--accent": accent } as CSSProperties}>
      {items.map((item, i) => (
        <li key={item.risk} className="flex">
          <Tile order={i} className="w-full gap-0 p-0">
            <div className="flex items-start gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
              <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col gap-1">
                <span className="eyebrow">Risk {pad(i + 1)}</span>
                <p className="text-pretty text-muted-foreground">{item.risk}</p>
              </div>
            </div>
            <div className="relative mx-5 border-t border-dashed border-rule sm:mx-6">
              <span aria-hidden className="absolute -top-[5px] left-0 size-[9px] rounded-full border border-rule bg-card" />
            </div>
            <div className="flex items-start gap-3 p-5 pt-4 sm:p-6 sm:pt-4">
              <ShieldCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-[color-mix(in_oklch,var(--accent)_70%,var(--foreground))]" />
              <div className="flex flex-col gap-1">
                <span className="eyebrow text-[color-mix(in_oklch,var(--accent)_70%,var(--foreground))]">Safeguard</span>
                <p className="text-pretty">{item.safeguard}</p>
              </div>
            </div>
          </Tile>
        </li>
      ))}
    </ol>
  );
}

/** The skills a project levelled up, unlocking one after another like achievements. */
export function SkillsUnlocked({ skills, accent }: { skills: string[]; accent: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const booted = useBooted();
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" }) && booted;

  return (
    <ul ref={ref} className="flex flex-wrap gap-2" style={{ "--accent": accent } as CSSProperties} aria-label="Skills unlocked">
      {skills.map((skill, i) => (
        <motion.li
          key={skill}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-card pr-4 pl-1.5 text-sm shadow-paper ring-1 ring-foreground/[0.07]"
          initial={{ opacity: 0, scale: 0.85, y: 8 }}
          animate={seen ? { opacity: 1, scale: 1, y: 0 } : undefined}
          transition={{ type: "spring", stiffness: 420, damping: 26, delay: 0.1 + i * 0.09 }}
        >
          <span className="grid size-7 place-items-center rounded-full bg-[color-mix(in_oklch,var(--accent)_16%,transparent)] text-[color-mix(in_oklch,var(--accent)_70%,var(--foreground))]">
            <PlusIcon className="size-3.5" strokeWidth={2.4} aria-hidden />
          </span>
          {skill}
        </motion.li>
      ))}
    </ul>
  );
}

/** Large serif numerals and a short lesson; the reflective half of each project. */
export function LessonTiles({ lessons }: { lessons: WorkItem["lessons"] }) {
  return (
    <div className={cn("grid gap-3", lessons.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
      {lessons.map((l, i) => (
        <Tile key={l.title} order={i} className="gap-4 p-6 md:p-7">
          <span className="font-serif text-4xl leading-none text-vermilion italic numerals">{pad(i + 1)}</span>
          <h3 className="font-serif text-[1.5rem] leading-tight text-balance">{l.title}</h3>
          <p className="text-pretty text-muted-foreground">{l.body}</p>
        </Tile>
      ))}
    </div>
  );
}
