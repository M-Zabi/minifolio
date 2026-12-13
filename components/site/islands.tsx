"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ProofTick } from "@/components/motion/proof-mark";
import { useCopy, useNow } from "@/hooks/use-client";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Current time in the owner's city. Renders a stable placeholder until hydrated. */
export function LocalTime({ className }: { className?: string }) {
  const now = useNow(1000 * 15);
  return (
    <time className={cn("numerals", className)} suppressHydrationWarning>
      {now ? timeFormat.format(now) : "--:--"}
    </time>
  );
}

/** Icon button that copies the email address and confirms with a proof-mark tick. */
export function CopyEmailButton({ className, label = "Copy email address" }: { className?: string; label?: string }) {
  const { copied, copy } = useCopy();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("relative", className)}
          onClick={() => void copy(site.email)}
          aria-label={copied ? "Email copied" : label}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {copied ? (
              <motion.span key="tick" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                <ProofTick />
              </motion.span>
            ) : (
              <motion.span key="copy" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                <CopyIcon />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{copied ? "Copied" : "Copy email"}</TooltipContent>
    </Tooltip>
  );
}

export function BackToTop() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      Back to top
      <ArrowUpIcon data-icon="inline-end" />
    </Button>
  );
}
