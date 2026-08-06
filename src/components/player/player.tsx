"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, RefreshCw, Play, Shuffle } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import {
  buildEmbedUrl,
  getProvider,
  nextProviderId,
  PROVIDER_CHAIN,
  type Provider,
} from "@/lib/providers";
import { parsePlayerEvent, PLAYER_ORIGINS } from "@/lib/player-events";
import { imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";

interface PlayerProps {
  type: "movie" | "tv";
  mediaId: number;
  imdbId?: string | null;
  title: string;
  season?: number;
  episode?: number;
  backdropPath?: string | null;
}

type Status = "loading" | "ready" | "switching" | "failed";

const WATCHDOG_MS = 12000;

/**
 * Minimal, immersive embedded player.
 *
 * The multi-source engine runs silently in the background (proactive health
 * probe + runtime watchdog) — no provider names or selectors are exposed in
 * the UI. While a source loads it shows a cinematic, full-bleed loader.
 */
export function Player({ type, mediaId, imdbId, title, season, episode, backdropPath }: PlayerProps) {
  const { preferredProvider, playerSettings, reportProgress, getResume } = useApp();

  const [activeId, setActiveId] = useState(preferredProvider);
  const [status, setStatus] = useState<Status>("loading");
  const [autoTried, setAutoTried] = useState<string[]>([]);
  const watchdog = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastReport = useRef(0);

  const startAt = playerSettings.rememberPlayback ? getResume(mediaId, season, episode) : 0;

  const url = useMemo(
    () =>
      buildEmbedUrl(
        activeId,
        type,
        mediaId,
        imdbId ?? null,
        playerSettings,
        season,
        episode,
        startAt
      ),
    [activeId, type, mediaId, imdbId, playerSettings, season, episode, startAt]
  );

  /* Preferred source first, then the rest of the chain by priority. */
  const orderedProviders: Provider[] = useMemo(() => {
    const pref = getProvider(preferredProvider);
    return [pref, ...PROVIDER_CHAIN.filter((p) => p.id !== pref.id)];
  }, [preferredProvider]);

  /* Proactive health probe: start on the first reachable provider. */
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setAutoTried([]);
    (async () => {
      const results = await Promise.all(
        orderedProviders.map((p) => p.healthCheck().then((ok) => ({ id: p.id, ok })))
      );
      if (cancelled) return;
      const firstHealthy =
        orderedProviders.find((p) => results.find((r) => r.id === p.id)?.ok) ?? orderedProviders[0];
      if (firstHealthy.id !== activeId) setActiveId(firstHealthy.id);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferredProvider, mediaId, type, season, episode]);

  /* Runtime watchdog: cascade to the next source on load failure. */
  const fail = useCallback(() => {
    const nxt = nextProviderId(activeId);
    if (nxt && !autoTried.includes(nxt)) {
      setAutoTried((t) => [...t, nxt]);
      setStatus("switching");
      setActiveId(nxt);
    } else {
      setStatus("failed");
    }
  }, [activeId, autoTried]);

  useEffect(() => {
    setStatus("loading");
    watchdog.current = setTimeout(() => {
      setStatus((s) => (s === "ready" ? "ready" : "switching"));
      fail();
    }, WATCHDOG_MS);
    return () => {
      if (watchdog.current) clearTimeout(watchdog.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, mediaId, type, season, episode]);

  const markReady = useCallback(() => {
    if (watchdog.current) clearTimeout(watchdog.current);
    setStatus("ready");
  }, []);

  /* Silent progress tracking (continue watching / resume). */
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!PLAYER_ORIGINS.has(e.origin)) return;
      const evt = parsePlayerEvent(e.data);
      if (!evt || typeof evt.time !== "number") return;
      if (!playerSettings.rememberPlayback) return;
      const now = Date.now();
      if (now - lastReport.current > 4000) {
        lastReport.current = now;
        reportProgress({
          id: mediaId,
          type,
          title,
          poster_path: null,
          backdrop_path: null,
          vote_average: 0,
          season,
          episode,
          time: evt.time,
          duration: evt.duration ?? 0,
          provider: activeId,
        });
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [mediaId, type, title, season, episode, activeId, playerSettings.rememberPlayback, reportProgress]);

  const retry = () => {
    setAutoTried([]);
    setActiveId(preferredProvider);
  };

  // Manually cycle to the next source without exposing any provider names.
  // Useful when an embed loads but the title isn't actually playable there.
  const switchSource = () => {
    const idx = orderedProviders.findIndex((p) => p.id === activeId);
    const next = orderedProviders[(idx + 1) % orderedProviders.length];
    setAutoTried([]);
    setStatus("loading");
    setActiveId(next.id);
  };

  return (
    <div className="group relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-black">
      {/* The embedded source (loaded behind the cinematic overlay) */}
      <iframe
        key={url}
        src={url}
        title={title}
        loading="lazy"
        onLoad={markReady}
        allowFullScreen
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        className="absolute inset-0 h-full w-full"
      />

      {/* Discreet manual source switch (no names) — appears on hover */}
      <button
        type="button"
        onClick={switchSource}
        aria-label="Try another source"
        title="Try another source"
        className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition-all duration-300 hover:bg-black/80 group-hover:opacity-100"
      >
        <Shuffle className="h-4 w-4" />
      </button>

      {/* Cinematic full-bleed loading / switching / failed state */}
      {status !== "ready" && (
        <div className="absolute inset-0 z-10 overflow-hidden bg-black">
          {backdropPath && (
            <div className="absolute inset-0">
              <SmartImage
                src={imageUrl(backdropPath, "w780")}
                alt=""
                sizes="100vw"
                className="h-full w-full scale-110 opacity-25 blur-2xl"
              />
              <div className="absolute inset-0 bg-black/70" />
            </div>
          )}

          <div className="relative flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
            {status === "failed" ? (
              <>
                <AlertTriangle className="h-10 w-10 text-accent" />
                <div>
                  <p className="text-base font-bold text-white">Couldn&apos;t load this title</p>
                  <p className="mt-1 text-sm text-muted">Please try again.</p>
                </div>
                <button
                  type="button"
                  onClick={retry}
                  className="mt-1 flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              </>
            ) : (
              <>
                {/* Spinner ring with play glyph */}
                <div className="relative h-16 w-16">
                  <div className="absolute inset-0 rounded-full border-2 border-white/10" />
                  <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent [border-top-color:var(--color-accent)]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Play className="ml-0.5 h-5 w-5 fill-accent text-accent" />
                  </div>
                </div>

                <div>
                  <p className="text-base font-bold text-white sm:text-lg">{title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {status === "switching" ? "Switching source…" : "Preparing your stream"}
                  </p>
                </div>

                {/* Indeterminate progress bar */}
                <div className="h-1 w-44 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-1/3 animate-[loadingbar_1.2s_ease-in-out_infinite] rounded-full bg-accent" />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
