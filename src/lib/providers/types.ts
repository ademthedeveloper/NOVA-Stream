// Multi-provider streaming engine — shared types & contracts.
// The player is never hard-coded to a single source; every provider implements
// this interface so the UI can swap them freely.

export type MediaType = "movie" | "tv";

/** Persisted player preferences (language, subtitles, quality, server). */
export interface PlayerSettings {
  /** Preferred audio / dub language. */
  dub: string;
  /** Preferred subtitle language (or "Off"). */
  sub: string;
  /** Quality preference: "auto" | "1080" | "720". */
  quality: string;
  /** Server preference: "auto" | "iron" | "spider" | "multi". */
  server: string;
  /** Custom accent color (hex, no #) forwarded to the player. */
  accent: string;
}

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
  dub: "English",
  sub: "English",
  quality: "auto",
  server: "auto",
  accent: "E50914",
};

/** Options translated into provider query parameters. */
export interface ProviderOptions {
  dub?: string;
  sub?: string;
  quality?: string;
  server?: string;
  /** Resume position in seconds. */
  startAt?: number;
  /** TV auto-next countdown in seconds. */
  autoNext?: number;
  showNextBtn?: boolean;
  autoPlay?: boolean;
  accent?: string;
  /** Hide the embed's chrome (pip/cast/servers/captions/quality/settings). */
  hideControls?: boolean;
}

export interface Provider {
  /** Stable id, e.g. "peachify". */
  id: string;
  /** Human label, e.g. "Peachify". */
  name: string;
  /** Fallback priority — 1 is primary. */
  priority: number;
  /** Media types this provider can serve. */
  supports: MediaType[];
  /** Whether IMDb IDs (tt…) are accepted in addition to TMDb IDs. */
  supportsIMDb: boolean;
  /** Whether the provider emits window.postMessage events. */
  supportsPostMessage: boolean;
  /** Embed origin, used to whitelist postMessage senders. */
  origin: string;
  /** Generate a movie embed URL. */
  movieUrl: (
    id: string | number,
    imdbId: string | null,
    opts?: ProviderOptions
  ) => string;
  /** Generate a TV embed URL. */
  tvUrl: (
    id: string | number,
    season: number,
    episode: number,
    imdbId: string | null,
    opts?: ProviderOptions
  ) => string;
}
