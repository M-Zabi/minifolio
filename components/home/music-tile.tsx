"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motion } from "motion/react";
import { PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Tile, TileHeader } from "@/components/home/tile";
import { cn } from "@/lib/utils";

const TRACKS = [
  { id: "sh-1", title: "Song 1", artist: "SoundHelix", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: "sh-2", title: "Song 2", artist: "SoundHelix", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: "sh-3", title: "Song 3", artist: "SoundHelix", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  {
    id: "viper",
    title: "Viper",
    artist: "MDN demo",
    url: "https://mdn.github.io/learning-area/html/multimedia-and-embedding/video-and-audio-content/viper.mp3",
  },
] as const;

const BARS = 54;

/** Deterministic, smoothed pseudo-waveform per track (stable across renders and SSR). */
function waveform(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967295;
  };
  const raw = Array.from({ length: BARS }, (_, i) => 0.25 + rand() * 0.75 * (0.55 + 0.45 * Math.sin((i / BARS) * Math.PI)));
  return raw.map((v, i) => (v + (raw[i - 1] ?? v) + (raw[i + 1] ?? v)) / 3);
}

const WAVES: Record<string, number[]> = Object.fromEntries(TRACKS.map((t) => [t.id, waveform(t.id)]));

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[3px]" aria-hidden>
      {[0.9, 0.65, 1.1, 0.75].map((speed, i) => (
        <span
          key={i}
          className={cn(
            "h-full w-[3px] origin-bottom rounded-full",
            active ? "animate-eq bg-vermilion" : "scale-y-25 bg-muted-foreground/50"
          )}
          style={{ animationDuration: `${speed}s`, animationDelay: `${i * -0.2}s` }}
        />
      ))}
    </span>
  );
}

const LABEL_TEXT = "MZ · ZABI · SIDE A · 33⅓ RPM · ";

/** The record's label: the credits set in a circle around a clean spindle hole. Turns with the record. */
function RecordLabel() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-[27%] size-[46%]">
      <defs>
        <path id="record-label-ring" d="M50 50 m-34 0 a34 34 0 1 1 68 0 a34 34 0 1 1 -68 0" />
        <radialGradient id="record-label-sheen" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="oklch(1 0 0 / 0.22)" />
          <stop offset="0.6" stopColor="oklch(1 0 0 / 0)" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" className="fill-vermilion" />
      <circle cx="50" cy="50" r="49" fill="url(#record-label-sheen)" />
      <circle cx="50" cy="50" r="44.5" fill="none" stroke="oklch(1 0 0 / 0.35)" strokeWidth="0.6" />
      <circle cx="50" cy="50" r="23" fill="none" stroke="oklch(1 0 0 / 0.35)" strokeWidth="0.6" />
      <text className="fill-vermilion-foreground font-sans text-[10px] font-semibold tracking-[0.06em]">
        <textPath href="#record-label-ring" textLength={2 * Math.PI * 34 - 2} lengthAdjust="spacing">
          {LABEL_TEXT}
        </textPath>
      </text>
      <circle cx="50" cy="50" r="3.2" fill="oklch(0.14 0 0)" />
      <circle cx="50" cy="50" r="3.2" fill="none" stroke="oklch(1 0 0 / 0.25)" strokeWidth="0.5" />
    </svg>
  );
}

