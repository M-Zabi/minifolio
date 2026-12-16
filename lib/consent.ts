/**
 * Permission for TinyAnalytics. It keeps a visitor id in the browser, which EU and UK rules treat
 * like a cookie, so its script is only ever added to the page after someone says yes.
 */

export type Choice = "yes" | "no";

const KEY = "zk-consent";
const SCRIPT = "https://dash.tinyanalytics.io/script.js?siteId=323";
/** Ask again after about six months. */
const LASTS = 180 * 86_400_000;

/** What the visitor decided, or null if we still need to ask. */
export function readConsent(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { choice: Choice; at: number } | null;
    if (saved && (saved.choice === "yes" || saved.choice === "no") && Date.now() - saved.at < LASTS) return saved.choice;
  } catch {}
  // A browser set to refuse tracking has already answered.
  return (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? "no" : null;
}

const isRunning = () => document.querySelector(`script[src="${SCRIPT}"]`) !== null;

export function startAnalytics() {
  if (isRunning()) return;
  const script = document.createElement("script");
  script.src = SCRIPT;
  script.defer = true;
  document.head.append(script);
}

/** Removes everything TinyAnalytics keeps in this browser. */
function forgetVisitor() {
  for (const key of Object.keys(localStorage)) if (key.startsWith("tinyanalytics")) localStorage.removeItem(key);
}

export function saveConsent(choice: Choice) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
    if (choice === "no") forgetVisitor();
  } catch {}
  if (choice === "yes") startAnalytics();
}

/** Whether saying no now needs a reload, because the script is already running on this page. */
export const needsReload = (choice: Choice) => choice === "no" && isRunning();

const OPEN = "consent:open";
/** Ask again, from a "Cookie choice" link. */
export const openConsent = () => window.dispatchEvent(new Event(OPEN));
export function onOpenConsent(handler: () => void) {
  window.addEventListener(OPEN, handler);
  return () => window.removeEventListener(OPEN, handler);
}
