// VidAPI — TERTIARY provider.
// Resume (resumeAt), multi-audio, quality, subtitle URL/language, progress
// events (PLAYER_EVENT: player_status/player_progress/player_duration).

import type { Provider, ProviderOptions } from "./types";
import { probeOrigin } from "./probe";

const BASE = "https://vidapi.xyz";

function buildQuery(opts: ProviderOptions = {}): string {
  const p = new URLSearchParams();
  if (typeof opts.startAt === "number" && opts.startAt > 3) {
    p.set("resumeAt", String(Math.floor(opts.startAt)));
  }
  if (opts.quality && opts.quality !== "auto") p.set("quality", opts.quality);
  if (opts.dub && opts.dub !== "Off") p.set("lang", opts.dub);
  if (opts.sub && opts.sub !== "Off") p.set("subtitles", opts.sub);
  if (opts.accent) p.set("color", opts.accent.replace("#", ""));
  p.set("autoPlay", opts.autoPlay === false ? "false" : "true");
  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

function idSegment(id: string | number, imdbId: string | null): string {
  if (id !== undefined && id !== null && id !== "") return String(id);
  if (imdbId) return imdbId;
  return String(id);
}

export const vidapiProvider: Provider = {
  id: "vidapi",
  name: "VidAPI",
  priority: 3,
  supportsMovie: true,
  supportsTV: true,
  supportsTMDB: true,
  supportsIMDb: true,
  supportsResume: true,
  supportsSubtitles: true,
  supportsAudioTracks: true,
  supportsQualitySelection: true,
  supportsProgressEvents: true,
  origin: BASE,
  appearance: {
    color: "#3b82f6",
    emoji: "🔵",
    tagline: "High quality",
    speed: "Fast",
    status: "online",
    features: ["Up to 4K", "Multi-audio", "Resume", "Subtitles"],
  },
  getMovieUrl: (id, imdbId, opts) =>
    `${BASE}/embed/movie/${idSegment(id, imdbId)}${buildQuery(opts)}`,
  movieUrl: (id, imdbId, opts) =>
    `${BASE}/embed/movie/${idSegment(id, imdbId)}${buildQuery(opts)}`,
  getTvUrl: (id, season, episode, imdbId, opts) =>
    `${BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}${buildQuery(opts)}`,
  tvUrl: (id, season, episode, imdbId, opts) =>
    `${BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}${buildQuery(opts)}`,
  healthCheck: async () => probeOrigin(BASE),
};
