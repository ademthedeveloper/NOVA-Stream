// Peachify — the PRIMARY streaming provider.
// Rich embed with postMessage progress events, dub/sub, quality, server and
// resume support. TMDb IDs are preferred; IMDb IDs are accepted as a fallback.

import type { Provider, ProviderOptions } from "./types";

export const PEACHIFY_BASE = "https://peachify.pro";
export const PEACHIFY_ORIGIN = "https://peachify.pro";

/** Translate player options into the Peachify query string. */
function buildQuery(opts: ProviderOptions = {}): string {
  const p = new URLSearchParams();

  // Audio / dub
  if (opts.dub && opts.dub !== "Off") p.set("dub", opts.dub);
  // Subtitles
  if (opts.sub && opts.sub !== "Off") p.set("sub", opts.sub);
  // Quality (omit "auto" so the player decides)
  if (opts.quality && opts.quality !== "auto") p.set("quality", opts.quality);
  // Server (omit "auto")
  if (opts.server && opts.server !== "auto") p.set("server", opts.server);
  // Resume position
  if (typeof opts.startAt === "number" && opts.startAt > 3) {
    p.set("startAt", String(Math.floor(opts.startAt)));
  }
  // TV auto-next countdown
  if (typeof opts.autoNext === "number") p.set("autoNext", String(opts.autoNext));
  // Next-button visibility
  if (opts.showNextBtn === false) p.set("showNextBtn", "false");
  // Autoplay (defaults on)
  p.set("autoPlay", opts.autoPlay === false ? "false" : "true");
  // Accent color
  if (opts.accent) p.set("accent", opts.accent.replace("#", ""));
  // Hide embed UI chrome
  if (opts.hideControls) {
    ["pip", "cast", "servers", "captions", "quality", "settings"].forEach((k) =>
      p.set(k, "hide")
    );
  }

  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

/** Prefer the TMDb id; fall back to an IMDb id when no TMDb id is supplied. */
function idSegment(id: string | number, imdbId: string | null): string {
  if (id !== undefined && id !== null && id !== "") return String(id);
  if (imdbId) return imdbId;
  return String(id);
}

export const peachifyProvider: Provider = {
  id: "peachify",
  name: "Peachify",
  priority: 1,
  supports: ["movie", "tv"],
  supportsIMDb: true,
  supportsPostMessage: true,
  origin: PEACHIFY_ORIGIN,
  appearance: {
    color: "#8b5cf6",
    emoji: "🟣",
    tagline: "Recommended",
    speed: "Instant",
    status: "online",
    features: ["4K", "Subtitles", "Resume", "Auto-next", "Multi-server"],
  },
  movieUrl: (id, imdbId, opts) =>
    `${PEACHIFY_BASE}/embed/movie/${idSegment(id, imdbId)}${buildQuery(opts)}`,
  tvUrl: (id, season, episode, imdbId, opts) =>
    `${PEACHIFY_BASE}/embed/tv/${idSegment(id, imdbId)}/${season}/${episode}${buildQuery(opts)}`,
};
