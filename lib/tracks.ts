/**
 * What's on the turntable. These are commercial recordings, so none of them are hosted here:
 * the player streams each one through Spotify's official embed. `id` is the Spotify track id of
 * the official release.
 */
export type Track = {
  id: string;
  title: string;
  /** What the track is called on Spotify, when that differs. */
  release?: string;
  composer: string;
  game: string;
  studio: string;
  length: string;
};

export const tracks: readonly Track[] = [
  { id: "761SMhVKJlJlUCUveNcq1m", title: "Kaer Morhen", composer: "Marcin Przybyłowicz", game: "The Witcher 3: Wild Hunt", studio: "CD PROJEKT RED", length: "2:35" },
  { id: "0zCqrZ8SEdkzSmhFlRTHlQ", title: "The Wolven Storm", release: "Wolven Storm - English", composer: "Marcin Przybyłowicz", game: "The Witcher 3: Wild Hunt", studio: "CD PROJEKT RED", length: "3:18" },
  { id: "7vxm7wrXWm3OboCmZrwu16", title: "Shaman Village", composer: "Tsukasa Saitoh", game: "Elden Ring: Shadow of the Erdtree", studio: "FromSoftware", length: "2:07" },
  { id: "103VCGYu5vcznv478Gyfh9", title: "Secunda", composer: "Jeremy Soule", game: "The Elder Scrolls V: Skyrim", studio: "Bethesda", length: "2:03" },
  { id: "37nRFrtnX9wEizUKUpqexX", title: "Crysis 2 Main Theme", release: "Epilogue", composer: "Hans Zimmer", game: "Crysis 2", studio: "Crytek and EA", length: "3:17" },
];

export const spotifyUrl = (track: Track) => `https://open.spotify.com/track/${track.id}`;
