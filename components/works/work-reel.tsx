"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Reel } from "@/types/content";

/* ----------------------------------------------------------------------------
 * The clips
 * ------------------------------------------------------------------------- */

const VERSIONS = [
  { file: "av1.mp4", type: 'video/mp4; codecs="av01.0.09M.10"' },
  { file: "hevc.mp4", type: 'video/mp4; codecs="hvc1.2.4.L123.B0"' },
] as const;

let best: Promise<string> | null = null;

/** The sharpest version this browser says it can play smoothly. */
function bestVersion() {
  best ??= (async () => {
    const probe = document.createElement("video");
    for (const { file, type } of VERSIONS) {
      if (!probe.canPlayType(type)) continue;
      try {
        const answer = await navigator.mediaCapabilities.decodingInfo({ type: "file", video: { contentType: type, width: 1440, height: 960, framerate: 60, bitrate: 2_000_000 } });
        if (answer.supported && answer.smooth) return file;
      } catch {
        return file;
      }
    }
    return "h264.mp4";
  })();
  return best;
}

/** Clips already fetched, so coming back to one costs nothing. */
const clips = new Map<string, Promise<string>>();

/**
 * Fetches a quick reel. Whole, not streamed: Cloudflare serves static files without byte ranges, and Safari won't
 * play a video address that lacks them. A blob always has them. `light` asks for the small version.
 */
export async function loadReel(reel: Reel, light = false) {
  const url = `${reel.base}/${light ? "h264.mp4" : await bestVersion()}`;
  let clip = clips.get(url);
  if (!clip) {
    clip = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      return URL.createObjectURL(await r.blob());
    });
    clip.catch(() => clips.delete(url));
    clips.set(url, clip);
  }
  return clip;
}

const noSubscribe = () => () => {};
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Whether pictures may start moving by themselves: the visitor allows motion and isn't counting bytes. */
export function useMayRoll() {
  const reduce = useReducedMotion();
  const saver = useSyncExternalStore(noSubscribe, savesData, () => true);
  return !reduce && !saver;
}

/* ----------------------------------------------------------------------------
 * The picture
 * ------------------------------------------------------------------------- */

type Props = {
  reel: Reel;
  /** Run the clip. Nothing but the still is fetched until this is first true. */
  play: boolean;
  /** The small version, for pictures under 400 pixels wide. */
  light?: boolean;
  /** Go back to the first frame, for a clip that is out of sight until its next turn. */
  rewind?: boolean;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Classes for the still and the clip alike, e.g. a hover zoom. */
  pictureClassName?: string;
  onStart?: () => void;
  /** How far the clip is, 0 to 1, on every frame while it runs. */
  onProgress?: (at: number) => void;
  /** At the end of the clip. Return true to run it again; without this it loops. */
  onEnd?: () => boolean;
  onTrouble?: () => void;
};

/** A product's quick reel. It opens on its own first frame, so the still turns into the clip without a jump. */
export function WorkReel({ reel, play, light = false, rewind = false, sizes, priority, className, pictureClassName, onStart, onProgress, onEnd, onTrouble }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const trouble = useEffectEvent(() => onTrouble?.());
  const tell = useEffectEvent((at: number) => onProgress?.(at));
  const tells = onProgress !== undefined;

  useEffect(() => {
    if (!play || url) return;
    let wanted = true;
    loadReel(reel, light).then(
      (address) => wanted && setUrl(address),
      () => wanted && trouble()
    );
    return () => {
      wanted = false;
    };
  }, [play, url, reel, light]);

  useEffect(() => {
    const el = video.current;
    if (!el || !url) return;
    if (play) void el.play().catch(() => {});
    else el.pause();
  }, [play, url]);

  useEffect(() => {
    if (rewind && video.current) video.current.currentTime = 0;
  }, [rewind]);

  useEffect(() => {
    if (!play || !rolling || !tells) return;
    let frame = 0;
    const follow = () => {
      const el = video.current;
      if (el?.duration) tell(el.currentTime / el.duration);
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [play, rolling, tells]);

  const picture = cn("absolute inset-0 size-full object-cover", pictureClassName);
  return (
    <div aria-hidden className={cn("relative isolate overflow-hidden bg-ink-surface select-none", className)}>
      {/* Already cut to size and compressed by scripts/reels.mjs, so nothing re-encodes it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${reel.base}/small.webp`}
        srcSet={`${reel.base}/small.webp 720w, ${reel.base}/still.webp 1440w`}
        sizes={sizes}
        alt=""
        width={1440}
        height={960}
        draggable={false}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={picture}
      />
      {url && (
        <video
          ref={video}
          src={url}
          muted
          playsInline
          loop={!onEnd}
          preload="auto"
          onPlaying={() => {
            setRolling(true);
            onStart?.();
          }}
          onEnded={(e) => {
            if (!onEnd?.()) return;
            e.currentTarget.currentTime = 0;
            void e.currentTarget.play().catch(() => {});
          }}
          onError={onTrouble}
          className={cn(picture, "transition-opacity duration-300", rolling ? "opacity-100" : "opacity-0")}
        />
      )}
    </div>
  );
}
