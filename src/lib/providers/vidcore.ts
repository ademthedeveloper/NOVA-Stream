// VidCore — the PRIMARY default provider.
// Clean, ad-free, high-performance: 4K adaptive HLS, multi-audio, global CDN.
// Endpoints: https://vidcore.org/embed/movie/{tmdb_id} and /embed/tv/{id}/{s}/{e}

import type { Provider } from "./types";
import { probeOrigin } from "./probe";

export const VIDCORE_BASE = "https://vidcore.org";

function idSegment(id: string | number, imdbId: string | null): string {
  if (id !== undefined && id !== null && id !== "") return String(id);
  if (imdbId) return imdbId;
  return String(id);
}

export const vidcoreProvider: Provider = {
  id: "vidcore",
  name: "VidCore",
  priority: 1,
  supportsMovie: true,
  supportsTV: true,
  supportsTMDB: true,
  supportsIMDb: false,
  supportsResume: false,
  supportsSubtitles: true,
  supportsAudioTracks: true,
  supportsQualitySelection: true,
  supportsProgressEvents: false,
  origin: VIDCORE_BASE,
  appearance: {
    color: "#f59e0b",
    emoji: "🥇",
    tagline: "Default · Ad-free",
    speed: "Instant",
    status: "online",
    features: ["4K HLS", "No ads", "Multi-audio", "Global CDN", "Mobile"],
  },
  getMovieUrl: (id, imdbId) =>
    `${VIDCORE_BASE}/embed/movie/${idSegment(id, imdbId)}`,
  movieUrl: (id, imdbId) =>
    `${VIDCORE_BASE}/embed/movie/${idSegment(id, imdbId)}`,
  getTvUrl: (id, season, episode, imdbId) =>
    `${VIDCORE_BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}`,
  tvUrl: (id, season, episode, imdbId) =>
    `${VIDCORE_BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}`,
  healthCheck: async () => probeOrigin(VIDCORE_BASE),
};
