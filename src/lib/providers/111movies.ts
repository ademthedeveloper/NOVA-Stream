// 111Movies — FINAL FALLBACK provider.
// Accepts TMDb IDs and IMDb IDs (with the tt prefix), e.g. tt6263850.

import type { Provider } from "./types";

export const movies111Provider: Provider = {
  id: "111movies",
  name: "111Movies",
  priority: 4,
  supports: ["movie", "tv"],
  supportsIMDb: true,
  supportsPostMessage: false,
  origin: "https://111movies.net",
  appearance: {
    color: "#22c55e",
    emoji: "🟢",
    tagline: "Last resort",
    speed: "Standard",
    status: "stable",
    features: ["IMDb", "TMDB", "Fallback"],
  },
  movieUrl: (id, imdbId) => `https://111movies.net/movie/${id ?? imdbId}`,
  tvUrl: (id, season, episode, imdbId) =>
    `https://111movies.net/tv/${id ?? imdbId}/${season}/${episode}`,
};
