/**
 * What TinyAnalytics may do on this visit.
 *
 * Every visit is counted. TinyAnalytics tells visitors apart on its own server, from a scrambled
 * mix of address and browser name, so counting needs no cookie and nothing kept in the browser.
 * What people click, copy and read is only recorded after "Accept all", and so is the id its
 * script writes to the browser, which EU and UK rules treat like a cookie.
 */

/** "none" is the Decline button this card used to have. It still means what it said. */
type Answer = "all" | "essential" | "none";
export type Choice = Exclude<Answer, "none">;

const KEY = "zk-consent";
const SCRIPT = "https://dash.tinyanalytics.io/script.js?siteId=323";
/** Ask again after about six months. */
const LASTS = 180 * 86_400_000;
/** How earlier versions of this file wrote the answers down. */
const EARLIER: Record<string, Answer> = { yes: "all", no: "none" };

/** What the visitor decided, or null if we still need to ask. */
export function readConsent(): Answer | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { choice: string; at: number } | null;
    if (saved && Date.now() - saved.at < LASTS) {
      const answer = EARLIER[saved.choice] ?? saved.choice;
      if (answer === "all" || answer === "essential" || answer === "none") return answer;
    }
  } catch {}
  // A browser set to refuse tracking has already answered.
  return (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? "essential" : null;
}

const VISITS = ["auto-pageview", "track-spa"];
const DETAILS = ["track-clicks", "track-copy", "track-forms", "track-outbound", "track-downloads", "track-engagement"];

/** What the scripts on this page are recording already. */
const running = { visits: false, details: false };

/** Removes everything TinyAnalytics keeps in this browser. */
function forgetVisitor() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith("tinyanalytics")) localStorage.removeItem(key);
  } catch {}
}

/** Adds the script with only the parts that are allowed and not running yet, so no visit counts twice. */
function load(details: boolean) {
  // Trying the site out on this machine isn't a visit.
  if (/^(localhost|127\.|\[::1\])/.test(window.location.hostname)) return;
  const off = [...(running.visits ? VISITS : []), ...(details ? [] : DETAILS)];
  if (running.visits && (!details || running.details)) return;

  const script = document.createElement("script");
  script.src = SCRIPT;
  script.async = true;
  for (const part of off) script.setAttribute(`data-${part}`, "false");
  // It writes its id as it starts, whether or not anything uses it.
  if (!details) script.onload = () => !running.details && forgetVisitor();
  document.head.append(script);
  running.visits = true;
  running.details ||= details;
}

/** Counts this visit, and records the rest if that was agreed to. */
export function startAnalytics(answer: Answer | null) {
  if (answer !== "none") load(answer === "all");
}

export function saveConsent(choice: Choice) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {}
  if (choice === "essential") forgetVisitor();
  startAnalytics(choice);
}

/** Whether this choice needs a reload, because more than it allows is already running on this page. */
export const needsReload = (choice: Choice) => choice === "essential" && running.details;

const OPEN = "consent:open";
/** Ask again, from a "Cookie choice" link. */
export const openConsent = () => window.dispatchEvent(new Event(OPEN));
export function onOpenConsent(handler: () => void) {
  window.addEventListener(OPEN, handler);
  return () => window.removeEventListener(OPEN, handler);
}
