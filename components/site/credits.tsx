"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const OPEN_CREDITS = "credits:open";
const load = () => import("./credits-sheet");
const CreditsSheet = dynamic(load, { ssr: false });

/** Open the credits drawer from anywhere. */
export function openCredits() {
  window.dispatchEvent(new Event(OPEN_CREDITS));
}

export function CreditsButton({ className, children = "Credits and licences" }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" aria-haspopup="dialog" onPointerEnter={() => void load()} onClick={openCredits} className={cn("link-ink cursor-pointer text-left", className)}>
      {children}
    </button>
  );
}

/** Lives in the footer; the drawer itself is only downloaded when someone opens it. */
export function CreditsHost() {
  const [wanted, setWanted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => {
      setWanted(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_CREDITS, onOpen);
    return () => window.removeEventListener(OPEN_CREDITS, onOpen);
  }, []);

  return wanted && <CreditsSheet open={open} onOpenChange={setOpen} />;
}
