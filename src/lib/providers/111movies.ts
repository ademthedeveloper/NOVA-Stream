// 111Movies — FINAL FALLBACK provider.
// Accepts TMDb IDs and IMDb IDs (with the tt prefix), e.g. tt6263850.

import type { Provider } from "./types";
import { probeOrigin } from "./probe";

const BASE = "https://111movies.net";

export const movies111Provider: Provider = {
  id: "111movies",
  name: "111Movies",
  priority: 5,
  supportsMovie: true,
  supportsTV: true,
  supportsTMDB: true,
  supportsIMDb: true,
  supportsResume: false,
  supportsSubtitles: false,
  supportsAudioTracks: false,
  supportsQualitySelection: false,
  supportsProgressEvents: false,
  origin: BASE,
  appearance: {
    color: "#22c55e",
    emoji: "🟢",
    tagline: "Last resort",
    speed: "Standard",
    status: "stable",
    features: ["IMDb", "TMDB", "Fallback"],
  },
  getMovieUrl: (id, imdbId) => `${BASE}/movie/${id ?? imdbId}`,
  movieUrl: (id, imdbId) => `${BASE}/movie/${id ?? imdbId}`,
  getTvUrl: (id, season, episode, imdbId) =>
    `${BASE}/tv/${id ?? imdbId}/${season}/${episode}`,
  tvUrl: (id, season, episode, imdbId) =>
    `${BASE}/tv/${id ?? imdbId}/${season}/${episode}`,
  healthCheck: async () => probeOrigin(BASE),
};
