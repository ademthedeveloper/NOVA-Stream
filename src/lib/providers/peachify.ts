// Peachify — SECONDARY provider (used when VidCore is unavailable).
// Rich embed: resume, dub/sub, quality, server, accent, progress events.

import type { Provider, ProviderOptions } from "./types";
import { probeOrigin } from "./probe";

export const PEACHIFY_BASE = "https://peachify.pro";
export const PEACHIFY_ORIGIN = "https://peachify.pro";

/** Translate player options into the Peachify query string. */
function buildQuery(opts: ProviderOptions = {}): string {
  const p = new URLSearchParams();
  if (opts.dub && opts.dub !== "Off") p.set("dub", opts.dub);
  if (opts.sub && opts.sub !== "Off") p.set("sub", opts.sub);
  if (opts.quality && opts.quality !== "auto") p.set("quality", opts.quality);
  if (opts.server && opts.server !== "auto") p.set("server", opts.server);
  if (typeof opts.startAt === "number" && opts.startAt > 3) {
    p.set("startAt", String(Math.floor(opts.startAt)));
  }
  if (typeof opts.autoNext === "number") p.set("autoNext", String(opts.autoNext));
  if (opts.showNextBtn === false) p.set("showNextBtn", "false");
  p.set("autoPlay", opts.autoPlay === false ? "false" : "true");
  if (opts.accent) p.set("accent", opts.accent.replace("#", ""));
  if (opts.hideControls) {
    ["pip", "cast", "servers", "captions", "quality", "settings"].forEach((k) =>
      p.set(k, "hide")
    );
  }
  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

function idSegment(id: string | number, imdbId: string | null): string {
  if (id !== undefined && id !== null && id !== "") return String(id);
  if (imdbId) return imdbId;
  return String(id);
}

export const peachifyProvider: Provider = {
  id: "peachify",
  name: "Peachify",
  priority: 2,
  supportsMovie: true,
  supportsTV: true,
  supportsTMDB: true,
  supportsIMDb: true,
  supportsResume: true,
  supportsSubtitles: true,
  supportsAudioTracks: true,
  supportsQualitySelection: true,
  supportsProgressEvents: true,
  origin: PEACHIFY_ORIGIN,
  appearance: {
    color: "#8b5cf6",
    emoji: "🟣",
    tagline: "Feature-rich",
    speed: "Fast",
    status: "online",
    features: ["Resume", "Subtitles", "Auto-next", "Multi-server"],
  },
  getMovieUrl: (id, imdbId, opts) =>
    `${PEACHIFY_BASE}/embed/movie/${idSegment(id, imdbId)}${buildQuery(opts)}`,
  movieUrl: (id, imdbId, opts) =>
    `${PEACHIFY_BASE}/embed/movie/${idSegment(id, imdbId)}${buildQuery(opts)}`,
  getTvUrl: (id, season, episode, imdbId, opts) =>
    `${PEACHIFY_BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}${buildQuery(opts)}`,
  tvUrl: (id, season, episode, imdbId, opts) =>
    `${PEACHIFY_BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}${buildQuery(opts)}`,
  healthCheck: async () => probeOrigin(PEACHIFY_ORIGIN),
};
