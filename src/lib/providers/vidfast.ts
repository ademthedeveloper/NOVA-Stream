// VidFast — TERTIARY (lightweight backup) provider. TMDb IDs only.

import type { Provider } from "./types";

export const vidfastProvider: Provider = {
  id: "vidfast",
  name: "VidFast",
  priority: 3,
  supports: ["movie", "tv"],
  supportsIMDb: false,
  supportsPostMessage: false,
  origin: "https://vidfast.vc",
  appearance: {
    color: "#6b7280",
    emoji: "⚫",
    tagline: "Lightweight",
    speed: "Fast",
    status: "stable",
    features: ["Lite", "Autoplay", "Backup"],
  },
  movieUrl: (id) => `https://vidfast.vc/movie/${id}?autoPlay=true`,
  tvUrl: (id, season, episode) =>
    `https://vidfast.vc/tv/${id}/${season}/${episode}?autoPlay=true`,
};
