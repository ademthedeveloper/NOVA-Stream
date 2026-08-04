// Provider registry & universal URL builder.
// `PROVIDER_CHAIN` defines the smart-fallback order (primary → fallback).

import { peachifyProvider } from "./peachify";
import { vidapiProvider } from "./vidapi";
import { vidfastProvider } from "./vidfast";
import { movies111Provider } from "./111movies";
import type { MediaType, PlayerSettings, Provider } from "./types";

export * from "./types";
export { peachifyProvider } from "./peachify";
export { vidapiProvider } from "./vidapi";
export { vidfastProvider } from "./vidfast";
export { movies111Provider } from "./111movies";

export const PROVIDERS: Provider[] = [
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

export const DEFAULT_PROVIDER_ID = "peachify";

export function getProvider(id: string | null | undefined): Provider {
  return (id && PROVIDERS_BY_ID[id]) || peachifyProvider;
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
    startAt,
    autoNext,
    autoPlay: true,
  };
  return type === "movie"
    ? provider.movieUrl(mediaId, imdbId, opts)
    : provider.tvUrl(mediaId, season ?? 1, episode ?? 1, imdbId, opts);
}
