// VidAPI — SECONDARY provider.
// Full embed with postMessage events, resume (resumeAt), multi-audio & quality.
// Accepts IMDb (tt…) and TMDb IDs. See https://vidapi.xyz

import type { Provider, ProviderOptions } from "./types";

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
  priority: 2,
  supports: ["movie", "tv"],
  supportsIMDb: true,
  supportsPostMessage: true,
  origin: BASE,
  appearance: {
    color: "#3b82f6",
    emoji: "🔵",
    tagline: "High quality",
    speed: "Fast",
    status: "online",
    features: ["Up to 4K", "Multi-audio", "Resume", "Subtitles"],
  },
  movieUrl: (id, imdbId, opts) =>
    `${BASE}/embed/movie/${idSegment(id, imdbId)}${buildQuery(opts)}`,
  tvUrl: (id, season, episode, imdbId, opts) =>
    `${BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}${buildQuery(opts)}`,
};
