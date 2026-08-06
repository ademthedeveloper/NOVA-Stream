"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Maximize2 } from "lucide-react";
import { peachifyProvider, type PlayerSettings } from "@/lib/providers";
import { parsePlayerEvent } from "@/lib/player-events";

export interface PeachifyPlayerProps {
  type: "movie" | "tv";
  mediaId: number;
  imdbId?: string | null;
  season?: number;
  episode?: number;
  settings?: Partial<PlayerSettings>;
  startAt?: number;
  autoPlay?: boolean;
  autoNext?: number;
  showNextBtn?: boolean;
  hideControls?: boolean;
  title: string;
  onLoaded?: () => void;
  onProgress?: (time: number, duration: number) => void;
  onEnded?: () => void;
}

/**
 * Clean, normal Peachify embed player.
 *
 * Uses the provider's `getMovieUrl` / `getTvUrl` (with `movieUrl` / `tvUrl`
 * available as aliases for backwards compatibility). Listens for postMessage
 * progress events from https://peachify.pro to drive resume + continue watching.
 */
export function PeachifyPlayer({
  type,
  mediaId,
  imdbId,
  season,
  episode,
  settings,
  startAt,
  autoPlay = true,
  autoNext,
  showNextBtn = true,
  hideControls = false,
  title,
  onLoaded,
  onProgress,
  onEnded,
}: PeachifyPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const cb = useRef({ onLoaded, onProgress, onEnded });
  cb.current = { onLoaded, onProgress, onEnded };

  const src = useMemo(() => {
    const opts = {
      dub: settings?.dub,
      sub: settings?.sub,
      quality: settings?.quality,
      server: settings?.server,
      accent: settings?.accent,
      startAt,
      autoNext,
      showNextBtn,
      autoPlay,
      hideControls,
    };
    return type === "movie"
      ? peachifyProvider.getMovieUrl(mediaId, imdbId ?? null, opts)
      : peachifyProvider.getTvUrl(mediaId, season ?? 1, episode ?? 1, imdbId ?? null, opts);
  }, [
    type,
    mediaId,
    imdbId,
    season,
    episode,
    settings,
    startAt,
    autoNext,
    showNextBtn,
    autoPlay,
    hideControls,
  ]);

  // postMessage listener — only accept the Peachify origin.
  useEffect(() => {
    const allowed = peachifyProvider.origin;
    const handler = (e: MessageEvent) => {
      if (e.origin !== allowed) return;
      const evt = parsePlayerEvent(e.data);
      if (!evt) return;
      if (evt.ready) cb.current.onLoaded?.();
      if (typeof evt.time === "number")
        cb.current.onProgress?.(evt.time, evt.duration ?? 0);
      if (evt.ended) cb.current.onEnded?.();
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const requestFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <div
      ref={containerRef}
      className="group relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-black"
    >
      {!loaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="text-sm text-muted">Loading Peachify…</p>
        </div>
      )}

      <iframe
        key={src}
        src={src}
        title={title}
        loading="lazy"
        onLoad={() => {
          setLoaded(true);
          onLoaded?.();
        }}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope"
        allowFullScreen
        referrerPolicy="origin"
        className="absolute inset-0 h-full w-full"
      />

      <button
        type="button"
        onClick={requestFullscreen}
        aria-label="Fullscreen"
        className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-lg bg-black/50 text-white opacity-0 backdrop-blur transition-opacity hover:bg-black/70 group-hover:opacity-100"
      >
        <Maximize2 className="h-4 w-4" />
      </button>
    </div>
  );
}
