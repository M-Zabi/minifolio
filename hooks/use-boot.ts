"use client";

import { useSyncExternalStore } from "react";
import { BOOT_ATTR, BOOT_EVENT, BOOT_STORAGE_KEY } from "@/lib/boot";

function subscribe(notify: () => void) {
  window.addEventListener(BOOT_EVENT, notify);
  return () => window.removeEventListener(BOOT_EVENT, notify);
}

/** True once the boot sequence has finished (or never ran). Entrance animations wait for this. */
export function useBooted() {
  return useSyncExternalStore(
    subscribe,
    () => !document.documentElement.hasAttribute(BOOT_ATTR),
    () => true
  );
}

/** Called by the boot loader as its curtain lifts. */
export function finishBoot() {
  try {
    sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
  } catch {}
  document.documentElement.removeAttribute(BOOT_ATTR);
  window.dispatchEvent(new Event(BOOT_EVENT));
}
