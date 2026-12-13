"use client";

import { useEffect, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, motion, useDragControls, type PanInfo, type Variants } from "motion/react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { useIsDesktop } from "@/hooks/use-client";
import { cn } from "@/lib/utils";

/** Critically damped: settles fast with no bounce. */
const SPRING = { type: "spring", stiffness: 380, damping: 40, mass: 0.9 } as const;

const WIDTHS = {
  sm: "sm:w-[min(26rem,calc(100vw-1.5rem))]",
  md: "sm:w-[min(34rem,calc(100vw-1.5rem))]",
  lg: "sm:w-[min(44rem,calc(100vw-1.5rem))]",
  xl: "sm:w-[min(60rem,calc(100vw-1.5rem))]",
} as const;

const body: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
};

/** Wrap sheet content blocks in this so they cascade in after the sheet lands. */
export function SheetItem({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
}

type PaperSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: string;
  side?: "right" | "left";
  size?: keyof typeof WIDTHS;
  tone?: "paper" | "ink";
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

/**
 * High-fidelity sheet on Radix Dialog (the Nova sheet's primitive), animated with Motion.
 * Desktop: a floating side panel. Mobile: a bottom sheet you can drag away.
 * While open, the page underneath eases back (see `html[data-sheet]` in globals.css).
 */
export function PaperSheet({
  open,
  onOpenChange,
  title,
  eyebrow,
  description,
  side = "right",
  size = "md",
  tone = "paper",
  footer,
  children,
  className,
}: PaperSheetProps) {
  const desktop = useIsDesktop();
  const drag = useDragControls();

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.setProperty("--sheet-origin-y", `${window.scrollY + window.innerHeight / 2}px`);
    root.setAttribute("data-sheet", "");
    return () => root.removeAttribute("data-sheet");
  }, [open]);

  const offscreen = desktop ? { x: side === "right" ? "105%" : "-105%" } : { y: "100%" };
  const onscreen = desktop ? { x: 0 } : { y: 0 };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onOpenChange(false);
  };

  const ink = tone === "ink";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[80] bg-[oklch(0.1_0_0/0.38)] backdrop-blur-[3px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount>
              <motion.div
                initial={offscreen}
                animate={onscreen}
                exit={offscreen}
                transition={SPRING}
                {...(!desktop && {
                  drag: "y" as const,
                  dragListener: false,
                  dragControls: drag,
                  dragConstraints: { top: 0, bottom: 0 },
                  dragElastic: { top: 0, bottom: 0.7 },
                  onDragEnd,
                })}
                className={cn(
                  "fixed z-[90] flex flex-col overflow-hidden outline-none",
                  "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl",
                  "sm:inset-x-auto sm:top-3 sm:bottom-3 sm:max-h-none sm:rounded-2xl",
                  side === "right" ? "sm:right-3" : "sm:left-3",
                  WIDTHS[size],
                  ink ? "bg-ink-surface text-ink-surface-foreground" : "bg-card text-card-foreground",
                  "shadow-sheet ring-1 ring-foreground/[0.08]",
                  className
                )}
              >
                {/* crop marks */}
                {["top-3 left-3 border-t border-l", "top-3 right-3 border-t border-r", "bottom-3 left-3 border-b border-l", "right-3 bottom-3 border-r border-b"].map((c) => (
                  <span key={c} aria-hidden className={cn("pointer-events-none absolute z-10 hidden size-3 sm:block", ink ? "border-[oklch(1_0_0/0.2)]" : "border-rule", c)} />
                ))}

                {/* Header */}
                <div
                  className="relative shrink-0 touch-none px-6 pt-3 sm:touch-auto sm:px-8 sm:pt-7"
                  onPointerDown={(e) => {
                    if (!desktop) drag.start(e);
                  }}
                >
                  <div aria-hidden className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-foreground/15 sm:hidden" />
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-col gap-2">
                      {eyebrow && <p className={cn("eyebrow", ink && "text-[oklch(0.93_0_0/0.6)]")}>{eyebrow}</p>}
                      <DialogPrimitive.Title className="font-serif text-[clamp(1.625rem,1.3rem+1vw,2.25rem)] leading-[1.1] font-normal tracking-tight">
                        {title}
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Description className={description ? "text-sm text-muted-foreground" : "sr-only"}>
                        {description ?? "Details"}
                      </DialogPrimitive.Description>
                    </div>
                    <DialogPrimitive.Close asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Close"
                        className={cn("-mt-1 -mr-2 shrink-0 rounded-full", ink && "text-inherit hover:bg-[oklch(1_0_0/0.1)] hover:text-inherit")}
                      >
                        <XIcon />
                      </Button>
                    </DialogPrimitive.Close>
                  </div>
                  <motion.span
                    aria-hidden
                    className={cn("mt-5 block h-px origin-left", ink ? "bg-[oklch(1_0_0/0.12)]" : "bg-rule")}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.12 }}
                  />
                </div>

                {/* Body */}
                <motion.div
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8 sm:py-8"
                  variants={body}
                  initial="hidden"
                  animate="show"
                >
                  {children}
                </motion.div>

                {/* Footer */}
                {footer && (
                  <motion.div
                    className={cn(
                      "flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-6 py-4 sm:px-8",
                      ink ? "border-[oklch(1_0_0/0.12)]" : "border-rule"
                    )}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.3 }}
                  >
                    {footer}
                  </motion.div>
                )}
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
