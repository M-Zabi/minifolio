/** Spotify's iFrame API: https://developer.spotify.com/documentation/embeds/references/iframe-api */

export type PlaybackUpdate = { data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number; playingURI?: string } };

export type SpotifyController = {
  loadEntity(uri: string): void;
  play(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
  addListener(event: "ready", handler: () => void): void;
  addListener(event: "playback_update", handler: (update: PlaybackUpdate) => void): void;
};

type SpotifyApi = {
  createController(element: HTMLElement, options: { uri: string; width: string | number; height: string | number }, callback: (controller: SpotifyController) => void): void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void;
  }
}

let api: Promise<SpotifyApi> | null = null;

/** Loads Spotify's script once. Call it only after someone asks for music: until then, nothing is sent to Spotify. */
export function loadSpotify(): Promise<SpotifyApi> {
  api ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      api = null; // blocked or offline: let the next press try again
      script.remove();
      reject(new Error("Spotify's player didn't load"));
    };
    document.body.append(script);
  });
  return api;
}
