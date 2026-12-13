/** Attribute set on <html> by the inline head script during a first visit's boot sequence. */
export const BOOT_ATTR = "data-boot";
export const BOOT_EVENT = "zk:booted";
export const BOOT_STORAGE_KEY = "zk-booted";

/**
 * Runs before first paint (inlined in <head>): flags a boot only on the first
 * visit of a session, and never for visitors who prefer reduced motion.
 */
export const bootScript = `(function(){try{if(sessionStorage.getItem("${BOOT_STORAGE_KEY}"))return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.setAttribute("${BOOT_ATTR}","")}catch(e){}})();`;
