// VidFast — the SECONDARY streaming provider.
// Used automatically when Peachify is unavailable, or when the user manually
// selects it. TMDb IDs only.

import type { Provider } from "./types";

export const vidfastProvider: Provider = {
  id: "vidfast",
  name: "VidFast",
  priority: 2,
  supports: ["movie", "tv"],
  supportsIMDb: false,
  supportsPostMessage: false,
  origin: "https://vidfast.vc",
  movieUrl: (id) => `https://vidfast.vc/movie/${id}?autoPlay=true`,
  tvUrl: (id, season, episode) =>
    `https://vidfast.vc/tv/${id}/${season}/${episode}?autoPlay=true`,
};
