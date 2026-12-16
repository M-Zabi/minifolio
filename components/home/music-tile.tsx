"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { LoaderCircleIcon, PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon } from "lucide-react";
import { CreditsButton } from "@/components/site/credits";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Tile, TileHeader } from "@/components/home/tile";
import { loadSpotify, type SpotifyController } from "@/lib/spotify";
import { spotifyUrl, tracks } from "@/lib/tracks";
import { cn } from "@/lib/utils";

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
    <div className="relative mx-auto aspect-square w-36 xl:w-40">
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

type Status = "off" | "loading" | "on" | "failed";

/**
 * A turntable for five pieces of game music. The records are Spotify's: pressing play loads its
 * official player into the tile, and these controls drive it. Until then nothing contacts Spotify.
 */
export function MusicTile() {
  const slot = useRef<HTMLDivElement>(null);
  const controller = useRef<SpotifyController | null>(null);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>("off");
  const [playing, setPlaying] = useState(false);
  const [clockAt, setClockAt] = useState({ position: 0, duration: 0 });
  /** The track that should be playing; the player may still be getting there. */
  const wanted = useRef(0);
  const gone = useRef(false);
  const track = tracks[index];

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      controller.current?.destroy();
      controller.current = null;
    };
  }, []);

  const uri = (i: number) => `spotify:track:${tracks[i].id}`;

  const select = (next: number) => {
    const target = (next + tracks.length) % tracks.length;
    wanted.current = target;
    setIndex(target);
    setClockAt({ position: 0, duration: 0 });
    if (controller.current) {
      controller.current.loadEntity(uri(target));
      controller.current.play();
    } else if (status !== "loading") {
      void connect();
    }
  };

  const connect = async () => {
    setStatus("loading");
    try {
      const api = await loadSpotify();
      if (gone.current || !slot.current) return;
      // Spotify replaces the element it's given, so hand it one React doesn't own.
      const mount = document.createElement("div");
      slot.current.replaceChildren(mount);
      api.createController(mount, { uri: uri(wanted.current), width: "100%", height: 80 }, (player) => {
        if (gone.current) return player.destroy();
        controller.current = player;
        player.addListener("ready", () => {
          setStatus("on");
          player.play();
        });
        player.addListener("playback_update", ({ data }) => {
          setPlaying(!data.isPaused && !data.isBuffering);
          setClockAt({ position: data.position / 1000, duration: data.duration / 1000 });
          // A finished side: put the next one on.
          if (data.isPaused && data.duration > 0 && data.position >= data.duration - 250) select(wanted.current + 1);
        });
      });
    } catch {
      setStatus("failed");
    }
  };

  const toggle = () => {
    if (!controller.current) {
      if (status !== "loading") void connect();
    } else if (playing) controller.current.pause();
    else controller.current.resume();
  };

  return (
    <Tile area="music" order={6} aria-label="Music player" className="p-5 sm:p-6">
      <div className="flex h-full flex-col gap-5">
        <TileHeader label={playing ? "Now playing" : "On the desk"} aside={<Equalizer active={playing} />} />

        <div className="pt-1">
          <Turntable spinning={playing} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-serif text-xl leading-tight" aria-live="polite">
                {track.title}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {track.composer} · {track.game}
              </p>
            </div>
            <p className="shrink-0 text-[0.6875rem] text-muted-foreground numerals">
              {clockAt.duration ? `${clock(clockAt.position)} / ${clock(clockAt.duration)}` : track.length}
            </p>
          </div>

          {/* Spotify's player needs to stay visible, whole and at least 280px wide. */}
          <div className="relative -mx-2 h-20">
            <div ref={slot} className={cn("h-full transition-opacity duration-500 [&_iframe]:block", status !== "on" && "opacity-0")} />
            {status !== "on" && (
              <p className="absolute inset-0 grid place-items-center rounded-xl bg-paper-shade px-4 text-center text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/[0.06]" role="status">
                {status === "loading" ? (
                  "Fetching the record from Spotify…"
                ) : status === "failed" ? (
                  <span>
                    Spotify’s player didn’t load.{" "}
                    <a href={spotifyUrl(track)} target="_blank" rel="noopener noreferrer" className="link-ink text-foreground">
                      Listen on Spotify
                    </a>
                  </span>
                ) : (
                  "Press play to load Spotify’s player here."
                )}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-2">
            <Button variant="ghost" size="icon-lg" onClick={() => select(index - 1)} aria-label="Previous track">
              <SkipBackIcon />
            </Button>
            <Button size="icon-lg" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="size-12 rounded-full">
              {status === "loading" ? (
                <LoaderCircleIcon className="size-5 animate-spin" />
              ) : playing ? (
                <PauseIcon className="size-5" />
              ) : (
                <PlayIcon className="size-5 translate-x-px" />
              )}
            </Button>
            <Button variant="ghost" size="icon-lg" onClick={() => select(index + 1)} aria-label="Next track">
              <SkipForwardIcon />
            </Button>
          </div>
        </div>

        <ol className="mt-auto flex flex-col border-t border-rule pt-3" aria-label="Queue">
          {tracks.map((t, i) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => select(i)}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "flex w-full items-baseline gap-3 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted max-sm:py-2.5",
                  i === index ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <span className={cn("w-4 font-serif text-xs italic numerals", i === index && "text-vermilion")}>{i + 1}</span>
                <span className="flex-1 truncate">{t.title}</span>
                <span className="text-xs text-muted-foreground numerals">{t.length}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="-mt-2 px-2 text-xs text-muted-foreground">
          Streamed by Spotify, not hosted here. <CreditsButton>Credits</CreditsButton>
        </p>
      </div>
    </Tile>
  );
}
