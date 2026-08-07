// Multi-provider streaming engine — shared types & contracts.
// Every provider exposes the same interface so the player can treat them
// interchangeably and fall back gracefully.

export type MediaType = "movie" | "tv";

/** Persisted player preferences (language, subtitles, quality, etc.). */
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
  /** Whether new streams start playing automatically. */
  autoplay: boolean;
  /** Whether the next TV episode plays automatically. */
  autoNext: boolean;
  /** Whether to remember & resume the watch position. */
  rememberPlayback: boolean;
}

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
  dub: "English",
  sub: "English",
  quality: "auto",
  server: "auto",
  accent: "10b981",
  autoplay: true,
  autoNext: true,
  rememberPlayback: true,
};

/** Display metadata for the provider selector & badges. */
export interface ProviderAppearance {
  /** Brand color (hex) used for the badge dot / accents. */
  color: string;
  /** Emoji glyph shown in the selector. */
  emoji: string;
  /** Short marketing tagline, e.g. "Default · Ad-free". */
  tagline: string;
  /** Perceived speed label. */
  speed: string;
  /** Availability label. */
  status: "online" | "beta" | "stable";
  /** Highlighted feature list. */
  features: string[];
}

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

/**
 * The universal provider contract. Implementations live in
 * vidcore.ts, peachify.ts, vidapi.ts, vidfast.ts and 111movies.ts.
 */
export interface Provider {
  id: string;
  name: string;
  priority: number;

  // Capability flags — drive the UI, smart selection & resume logic.
  supportsMovie: boolean;
  supportsTV: boolean;
  supportsTMDB: boolean;
  supportsIMDb: boolean;
  supportsResume: boolean;
  supportsSubtitles: boolean;
  supportsAudioTracks: boolean;
  supportsQualitySelection: boolean;
  supportsProgressEvents: boolean;

  /** Embed origin, used to whitelist postMessage senders. */
  origin: string;
  /** UI metadata for the provider selector. */
  appearance: ProviderAppearance;

  /** Generate a movie embed URL. */
  getMovieUrl(
    id: string | number,
    imdbId: string | null,
    opts?: ProviderOptions
  ): string;
  /** Generate a TV embed URL. */
  getTvUrl(
    id: string | number,
    season: number,
    episode: number,
    imdbId: string | null,
    opts?: ProviderOptions
  ): string;
  /** Legacy alias for getMovieUrl (kept for backwards compatibility). */
  movieUrl(
    id: string | number,
    imdbId: string | null,
    opts?: ProviderOptions
  ): string;
  /** Legacy alias for getTvUrl (kept for backwards compatibility). */
  tvUrl(
    id: string | number,
    season: number,
    episode: number,
    imdbId: string | null,
    opts?: ProviderOptions
  ): string;
  /** Best-effort reachability probe (used for the status indicator). */
  healthCheck(): Promise<boolean>;
}
