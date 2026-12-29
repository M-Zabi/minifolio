"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, type MotionValue } from "motion/react";
import {
  ChevronsLeftIcon,
  ChevronsRightIcon,
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PictureInPicture2Icon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { Key, ReelChapters, ReelEnd, ReelKeys, ReelMenu, ReelPoster, ReelTrouble, UPRIGHT, type NextFilm } from "@/components/reels/reel-parts";
import { chapterAt, ReelTimeline } from "@/components/reels/reel-timeline";
import { StageMorph } from "@/components/works/work-morph";
import { attach, choose, hasFloor, isArmed, leaveFloor, readPrefs, savePrefs, takeFloor, warm, type Quality, type Source } from "@/lib/reel-engine";
import { clock } from "@/lib/format";
import type { Film } from "@/lib/reels";
import { cn } from "@/lib/utils";

/** idle: nothing is loaded. failed: the network let go. unplayable: the browser can't. */
type Phase = "idle" | "loading" | "ready" | "failed" | "unplayable";
type Sign = { id: number; icon: ReactNode; side: "left" | "middle" | "right" };

const STEP = 5;
/** How long the controls stay over a full-screen film once the pointer rests. */
const REST_MS = 2400;
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const WIDE_STAGE = "aspect-video w-full";
/** An upright film on a phone: as tall as fits with its controls. */
const TALL_STAGE = "mx-auto aspect-[9/16] h-[min(calc(100svh-17rem),calc((100vw-4.5rem)*16/9))]";
const RESPONSIVE_STAGE =
  "aspect-video w-full max-sm:portrait:mx-auto max-sm:portrait:aspect-[9/16] max-sm:portrait:h-[min(calc(100svh-17rem),calc((100vw-4.5rem)*16/9))] max-sm:portrait:w-auto";

const noSubscribe = () => () => {};
const useCan = (test: () => boolean) => useSyncExternalStore(noSubscribe, test, () => false);

type Props = {
  film: Film;
  /** Offered when the film ends. */
  next?: NextFilm | null;
  /** List the chapters: beside the picture on wide screens, below it on others. */
  chapters?: boolean;
  /** The poster is the first thing on the page. */
  priority?: boolean;
  className?: string;
};

/**
 * A film in a paper mount. Nothing but the poster is fetched until someone presses play. The controls sit under the
 * picture, never over it, except in full screen, where they step aside when the pointer rests.
 */
export function ReelPlayer({ film, next, chapters = false, priority = false, className }: Props) {
  const { seconds } = film;
  const reduce = useReducedMotion() ?? false;
  /** Menus render inside the player, or they'd be out of sight in full screen. */
  const [host, setHost] = useState<HTMLElement | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** Holds the last frame while another version of the film takes over, so a switch never shows black. */
  const still = useRef<HTMLCanvasElement>(null);
  const release = useRef<(() => void) | null>(null);
  const turn = useRef(0);
  const held = useRef(false);

  const time = useMotionValue(0);
  const buffered = useMotionValue(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [source, setSource] = useState<Source | null>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [sound, setSound] = useState({ volume: 1, muted: false });
  const [rate, setRate] = useState(1);
  const [quality, setQuality] = useState<Quality>("full");
  const [full, setFull] = useState(false);
  const [awake, setAwake] = useState(true);
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sign, setSign] = useState<Sign | null>(null);

  const canPip = useCan(() => document.pictureInPictureEnabled === true);
  const canFull = useCan(() => document.fullscreenEnabled === true || "webkitEnterFullscreen" in HTMLVideoElement.prototype);

  const flash = (icon: ReactNode, side: Sign["side"] = "middle") => setSign((s) => ({ id: (s?.id ?? 0) + 1, icon, side }));

  /* -- Loading ------------------------------------------------------------ */

  const load = useCallback(
    async ({ at = 0, play = true, quality: wanted }: { at?: number; play?: boolean; quality?: Quality } = {}) => {
      const el = video.current;
      if (!el) return;
      const run = ++turn.current;
      if (el.readyState >= 2 && still.current) {
        still.current.width = el.videoWidth;
        still.current.height = el.videoHeight;
        still.current.getContext("2d")?.drawImage(el, 0, 0);
        still.current.style.opacity = "1";
      }
      release.current?.();
      release.current = null;
      const want = wanted ?? readPrefs().quality;
      setQuality(want);
      setPhase("loading");
      setEnded(false);
      time.set(at);
      try {
        const found = await choose(el, film, { tall: film.tall && window.matchMedia(UPRIGHT).matches, quality: want });
        if (run !== turn.current) return;
        setSource(found);
        if (!found) return setPhase("unplayable");
        const letGo = await attach(el, film, found, { at, onFail: () => run === turn.current && setPhase("failed") });
        if (run !== turn.current) return letGo();
        release.current = letGo;
        el.playbackRate = el.defaultPlaybackRate;
        if (play) await el.play();
      } catch (e) {
        if (run !== turn.current) return;
        const name = e instanceof Error ? e.name : "";
        // The browser wants a press first: the film is ready and waiting for one.
        if (name === "NotAllowedError") setPhase("ready");
        else if (name !== "AbortError") setPhase("failed");
      }
    },
    [film, time]
  );

  // Take the last volume along, and let go of everything on the way out.
  useEffect(() => {
    const el = video.current!;
    const runs = turn;
    const prefs = readPrefs();
    el.volume = prefs.volume;
    el.muted = prefs.muted;
    return () => {
      runs.current++;
      release.current?.();
      release.current = null;
      leaveFloor(el);
    };
  }, []);

  // Turning the phone swaps the upright film for the wide one, at the same moment.
  const onTurn = useEffectEvent(() => {
    const el = video.current;
    if (el && film.tall && source && quality === "full" && phase === "ready") void load({ at: el.currentTime, play: !el.paused });
  });
  useEffect(() => {
    const upright = window.matchMedia(UPRIGHT);
    upright.addEventListener("change", onTurn);
    return () => upright.removeEventListener("change", onTurn);
  }, []);

  /* -- Following the film -------------------------------------------------- */

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const follow = () => {
      if (!held.current && video.current) time.set(video.current.currentTime);
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [playing, time]);

  useMotionValueEvent(time, "change", (t) => {
    const now = chapterAt(film.chapters, t);
    if (now !== chapter) setChapter(now);
  });

  const readBuffer = () => {
    const el = video.current;
    if (!el) return;
    for (let i = 0; i < el.buffered.length; i++) {
      if (el.buffered.start(i) <= el.currentTime + 0.25 && el.currentTime <= el.buffered.end(i)) return buffered.set(Math.min(1, el.buffered.end(i) / seconds));
    }
  };

  // If a fifth of the frames are being dropped, this machine wants the lighter picture. It's switched once, mid-film.
  const onStruggle = useEffectEvent(() => {
    const el = video.current;
    if (!el || !film.rate["wide-h264"]) return;
    setNotice("Switched to 720p, to keep it smooth.");
    void load({ at: el.currentTime, quality: "light" });
  });
  useEffect(() => {
    const el = video.current;
    if (!playing || !el || !source?.picture.startsWith("wide") || source.picture === "wide-h264" || !el.getVideoPlaybackQuality) return;
    let last = el.getVideoPlaybackQuality();
    let bad = 0;
    const id = window.setInterval(() => {
      const now = el.getVideoPlaybackQuality();
      const shown = now.totalVideoFrames - last.totalVideoFrames;
      const lost = now.droppedVideoFrames - last.droppedVideoFrames;
      last = now;
      bad = !document.hidden && shown > 30 && lost / shown > 0.2 ? bad + 1 : 0;
      if (bad >= 3) onStruggle();
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, source]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(id);
  }, [notice]);

  /* -- Commands ------------------------------------------------------------ */

  const begin = (at = 0) => {
    const box = host?.getBoundingClientRect();
    // Bring the whole mount into view, but never move a page that already shows it.
    if (host && box && !full && (box.top < 0 || box.bottom > window.innerHeight)) host.scrollIntoView({ block: "start" });
    void load({ at });
  };

  // A link to this page from another film or a shelf means "play it".
  const onArrive = useEffectEvent(() => isArmed(film.slug) && begin());
  useEffect(() => {
    const id = window.setTimeout(onArrive);
    return () => window.clearTimeout(id);
  }, []);

  const seek = (to: number) => {
    const el = video.current;
    const t = Math.min(seconds - 0.05, Math.max(0, to));
    if (!el || phase === "idle" || phase === "failed") return begin(t);
    time.set(t);
    el.currentTime = t;
    if (ended) {
      setEnded(false);
      void el.play().catch(() => {});
    }
  };

  const toggle = () => {
    const el = video.current;
    if (!el || phase === "loading" || phase === "unplayable") return;
    if (phase !== "ready") return begin(phase === "failed" ? time.get() : 0);
    if (ended) return seek(0);
    if (el.paused) {
      void el.play().catch(() => {});
      flash(<PlayIcon className="translate-x-px fill-current" />);
    } else {
      el.pause();
      flash(<PauseIcon className="fill-current" />);
    }
  };

  const step = (by: number) => {
    if (phase !== "ready") return;
    seek(time.get() + by);
    flash(by < 0 ? <ChevronsLeftIcon /> : <ChevronsRightIcon />, by < 0 ? "left" : "right");
  };

  const leaf = (by: 1 | -1) => {
    // Like a record player: back goes to the start of this chapter first, then to the one before.
    const here = film.chapters[chapter].at;
    const to = by === 1 ? film.chapters[chapter + 1]?.at : time.get() - here > 1.5 ? here : (film.chapters[chapter - 1]?.at ?? 0);
    if (to !== undefined) seek(to);
  };

  const setVolume = (volume: number) => {
    const el = video.current;
    if (!el) return;
    el.volume = Math.min(1, Math.max(0, volume));
    el.muted = el.volume === 0;
    savePrefs({ volume: el.volume || 0.5, muted: el.muted });
  };
  const mute = () => {
    const el = video.current;
    if (!el) return;
    el.muted = !el.muted;
    if (!el.muted && el.volume === 0) el.volume = 0.5;
    savePrefs({ muted: el.muted });
  };

  const changeRate = (to: number) => {
    const el = video.current;
    setRate(to);
    // Loading resets the rate to the default one, so both are set.
    if (el) el.defaultPlaybackRate = el.playbackRate = to;
  };

  const changeQuality = (to: Quality) => {
    savePrefs({ quality: to });
    if (phase === "idle") setQuality(to);
    else void load({ at: time.get(), play: playing, quality: to });
  };

  const toggleFull = () => {
    const el = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (host?.requestFullscreen) void host.requestFullscreen().catch(() => {});
    // iPhones only give the whole screen to the video itself, with their own controls.
    else if (phase === "ready") el?.webkitEnterFullscreen?.();
  };

  const togglePip = () => {
    if (document.pictureInPictureElement) void document.exitPictureInPicture();
    else void video.current?.requestPictureInPicture().catch(() => {});
  };

  /* -- Full screen --------------------------------------------------------- */

  useEffect(() => {
    const read = () => {
      setFull(document.fullscreenElement !== null && document.fullscreenElement === host);
      setAwake(true);
    };
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, [host]);

  const rest = useRef(0);
  const wake = () => {
    if (!full) return;
    setAwake(true);
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setAwake(false), REST_MS);
  };
  useEffect(() => () => window.clearTimeout(rest.current), []);
  const showControls = !full || awake || !playing;

  /* -- Keyboard ------------------------------------------------------------ */

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const el = video.current;
    const at = document.activeElement;
    if (!el || !host || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const inside = host.contains(at);
    // With nothing focused, the keys belong to the film being watched, while it's on screen.
    if (!inside && !(hasFloor(el) && (at === document.body || at === null) && isVisible(host))) return;
    if (at?.closest("[role=menu]")) return;
    const onButton = inside && at?.closest("button, a");
    const onVolume = inside && at?.matches("input");

    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const done = () => {
      e.preventDefault();
      wake();
    };
    if (key === "Escape") {
      if (help) {
        setHelp(false);
        done();
      }
      return;
    }
    if (key === " " || key === "Enter") {
      if (onButton || onVolume || (key === "Enter" && !inside)) return;
      toggle();
      return done();
    }
    if (key === "k") return toggle(), done();
    if (key === "f" && canFull) return toggleFull(), done();
    if (key === "i" && canPip && phase === "ready") return togglePip(), done();
    if (key === "?") return setHelp((h) => !h), done();
    if (key === "m") {
      mute();
      flash(el.muted ? <VolumeXIcon /> : <Volume2Icon />);
      return done();
    }
    if (onVolume && key.startsWith("Arrow")) return;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      const way = key === "ArrowLeft" ? -1 : 1;
      if (e.shiftKey) leaf(way);
      else step(way * STEP);
      return done();
    }
    if (key === "j") return step(-STEP * 2), done();
    if (key === "l") return step(STEP * 2), done();
    if (inside && (key === "ArrowUp" || key === "ArrowDown")) {
      setVolume(el.volume + (key === "ArrowUp" ? 0.1 : -0.1));
      return done();
    }
    if (phase !== "ready") return;
    if (/^\d$/.test(key)) return seek((Number(key) / 10) * seconds), done();
    if (inside && key === "Home") return seek(0), done();
    if (inside && key === "End") return seek(film.chapters[film.chapters.length - 1].at), done();
    if (e.key === "<" || e.key === ">") {
      const i = SPEEDS.indexOf(rate) + (e.key === ">" ? 1 : -1);
      if (SPEEDS[i]) changeRate(SPEEDS[i]);
      return done();
    }
    if ((key === "," || key === ".") && el.paused) {
      seek(el.currentTime + (key === "." ? 1 : -1) / (source?.picture === "wide-h264" ? 30 : 60));
      return done();
    }
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* -- The lock screen and media keys -------------------------------------- */

  const media = useEffectEvent((action: MediaSessionAction, details?: MediaSessionActionDetails) => {
    if (action === "play" || action === "pause") toggle();
    else if (action === "seekto" && details?.seekTime !== undefined) seek(details.seekTime);
    else if (action === "seekbackward") step(-STEP);
    else if (action === "seekforward") step(STEP);
    else if (action === "previoustrack") leaf(-1);
    else if (action === "nexttrack") leaf(1);
  });
  useEffect(() => {
    if (!started || !playing || !("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    const actions: MediaSessionAction[] = ["play", "pause", "seekto", "seekbackward", "seekforward", "previoustrack", "nexttrack"];
    session.metadata = new MediaMetadata({
      title: film.name,
      artist: film.line,
      artwork: [{ src: `${film.title}/poster-small.webp`, sizes: "960x540", type: "image/webp" }],
    });
    for (const action of actions) {
      try {
        session.setActionHandler(action, (details) => media(action, details));
      } catch {
        // Not every browser knows every action.
      }
    }
  }, [film, playing, started]);

  /* -- The picture --------------------------------------------------------- */

  /** One tap plays or pauses, two taps on a side skip. With a mouse, two clicks fill the screen. */
  const lastTap = useRef({ at: 0, id: 0, touch: false });
  const onStage = (e: MouseEvent<HTMLDivElement>) => {
    const touch = (e.nativeEvent as unknown as PointerEvent).pointerType === "touch";
    lastTap.current.touch = touch;
    const box = e.currentTarget.getBoundingClientRect();
    const where = (e.clientX - box.left) / box.width;
    if (!touch) return toggle();
    if (full && !showControls) return wake();
    const twice = e.timeStamp - lastTap.current.at < 280;
    window.clearTimeout(lastTap.current.id);
    lastTap.current.at = twice ? 0 : e.timeStamp;
    if (twice && phase === "ready") step(where < 0.5 ? -STEP : STEP);
    // Before the film has started there is nothing to skip, so there's nothing to wait for.
    else if (phase !== "ready") toggle();
    else lastTap.current.id = window.setTimeout(toggle, 280);
  };

  const mb = (p: "wide-av1" | "wide-h264") => Math.max(1, Math.round(((film.rate[p] ?? 0) * seconds) / 8e6));
  const upright = source?.picture.startsWith("tall") ?? false;
  const stage = full ? "absolute inset-0" : source ? (upright ? TALL_STAGE : WIDE_STAGE) : film.tall ? RESPONSIVE_STAGE : WIDE_STAGE;
  const busy = phase === "loading" || (phase === "ready" && waiting && playing);
  const offer = !started && !busy && phase !== "failed" && phase !== "unplayable";
  const title = film.chapters[chapter].title;
  const Speaker = sound.muted || sound.volume === 0 ? VolumeXIcon : sound.volume < 0.5 ? Volume1Icon : Volume2Icon;

  return (
    <div className={cn(chapters && "grid gap-10 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-8", className)}>
      <div className="relative min-w-0">
        <Glow video={video} poster={`${film.title}/poster-small.webp`} playing={playing && !full} still={reduce} />
        <section
          ref={setHost}
          tabIndex={-1}
          aria-label={`Film: ${film.name}`}
          onPointerMove={wake}
          onPointerEnter={warm}
          className={cn(
            "relative outline-none",
            full ? "dark bg-[oklch(0.08_0_0)] text-foreground" : "rounded-[1.5rem] bg-card p-2 shadow-paper ring-1 ring-foreground/[0.07] md:p-3",
            full && !showControls && "cursor-none"
          )}
        >
          <StageMorph slug={film.slug}>
          <div
            onClick={onStage}
            onDoubleClick={() => !lastTap.current.touch && canFull && toggleFull()}
            className={cn("relative isolate overflow-hidden bg-ink-surface select-none", stage, !full && "rounded-2xl", full && !showControls ? "cursor-none" : "cursor-pointer")}
          >
            <video
              ref={video}
              playsInline
              preload="none"
              aria-label={film.name}
              className="absolute inset-0 size-full object-contain"
              onPlay={(e) => {
                takeFloor(e.currentTarget);
                setPlaying(true);
                setEnded(false);
              }}
              onPlaying={() => {
                if (still.current) still.current.style.opacity = "0";
                setPhase("ready");
                setStarted(true);
                setWaiting(false);
                wake();
              }}
              onPause={() => setPlaying(false)}
              onWaiting={() => setWaiting(true)}
              onCanPlay={() => {
                setWaiting(false);
                setPhase((p) => (p === "loading" ? "ready" : p));
              }}
              onLoadedData={() => {
                // Paused through a switch: the new picture is there without playing.
                if (still.current) still.current.style.opacity = "0";
              }}
              onSeeked={(e) => !held.current && time.set(e.currentTarget.currentTime)}
              onTimeUpdate={readBuffer}
              onProgress={readBuffer}
              onVolumeChange={(e) => setSound({ volume: e.currentTarget.volume, muted: e.currentTarget.muted })}
              onEnded={() => {
                setPlaying(false);
                setEnded(true);
              }}
            />

            <canvas ref={still} aria-hidden className="pointer-events-none absolute inset-0 size-full object-contain opacity-0" />

            <ReelPoster
              from={film.title}
              tall={film.tall}
              priority={priority}
              sizes="(min-width: 1280px) 64rem, 96vw"
              alt={`The title card of ${film.name}: ${film.line}`}
              className={cn("absolute inset-0 size-full transition-opacity duration-700", started && "opacity-0")}
            />

            <AnimatePresence>
              {offer && (
                <motion.span key="play" exit={{ opacity: 0, scale: 1.25 }} transition={{ duration: 0.4, ease: EASE_OUT_EXPO }} className={cn("absolute inset-0 grid place-items-center", film.discLow && "place-items-end justify-items-center pb-[7%]")}>
                  <button
                    type="button"
                    onFocus={warm}
                    aria-label={`Play the film: ${film.name}, ${clock(seconds)}`}
                    className="group/play grid size-20 cursor-pointer place-items-center rounded-full bg-[oklch(0.985_0.005_78)] text-[oklch(0.2_0.012_55)] shadow-[0_0_0_1px_oklch(0.2_0.012_55/0.1),0_4px_14px_oklch(0.2_0.012_55/0.18),0_14px_48px_oklch(0.2_0.012_55/0.38)] transition-[transform,background-color,color] duration-500 ease-out-expo outline-none hover:scale-105 hover:bg-[oklch(0.575_0.19_33)] hover:text-[oklch(0.985_0.005_78)] focus-visible:ring-4 focus-visible:ring-[oklch(0.6_0.18_33/0.7)] md:size-24"
                  >
                    <PlayIcon className="size-7 translate-x-0.5 fill-current md:size-8" strokeWidth={1.5} />
                  </button>
                </motion.span>
              )}
              {busy && (
                <motion.span
                  key="busy"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.25, duration: 0.3 } }}
                  exit={{ opacity: 0 }}
                  role="status"
                  className="pointer-events-none absolute inset-0 grid place-items-center"
                >
                  <svg viewBox="0 0 96 96" className="size-20 animate-spin drop-shadow-[0_0_5px_oklch(0.2_0.012_55/0.5)] md:size-24" aria-hidden>
                    <circle cx="48" cy="48" r="45" fill="none" stroke="oklch(1 0 0 / 0.25)" strokeWidth="3" />
                    <circle cx="48" cy="48" r="45" fill="none" stroke="oklch(0.985 0.005 78)" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray="22 78" />
                  </svg>
                  <span className="sr-only">Loading the film</span>
                </motion.span>
              )}
            </AnimatePresence>

            {sign && !reduce && (
              <motion.span
                key={sign.id}
                aria-hidden
                initial={{ opacity: 0.9, scale: 0.8 }}
                animate={{ opacity: 0, scale: 1.3 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                className={cn(
                  "pointer-events-none absolute top-1/2 -mt-8 grid size-16 place-items-center rounded-full bg-[oklch(0.14_0_0/0.6)] text-[oklch(0.97_0_0)] [&_svg]:size-7",
                  sign.side === "left" ? "left-[12%]" : sign.side === "right" ? "right-[12%]" : "left-1/2 -ml-8"
                )}
              >
                {sign.icon}
              </motion.span>
            )}

            <AnimatePresence>
              {notice && (
                <motion.p
                  key="notice"
                  role="status"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-4 left-4 rounded-md bg-[oklch(0.14_0_0/0.8)] px-3 py-1.5 text-xs text-[oklch(0.97_0_0)]"
                >
                  {notice}
                </motion.p>
              )}
              {ended && !help && <ReelEnd key="end" next={next} onReplay={() => seek(0)} />}
              {help && <ReelKeys key="help" onClose={() => setHelp(false)} />}
            </AnimatePresence>

            {phase === "failed" && (
              <ReelTrouble
                title="The film stopped loading"
                body="The connection dropped. It will pick up where it left off."
                action={
                  <Button variant="outline" onClick={() => void load({ at: time.get() })}>
                    Try again
                  </Button>
                }
              />
            )}
            {phase === "unplayable" && <ReelTrouble title="This browser can’t play the film" body="It needs a current version of Chrome, Edge, Firefox or Safari." />}
          </div>
          </StageMorph>

          <div
            className={cn(
              "flex flex-col gap-1",
              full
                ? "absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,oklch(0.08_0_0/0.92),oklch(0.08_0_0/0.6)_55%,transparent)] px-4 pt-24 pb-4 transition-[opacity,transform] duration-500 ease-out-expo md:px-10 md:pb-8"
                : "px-1 pt-3 md:px-2",
              !showControls && "pointer-events-none translate-y-3 opacity-0 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:translate-y-0 has-[:focus-visible]:opacity-100"
            )}
          >
            <ChapterTitle title={title} n={chapter + 1} className="px-1 sm:hidden" />
            <ReelTimeline
              film={film}
              time={time}
              buffered={buffered}
              onSeek={seek}
              onHold={(h) => {
                held.current = h;
              }}
              onScrub={(t) => {
                const el = video.current;
                // The picture follows the hand where the film is already loaded; elsewhere the preview does.
                if (el && phase === "ready" && !el.seeking && isLoaded(el, t)) el.currentTime = t;
              }}
            />
            <div className="flex items-center gap-0.5 pb-1 md:pb-0">
              <Key
                label={playing ? "Pause" : ended ? "Watch again" : "Play"}
                hint="K"
                onClick={toggle}
                className="mr-1 bg-foreground text-background hover:bg-vermilion hover:text-vermilion-foreground"
              >
                {playing ? <PauseIcon className="fill-current" strokeWidth={1.5} /> : <PlayIcon className="translate-x-px fill-current" strokeWidth={1.5} />}
              </Key>
              <Key label="Previous chapter" hint="⇧ ←" onClick={() => leaf(-1)} className="max-sm:hidden">
                <SkipBackIcon />
              </Key>
              <Key label="Next chapter" hint="⇧ →" onClick={() => leaf(1)} className="max-sm:hidden">
                <SkipForwardIcon />
              </Key>
              <Key label={sound.muted ? "Unmute" : "Mute"} hint="M" onClick={mute}>
                <Speaker />
              </Key>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sound.muted ? 0 : sound.volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="ink-range mr-2 w-20 shrink-0 max-lg:hidden [@media(hover:none)]:hidden"
                style={{ "--at": `${(sound.muted ? 0 : sound.volume) * 100}%` } as React.CSSProperties}
              />
              <Clock time={time} seconds={seconds} />
              <ChapterTitle title={title} n={chapter + 1} className="flex-1 justify-center px-3 max-sm:hidden" />
              <span className="flex-1 sm:hidden" />
              <ReelMenu
                host={host}
                rate={rate}
                onRate={changeRate}
                quality={quality}
                onQuality={changeQuality}
                sizes={upright || !film.rate["wide-h264"] ? null : { full: mb("wide-av1"), light: mb("wide-h264") }}
                onHelp={() => setHelp(true)}
              />
              {canPip && (
                <Key label="Picture in picture" hint="I" onClick={togglePip} disabled={phase !== "ready"} edge={!canFull} className="disabled:opacity-40 max-sm:hidden">
                  <PictureInPicture2Icon />
                </Key>
              )}
              {canFull && (
                <Key label={full ? "Leave full screen" : "Full screen"} hint="F" onClick={toggleFull} edge>
                  {full ? <MinimizeIcon /> : <MaximizeIcon />}
                </Key>
              )}
            </div>
          </div>
        </section>
      </div>
      {chapters && <ReelChapters film={film} time={time} chapter={phase === "idle" ? null : chapter} onSeek={seek} className="xl:pt-3" />}
    </div>
  );
}

const isVisible = (el: HTMLElement) => {
  const box = el.getBoundingClientRect();
  return box.bottom > 80 && box.top < window.innerHeight - 80;
};

const isLoaded = (el: HTMLVideoElement, t: number) => {
  for (let i = 0; i < el.buffered.length; i++) if (el.buffered.start(i) <= t && t <= el.buffered.end(i)) return true;
  return false;
};

/** Elapsed and total. Written straight to the page: a render a second would be a waste. */
function Clock({ time, seconds }: { time: MotionValue<number>; seconds: number }) {
  const now = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(time, "change", (t) => {
    const text = clock(t);
    if (now.current && now.current.textContent !== text) now.current.textContent = text;
  });
  return (
    <span className="px-2 text-sm whitespace-nowrap numerals" aria-hidden>
      <span ref={now}>0:00</span>
      <span className="text-muted-foreground"> / {clock(seconds)}</span>
    </span>
  );
}

/** The line on screen now, turning over like a page as the film moves on. */
function ChapterTitle({ title, n, className }: { title: string; n: number; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-baseline gap-2 overflow-hidden font-serif text-base leading-7", className)} aria-hidden>
      <span className="text-sm text-vermilion italic numerals">{String(n).padStart(2, "0")}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={title}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="truncate"
        >
          {title}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** The film's light on the paper around it: a tiny copy of the picture, blurred and laid behind the mount. */
function Glow({ video, poster, playing, still }: { video: React.RefObject<HTMLVideoElement | null>; poster: string; playing: boolean; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    const card = new Image();
    card.onload = () => ctx?.drawImage(card, 0, 0, 32, 18);
    card.src = poster;
    return () => {
      card.onload = null;
    };
  }, [poster]);

  useEffect(() => {
    if (!playing || still) return;
    const ctx = canvas.current?.getContext("2d");
    const id = window.setInterval(() => {
      const el = video.current;
      if (!ctx || !el || el.readyState < 2 || document.hidden) return;
      // Each pass only leans toward the new frame, so a cut swells instead of flashing.
      ctx.globalAlpha = 0.22;
      ctx.drawImage(el, 0, 0, 32, 18);
    }, 80);
    return () => window.clearInterval(id);
  }, [playing, still, video]);

  return (
    <canvas
      ref={canvas}
      width={32}
      height={18}
      aria-hidden
      className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] opacity-30 blur-3xl saturate-150 dark:opacity-30 print:hidden"
    />
  );
}
