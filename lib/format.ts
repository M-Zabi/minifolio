const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function parseYearMonth(value: string) {
  const [y, m = "1", d = "1"] = value.split("-");
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
}

/** A bare year ("2019") carries no month: format and measure it as a year. */
function isYearOnly(value: string) {
  return /^\d{4}$/.test(value);
}

/** "2023-03" -> "Mar 2023"; "2019" -> "2019" */
export function formatYearMonth(value: string) {
  return isYearOnly(value) ? value : monthYear.format(parseYearMonth(value));
}

/** "2023-03", undefined -> "Mar 2023 – Present"; "2019", "2020" -> "2019 – 2020" */
export function formatRange(start: string, end?: string) {
  // A role that began and ended in the same period reads as that period, not "2020 – 2020".
  if (end === start) return formatYearMonth(start);
  return `${formatYearMonth(start)} – ${end ? formatYearMonth(end) : "Present"}`;
}

/** Human duration between two year-months, e.g. "2 yrs 1 mo". Year-only input gives whole years. */
export function formatDuration(start: string, end?: string, now = new Date()) {
  if (isYearOnly(start) && (!end || isYearOnly(end))) {
    const years = Math.max(1, (end ? Number(end) : now.getFullYear()) - Number(start));
    return `${years} yr${years > 1 ? "s" : ""}`;
  }
  const a = parseYearMonth(start);
  const b = end ? parseYearMonth(end) : now;
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) + 1;
  months = Math.max(1, months);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? "s" : ""}`);
  return parts.join(" ");
}

/** "2024-06-01" -> "1 June 2024" */
export function formatDate(value: string) {
  if (!value) return "";
  const date = parseYearMonth(value);
  return Number.isNaN(date.getTime()) ? value : longDate.format(date);
}

export function readingMinutes(text: string) {
  const plain = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

const ROMAN: [number, string][] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** 2026 -> "MMXXVI" */
export function toRoman(value: number) {
  let n = Math.max(0, Math.floor(value));
  let out = "";
  for (const [v, s] of ROMAN) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

/** "Where I am now" -> "where-i-am-now" (stable heading anchors). */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** 83.4 → "1:23" */
export function clock(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** 83.4 → "1 minute 23 seconds", for screen readers. */
export function spokenClock(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(s / 60);
  const rest = `${s % 60} second${s % 60 === 1 ? "" : "s"}`;
  return minutes ? `${minutes} minute${minutes === 1 ? "" : "s"} ${rest}` : rest;
}

/** Where a work was made, as a label and a value. Two values of `company` name no company. */
export function madeBy(company: string) {
  if (company === "Independent") return { label: "Made as", value: "An independent product" };
  if (company === "In-house") return { label: "Made as", value: "An in-house tool" };
  return { label: "Built at", value: company };
}
