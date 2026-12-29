"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useBooted } from "@/hooks/use-boot";
import { onOpenConsent, openConsent, readConsent, startAnalytics } from "@/lib/consent";
import { cn } from "@/lib/utils";

const ConsentCard = dynamic(() => import("./consent-card"), { ssr: false });

/**
 * Counts the visit, then asks whether more than that is all right. Someone who has answered never
 * sees the question again (for about six months), and the card isn't even downloaded for them.
 */
export function Consent() {
  const booted = useBooted();
  const [wanted, setWanted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => {
      setWanted(true);
      setOpen(true);
    };
    return onOpenConsent(show);
  }, []);

  // At once, so a short visit counts too.
  useEffect(() => startAnalytics(readConsent()), []);

  useEffect(() => {
    if (!booted || readConsent()) return;
    // Let the page arrive first.
    const timer = window.setTimeout(openConsent, 1600);
    return () => window.clearTimeout(timer);
  }, [booted]);

  return wanted && <ConsentCard open={open} onClose={() => setOpen(false)} />;
}

export function CookieChoiceButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openConsent} className={cn("link-ink cursor-pointer text-left", className)}>
      Cookie choice
    </button>
  );
}
