"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Maximize2 } from "lucide-react";
import { peachifyProvider, type PlayerSettings } from "@/lib/providers";

export interface PeachifyPlayerProps {
  type: "movie" | "tv";
  mediaId: number;
  imdbId?: string | null;
  season?: number;
  episode?: number;
  /** Persisted player preferences. */
  settings: PlayerSettings;
  /** Resume position in seconds. */
  startAt?: number;
  /** Autoplay (default true). */
  autoPlay?: boolean;
  /** TV auto-next countdown in seconds. */
  autoNext?: number;
  /** Show the next-episode button inside the embed. */
  showNextBtn?: boolean;
  /** Hide the embed's own chrome. */
  hideControls?: boolean;
  title: string;
  /** Fired once the iframe loads. */
  onLoaded?: () => void;
  /** Fired as playback progresses (time, duration in seconds). */
  onProgress?: (time: number, duration: number) => void;
  /** Fired when the media ends. */
  onEnded?: () => void;
}

/**
 * Peachify embed player.
 *
 * Listens for window messages originating strictly from https://peachify.pro
 * to track progress, duration and completion, powering Continue Watching and
 * Resume Playback across the app.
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
  // Keep latest callbacks in refs so the message handler stays stable.
  const cb = useRef({ onLoaded, onProgress, onEnded });
  cb.current = { onLoaded, onProgress, onEnded };

  const src = useMemo(() => {
    const opts = {
      dub: settings.dub,
      sub: settings.sub,
      quality: settings.quality,
      server: settings.server,
      accent: settings.accent,
      startAt,
      autoNext,
      showNextBtn,
      autoPlay,
      hideControls,
    };
    return type === "movie"
      ? peachifyProvider.movieUrl(mediaId, imdbId ?? null, opts)
      : peachifyProvider.tvUrl(mediaId, season ?? 1, episode ?? 1, imdbId ?? null, opts);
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
      const raw = e.data;
      if (!raw || typeof raw !== "object") return;

      // Tolerate a few common envelope shapes.
      const payload = (raw.payload ?? raw.data ?? raw) as Record<string, unknown>;
      const eventName = String(
        (raw.event as string) ??
          (raw.type as string) ??
          payload.event ??
          payload.type ??
          ""
      ).toLowerCase();

      // Extract time / duration from wherever the provider puts them.
      const t = Number(
        (payload.currentTime as number) ??
          (payload.time as number) ??
          (payload.position as number) ??
          (raw.currentTime as number) ??
          -1
      );
      const d = Number(
        (payload.duration as number) ?? (raw.duration as number) ?? -1
      );
      const pct = Number((payload.progress as number) ?? (raw.progress as number) ?? -1);

      if (["ready", "loaded", "canplay", "playing"].includes(eventName)) {
        cb.current.onLoaded?.();
      }
      if (t >= 0 || d > 0) {
        cb.current.onProgress?.(t >= 0 ? t : 0, d > 0 ? d : 0);
      }
      if (pct >= 0) {
        // Some providers send a 0-100 progress directly.
        cb.current.onProgress?.(t >= 0 ? t : 0, d > 0 ? d : (pct ? 100 : 0));
      }
      if (["ended", "complete", "finished"].includes(eventName)) {
        cb.current.onEnded?.();
      }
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
      className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-black shadow-2xl"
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

      {/* Fullscreen toggle (host-level; the embed also has its own) */}
      <button
        type="button"
        onClick={requestFullscreen}
        aria-label="Fullscreen"
        className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-lg bg-background/60 text-white opacity-0 backdrop-blur transition-all duration-300 hover:bg-background/80 group-hover:opacity-100"
      >
        <Maximize2 className="h-4 w-4" />
      </button>
    </div>
  );
}
