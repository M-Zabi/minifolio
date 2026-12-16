"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { motion } from "motion/react";
import { Tile, TileHeader } from "@/components/home/tile";
import { useNow } from "@/hooks/use-client";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const partsFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
  hour12: false,
});

const OWNER_OFFSET_MIN = 330; // IST, UTC+5:30

function readParts(date: Date) {
  const parts = Object.fromEntries(partsFormat.formatToParts(date).map((p) => [p.type, p.value]));
  return { h: Number(parts.hour) % 24, m: Number(parts.minute), s: Number(parts.second), day: parts.weekday ?? "" };
}

function describeOffset(date: Date) {
  const diff = OWNER_OFFSET_MIN + date.getTimezoneOffset();
  if (diff === 0) return "Same time zone as you";
  const abs = Math.abs(diff);
  const span = [Math.floor(abs / 60) ? `${Math.floor(abs / 60)}h` : "", abs % 60 ? `${abs % 60}m` : ""]
    .filter(Boolean)
    .join(" ");
  return `${span} ${diff > 0 ? "ahead of" : "behind"} you`;
}

const TICKS = Array.from({ length: 60 }, (_, i) => i);

/** Analog face: ink hour and minute hands, a sweeping vermilion second hand. */
function ClockFace({ h, m, s, ready }: { h: number; m: number; s: number; ready: boolean }) {
  const hourDeg = (h % 12) * 30 + m * 0.5;
  const minuteDeg = m * 6 + s * 0.1;
  const secondDeg = s * 6;
  return (
    <svg viewBox="0 0 100 100" className="size-24 shrink-0 xl:size-[6.5rem]" aria-hidden>
      <circle cx="50" cy="50" r="48" className="fill-paper-shade stroke-rule" strokeWidth="1" />
      {TICKS.map((i) => (
        <line
          key={i}
          x1="50"
          y1={i % 5 === 0 ? 6 : 7.5}
          x2="50"
          y2={i % 5 === 0 ? 12 : 9.5}
          transform={`rotate(${i * 6} 50 50)`}
          className={i % 5 === 0 ? "stroke-foreground/70" : "stroke-foreground/20"}
          strokeWidth={i % 5 === 0 ? 1.4 : 0.8}
          strokeLinecap="round"
        />
      ))}
      <g className={cn("transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
        <line
          x1="50"
          y1="54"
          x2="50"
          y2="27"
          className="stroke-foreground"
          strokeWidth="3"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 50 50)`}
        />
        <line
          x1="50"
          y1="56"
          x2="50"
          y2="16"
          className="stroke-foreground"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${minuteDeg} 50 50)`}
        />
        <g
          style={{
            transform: `rotate(${secondDeg}deg)`,
            transformOrigin: "50px 50px",
            transition: s === 0 ? "none" : "transform 300ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <line x1="50" y1="60" x2="50" y2="12" className="stroke-vermilion" strokeWidth="1" strokeLinecap="round" />
          <circle cx="50" cy="60" r="2.2" className="fill-vermilion" />
        </g>
        <circle cx="50" cy="50" r="2.6" className="fill-foreground" />
        <circle cx="50" cy="50" r="1" className="fill-vermilion" />
      </g>
    </svg>
  );
}

export function TimeTile() {
  const now = useNow(1000);
  const parts = now ? readParts(now) : null;
  const h = parts?.h ?? 10;
  const m = parts?.m ?? 10;
  const s = parts?.s ?? 0;
  const isDay = parts ? h >= 6 && h < 18 : true;
  const working = parts ? h >= 9 && h < 19 && parts.day !== "Sat" && parts.day !== "Sun" : false;
  const dayProgress = parts ? (h * 3600 + m * 60 + s) / 86400 : 0;

  return (
    <Tile area="time" order={2} glyphs="kannada" aria-label={`Local time in ${site.location.city}`} className="p-5 sm:p-6">
      <div className="flex h-full flex-col justify-between gap-5">
        <TileHeader
          label="Local time"
          aside={
            <span className="text-muted-foreground">
              {isDay ? <SunIcon className="size-4" aria-hidden /> : <MoonIcon className="size-4" aria-hidden />}
            </span>
          }
        />

        <div className="flex items-center gap-5">
          <ClockFace h={h} m={m} s={s} ready={Boolean(parts)} />
          <div className="min-w-0">
            <p className="flex items-baseline font-serif text-[2.75rem] leading-none tracking-tight numerals">
              {parts ? (
                <>
                  <span>{String(h).padStart(2, "0")}</span>
                  <span className="animate-breathe px-[0.04em] text-vermilion">:</span>
                  <span>{String(m).padStart(2, "0")}</span>
                </>
              ) : (
                <span className="text-muted-foreground/50">--:--</span>
              )}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {parts?.day ? `${parts.day} · ` : ""}
              {site.location.city}
            </p>
            <p className="text-xs text-muted-foreground">{site.location.timeZoneLabel}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="relative h-px w-full bg-rule" aria-hidden>
            <motion.div
              className="absolute inset-y-0 left-0 w-full origin-left bg-vermilion"
              initial={false}
              animate={{ scaleX: dayProgress }}
              transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
            />
            <motion.span
              className="absolute inset-0"
              initial={false}
              animate={{ x: `${dayProgress * 100}%` }}
              transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
            >
              <span className="absolute top-1/2 left-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-vermilion" />
            </motion.span>
          </div>
          <p className="flex justify-between gap-2 text-xs text-muted-foreground">
            <span>{now ? describeOffset(now) : " "}</span>
            {now && (
              <span className={cn("inline-flex items-center gap-1.5", working && "text-foreground")}>
                <span className={cn("size-1.5 rounded-full", working ? "bg-vermilion" : "bg-muted-foreground/50")} />
                {working ? "Working hours" : "After hours"}
              </span>
            )}
          </p>
        </div>
      </div>
    </Tile>
  );
}
