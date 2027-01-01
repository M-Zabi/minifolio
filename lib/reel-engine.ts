/**
 * Getting a film's pieces into a <video>, whatever the browser.
 *
 * The films are HLS streams of plain static files (see scripts/reels.mjs). Safari plays HLS itself; everyone else goes
 * through hls.js, which is only downloaded when a film is first played.
 */
import type { Film, Picture } from "@/lib/reels";

/** What each version asks of the browser. The first that plays smoothly wins. */
const NEEDS: Record<Picture, { codec: string; width: number; height: number; framerate: number }> = {
  "wide-av1": { codec: "av01.0.12M.10", width: 2560, height: 1440, framerate: 60 },
  "wide-hevc": { codec: "hvc1.2.4.L150.B0", width: 2560, height: 1440, framerate: 60 },
  "wide-h264": { codec: "avc1.64001f", width: 1280, height: 720, framerate: 30 },
  "tall-av1": { codec: "av01.0.09M.10", width: 1080, height: 1920, framerate: 60 },
  "tall-hevc": { codec: "hvc1.2.4.L123.B0", width: 1080, height: 1920, framerate: 60 },
};
const HLS = "application/vnd.apple.mpegurl";
const mime = (p: Picture) => `video/mp4; codecs="${NEEDS[p].codec}"`;

export type Quality = "full" | "light";
export type Source = { by: "browser" | "hls.js"; picture: Picture };

/** Safari, on any Apple device. Chrome has started to claim HLS as well, but hls.js serves it better. */
const isSafari = () => "webkitSupportsPresentationMode" in HTMLVideoElement.prototype;

/** Which version to play, or null when this browser can play none of them. */
export async function choose(video: HTMLVideoElement, film: Film, { tall, quality }: { tall: boolean; quality: Quality }): Promise<Source | null> {
  const wide: Picture[] = quality === "light" ? ["wide-h264"] : ["wide-av1", "wide-hevc", "wide-h264"];
  const order = (tall && quality === "full" ? (["tall-av1", "tall-hevc", ...wide] as Picture[]) : wide).filter((p) => film.rate[p]);

  if (video.canPlayType(HLS) && (isSafari() || typeof MediaSource === "undefined")) {
    // HEVC is decoded in hardware on every Apple device; AV1 only on recent ones.
    const picture = order.find((p) => !p.endsWith("av1") && video.canPlayType(mime(p)));
    return picture ? { by: "browser", picture } : null;
  }

  if (typeof MediaSource === "undefined") return null;
  const playable = order.filter((p) => MediaSource.isTypeSupported(mime(p)));
  for (const picture of playable) if (await isSmooth(film, picture)) return { by: "hls.js", picture };
  // Nothing promises to be smooth: the lightest is the best bet.
  return playable.length ? { by: "hls.js", picture: playable[playable.length - 1] } : null;
}

async function isSmooth(film: Film, picture: Picture) {
  const { width, height, framerate } = NEEDS[picture];
  try {
    const answer = await navigator.mediaCapabilities.decodingInfo({
      type: "media-source",
      video: { contentType: mime(picture), width, height, framerate, bitrate: film.rate[picture] ?? 1_500_000 },
    });
    return answer.supported && answer.smooth;
  } catch {
    // Browsers without the API still said the type is supported.
    return true;
  }
}

/** The build reads this check too, and leaves the library's half megabyte out of the Worker. */
const library = () => (typeof window === "undefined" ? Promise.reject(new Error("Films play in browsers only.")) : import("hls.js"));

/** Fetches hls.js ahead of time, so pressing play starts the film and not a download. */
export function warm() {
  if (!isSafari()) void library().catch(() => {});
}

/**
 * How long to wait for a file before asking again. A piece nobody nearby has asked for yet is fetched from far away, and
 * now and then that stalls. A second request often gets through while the first is stuck, so it isn't waited out.
 */
const PATIENCE = {
  default: {
    maxTimeToFirstByteMs: 4500,
    maxLoadTimeMs: 90_000,
    timeoutRetry: { maxNumRetry: 14, retryDelayMs: 0, maxRetryDelayMs: 0 },
    errorRetry: { maxNumRetry: 10, retryDelayMs: 400, maxRetryDelayMs: 4000 },
  },
};

/** Points the video at a version of the film. Resolves to a function that lets go of it again. */
export async function attach(video: HTMLVideoElement, film: Film, source: Source, { at, onFail }: { at: number; onFail: () => void }): Promise<() => void> {
  const url = `${film.base}/${source.picture}.m3u8`;

  if (source.by === "browser") {
    const jump = () => {
      if (at > 0) video.currentTime = at;
    };
    video.addEventListener("loadedmetadata", jump, { once: true });
    video.addEventListener("error", onFail);
    video.src = url;
    return () => {
      video.removeEventListener("loadedmetadata", jump);
      video.removeEventListener("error", onFail);
      video.removeAttribute("src");
      video.load();
    };
  }

  const { default: Hls } = await library();
  const hls = new Hls({
    startPosition: at,
    // The pieces are MP4 already, so there is nothing for a worker to repackage.
    enableWorker: false,
    // Far enough ahead that a stalled piece has time to come through before it is needed.
    maxBufferLength: 40,
    maxMaxBufferLength: 60,
    backBufferLength: 60,
    manifestLoadPolicy: PATIENCE,
    playlistLoadPolicy: PATIENCE,
    fragLoadPolicy: PATIENCE,
  });
  let retries = 0;
  hls.on(Hls.Events.ERROR, (_event, error) => {
    if (!error.fatal) return;
    if (error.type === Hls.ErrorTypes.MEDIA_ERROR && retries++ < 2) hls.recoverMediaError();
    else {
      hls.destroy();
      onFail();
    }
  });
  hls.loadSource(url);
  hls.attachMedia(video);
  return () => hls.destroy();
}

/* ----------------------------------------------------------------------------
 * One film at a time, and films that start themselves
 * ------------------------------------------------------------------------- */

let onScreen: HTMLVideoElement | null = null;

/** Takes the floor: whatever else was playing stops. */
export function takeFloor(video: HTMLVideoElement) {
  if (onScreen && onScreen !== video) onScreen.pause();
  onScreen = video;
}
export const hasFloor = (video: HTMLVideoElement | null) => video !== null && onScreen === video;
export function leaveFloor(video: HTMLVideoElement) {
  if (onScreen === video) onScreen = null;
}

/** Following a link to a film means "play it". The next page picks this up; a page opened any other way stays quiet. */
let armed: string | null = null;
export const arm = (slug: string) => {
  armed = slug;
};
export function isArmed(slug: string) {
  const yes = armed === slug;
  if (yes) armed = null;
  return yes;
}

/* ----------------------------------------------------------------------------
 * What the viewer prefers, kept in their own browser
 * ------------------------------------------------------------------------- */

const KEY = "zk-reel";
export type Prefs = { volume: number; muted: boolean; quality: Quality };
const DEFAULTS: Prefs = { volume: 1, muted: false, quality: "full" };

export function readPrefs(): Prefs {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Prefs>;
    return {
      volume: typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : DEFAULTS.volume,
      muted: saved.muted === true,
      quality: saved.quality === "light" ? "light" : "full",
    };
  } catch {
    return DEFAULTS;
  }
}

export function savePrefs(change: Partial<Prefs>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readPrefs(), ...change }));
  } catch {}
}
