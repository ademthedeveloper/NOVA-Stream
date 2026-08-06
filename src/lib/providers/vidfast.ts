// VidFast — QUATERNARY (lightweight backup) provider. TMDb IDs only.

import type { Provider } from "./types";
import { probeOrigin } from "./probe";

const BASE = "https://vidfast.vc";

export const vidfastProvider: Provider = {
  id: "vidfast",
  name: "VidFast",
  priority: 4,
  supportsMovie: true,
  supportsTV: true,
  supportsTMDB: true,
  supportsIMDb: false,
  supportsResume: false,
  supportsSubtitles: false,
  supportsAudioTracks: false,
  supportsQualitySelection: false,
  supportsProgressEvents: false,
  origin: BASE,
  appearance: {
    color: "#6b7280",
    emoji: "⚫",
    tagline: "Lightweight",
    speed: "Fast",
    status: "stable",
    features: ["Lite", "Autoplay", "Backup"],
  },
  getMovieUrl: (id) => `${BASE}/movie/${id}?autoPlay=true`,
  movieUrl: (id) => `${BASE}/movie/${id}?autoPlay=true`,
  getTvUrl: (id, season, episode) =>
    `${BASE}/tv/${id}/${season}/${episode}?autoPlay=true`,
  tvUrl: (id, season, episode) =>
    `${BASE}/tv/${id}/${season}/${episode}?autoPlay=true`,
  healthCheck: async () => probeOrigin(BASE),
};
