// Provider registry & universal URL builder.
// `PROVIDER_CHAIN` defines the smart-fallback order (priority ascending):
// VidCore → Peachify → VidAPI → VidFast → 111Movies.

import { vidcoreProvider } from "./vidcore";
import { peachifyProvider } from "./peachify";
import { vidapiProvider } from "./vidapi";
import { vidfastProvider } from "./vidfast";
import { movies111Provider } from "./111movies";
import type { MediaType, PlayerSettings, Provider } from "./types";

export * from "./types";
export { probeOrigin } from "./probe";
export { vidcoreProvider } from "./vidcore";
export { peachifyProvider } from "./peachify";
export { vidapiProvider } from "./vidapi";
export { vidfastProvider } from "./vidfast";
export { movies111Provider } from "./111movies";

export const PROVIDERS: Provider[] = [
  vidcoreProvider,
  peachifyProvider,
  vidapiProvider,
  vidfastProvider,
  movies111Provider,
];

export const PROVIDERS_BY_ID: Record<string, Provider> = Object.fromEntries(
  PROVIDERS.map((p) => [p.id, p])
);

/** Ordered chain used for smart fallback (priority ascending). */
export const PROVIDER_CHAIN: Provider[] = [...PROVIDERS].sort(
  (a, b) => a.priority - b.priority
);

export const DEFAULT_PROVIDER_ID = "vidcore";

export function getProvider(id: string | null | undefined): Provider {
  return (id && PROVIDERS_BY_ID[id]) || vidcoreProvider;
}

/** Next provider in the fallback chain, or null if `id` is last. */
export function nextProviderId(id: string): string | null {
  const idx = PROVIDER_CHAIN.findIndex((p) => p.id === id);
  if (idx < 0 || idx >= PROVIDER_CHAIN.length - 1) return null;
  return PROVIDER_CHAIN[idx + 1].id;
}

/** Build a ready-to-embed URL for any provider + media combination. */
export function buildEmbedUrl(
  providerId: string,
  type: MediaType,
  mediaId: number | string,
  imdbId: string | null,
  settings: PlayerSettings,
  season?: number,
  episode?: number,
  startAt?: number,
  autoNext?: number
): string {
  const provider = getProvider(providerId);
  const opts = {
    dub: settings.dub,
    sub: settings.sub,
    quality: settings.quality,
    server: settings.server,
    accent: settings.accent,
    startAt: provider.supportsResume ? startAt : undefined,
    autoNext,
    autoPlay: settings.autoplay !== false,
  };
  return type === "movie"
    ? provider.getMovieUrl(mediaId, imdbId, opts)
    : provider.getTvUrl(mediaId, season ?? 1, episode ?? 1, imdbId, opts);
}
