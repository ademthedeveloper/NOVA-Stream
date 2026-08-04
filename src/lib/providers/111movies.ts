// 111Movies — the FALLBACK streaming provider (last resort).
// Accepts TMDb IDs and IMDb IDs (with the tt prefix), e.g. tt6263850.

import type { Provider } from "./types";

export const movies111Provider: Provider = {
  id: "111movies",
  name: "111Movies",
  priority: 3,
  supports: ["movie", "tv"],
  supportsIMDb: true,
  supportsPostMessage: false,
  origin: "https://111movies.net",
  movieUrl: (id, imdbId) => `https://111movies.net/movie/${id ?? imdbId}`,
  tvUrl: (id, season, episode, imdbId) =>
    `https://111movies.net/tv/${id ?? imdbId}/${season}/${episode}`,
};
