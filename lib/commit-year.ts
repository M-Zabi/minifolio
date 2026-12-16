/**
 * One working year on Zabi's company GitHub account, read square by square from a screenshot of
 * its contribution calendar. The colours are exact; the calendar doesn't say how many
 * contributions each day had, so nothing here claims to know.
 *
 * The site shows it undated, by week and weekday. START only lines the squares up with real weekdays.
 * To show a newer year, replace START, TOTAL and WEEKS together.
 */

/** The first square: always a Sunday. */
const START = "2021-08-22";
const TOTAL = 1066;

/** One group per week, Sunday to Saturday: 0 is an empty day, 4 the busiest. */
const WEEKS = [
  "0212210 0112210 0212220 0101210 0122230 0211300 0000000 0131320 0311240",
  "0332110 0211220 0122110 0121210 0324240 0231120 0111410 0431320 0411230",
  "0113310 0322220 0121220 0321320 0221210 0222220 0211120 0211120 0212420",
  "0111210 0121220 0221120 0322440 0224320 0214130 0212220 0322310 0121330",
  "0341110 0222310 0144440 0241140 0131110 0212210 0222210 0000000 0122320",
  "0212210 0212220 0231110 0211220 0112430 0212110 0211110 0111",
]
  .join(" ")
  .split(" ");

export type CommitDay = { date: string; level: number };

const DAY = 86_400_000;
const isWeekday = (i: number) => i % 7 !== 0 && i % 7 !== 6;

function summarise() {
  const start = Date.parse(`${START}T00:00:00Z`);
  const days: CommitDay[] = [...WEEKS.join("")].map((level, i) => ({
    date: new Date(start + i * DAY).toISOString().slice(0, 10),
    level: Number(level),
  }));

  const weekdays = days.filter((_, i) => isWeekday(i));
  let run: CommitDay[] = [];
  let longest: CommitDay[] = [];
  for (const day of weekdays) {
    run = day.level ? [...run, day] : [];
    if (run.length > longest.length) longest = run;
  }

  return {
    days,
    total: TOTAL,
    weekdays: weekdays.length,
    activeWeekdays: weekdays.filter((day) => day.level).length,
    weeks: WEEKS.length,
    activeWeeks: WEEKS.filter((week) => /[1-4]/.test(week)).length,
    /** Weekdays in a row with at least one contribution. */
    longestRun: { weekdays: longest.length, from: longest[0].date, to: longest[longest.length - 1].date },
  };
}

export const commitYear = summarise();
export type CommitYear = typeof commitYear;