function Turntable({ spinning }: { spinning: boolean }) {
  return (
    <div className="relative mx-auto aspect-square w-40 xl:w-44">
      <div
        className={cn(
          "absolute inset-0 animate-record rounded-full shadow-[0_18px_40px_-18px_oklch(0.2_0_0/0.55)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.09),0_18px_40px_-18px_oklch(0_0_0/0.8)]",
          !spinning && "[animation-play-state:paused]"
        )}
        style={{
          background:
            "radial-gradient(circle, transparent 28%, oklch(0.2 0 0) 28.5%), repeating-radial-gradient(circle, oklch(0.23 0 0) 0 1.5px, oklch(0.17 0 0) 1.5px 3px)",
        }}
      >
        <RecordLabel />
        <span className="absolute inset-[8%] rounded-full bg-[conic-gradient(from_30deg,transparent,oklch(1_0_0/0.09),transparent_30%,transparent_55%,oklch(1_0_0/0.06),transparent_80%)]" />
      </div>
      {/* Tonearm: rests off the record, swings in while playing */}
      <motion.svg
        viewBox="0 0 60 120"
        aria-hidden
        className="absolute -top-3 -right-7 h-[78%] w-auto text-muted-foreground"
        style={{ transformOrigin: "46px 12px", transformBox: "view-box" }}
        initial={false}
        animate={{ rotate: spinning ? 22 : 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
      >
        <circle cx="46" cy="12" r="9" className="fill-card stroke-rule" strokeWidth="1.5" />
        <circle cx="46" cy="12" r="3.5" className="fill-current" />
        <path d="M46 12 L44 82 L30 104" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="22" y="100" width="14" height="9" rx="2" transform="rotate(-35 29 104)" className="fill-foreground" />
      </motion.svg>
    </div>
  );
}

function Waveform({
  bars,
  progress,
  trackId,
}: {
  bars: number[];
  progress: number;
  trackId: string;
}) {
  return (
    <div className="flex h-10 items-center gap-[2px]" aria-hidden>
      {bars.map((v, i) => {
        const played = i / bars.length < progress;
        return (
          <motion.span
            key={`${trackId}-${i}`}
            className={cn(
              "w-full origin-center rounded-full transition-colors duration-300",
              played ? "bg-foreground" : "bg-foreground/15 group-hover/seek:bg-foreground/25"
            )}
            style={{ height: `${Math.round(v * 100)}%` }}
            initial={{ scaleY: 0.15 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: i * 0.006 }}
          />
        );
      })}
    </div>
  );
}

export function MusicTile() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const track = TRACKS[index];
  const progress = duration ? time / duration : 0;

  /** Swap the source synchronously so play() runs inside the user gesture. */
  const select = (next: number) => {
    const target = (next + TRACKS.length) % TRACKS.length;
    flushSync(() => {
      setIndex(target);
      setTime(0);
      setDuration(0);
    });
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => setPlaying(false));
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  return (
    <Tile area="music" order={6} aria-label="Music player" className="p-5 sm:p-6">
      <div className="flex h-full flex-col gap-6">
        <TileHeader label={playing ? "Now playing" : "On the desk"} aside={<Equalizer active={playing} />} />

        <div className="pt-2">
          <Turntable spinning={playing} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-serif text-xl leading-tight" aria-live="polite">
                {track.title}
              </p>
              <p className="truncate text-sm text-muted-foreground">{track.artist}</p>
            </div>
            <p className="shrink-0 text-[0.6875rem] text-muted-foreground numerals">
              {clock(time)} / {duration ? clock(duration) : buffering ? "…" : "--:--"}
            </p>
          </div>

          <div className="group/seek relative rounded-md has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50">
            <Waveform bars={WAVES[track.id] ?? []} progress={progress} trackId={track.id} />
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(time, duration || 0)}
              disabled={!duration}
              aria-label="Seek"
              aria-valuetext={`${clock(time)} of ${clock(duration)}`}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = value;
                setTime(value);
              }}
              className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
            />
          </div>

          <div className="flex items-center justify-center gap-2">
            <Button variant="ghost" size="icon-lg" onClick={() => select(index - 1)} aria-label="Previous track">
              <SkipBackIcon />
            </Button>
            <Button size="icon-lg" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="size-12 rounded-full">
              {playing ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5 translate-x-px" />}
            </Button>
            <Button variant="ghost" size="icon-lg" onClick={() => select(index + 1)} aria-label="Next track">
              <SkipForwardIcon />
            </Button>
          </div>
        </div>

        <ol className="mt-auto flex flex-col border-t border-rule pt-3" aria-label="Queue">
          {TRACKS.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => select(i)}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "flex w-full items-baseline gap-3 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted",
                  i === index ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <span className={cn("w-4 font-serif text-xs italic numerals", i === index && "text-vermilion")}>
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{t.title}</span>
                <span className="truncate text-xs text-muted-foreground">{t.artist}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <audio
        ref={audioRef}
        src={track.url}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => select(index + 1)}
        className="hidden"
      />
    </Tile>
  );
}
