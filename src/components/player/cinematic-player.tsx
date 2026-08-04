"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  Share2,
  PictureInPicture2,
  Maximize,
  Minimize,
  Settings2,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  Volume1,
  VolumeX,
  Gauge,
  Captions,
  Languages,
  SkipForward,
  Layers,
  Check,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Radio,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import {
  buildEmbedUrl,
  getProvider,
  nextProviderId,
  PROVIDER_CHAIN,
} from "@/lib/providers";
import {
  parsePlayerEvent,
  PLAYER_ORIGINS,
  sendCommand,
  formatTime,
} from "@/lib/player-events";
import { imageUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/ui/smart-image";
import { ProviderMenu } from "./provider-menu";
import { SettingsModal } from "./settings-modal";

interface CinematicPlayerProps {
  type: "movie" | "tv";
  mediaId: number;
  imdbId?: string | null;
  title: string;
  year?: string;
  genres?: string[];
  runtime?: string;
  rating?: number;
  posterPath?: string | null;
  backdropPath?: string | null;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  releaseDate?: string;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
}

type Status = "loading" | "ready" | "switching" | "failed";

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
const QUALITIES = ["auto", "1080", "720"];
const SUBS = ["Off", "English", "Arabic", "Turkish"];
const AUDIOS = ["English", "Arabic", "Turkish"];
const WATCHDOG_MS = 14000;
const HIDE_MS = 3800;

/**
 * Premium immersive player. Layers a custom glass overlay (metadata + transport
 * controls) over the embedded provider, with smart multi-source failover,
 * resume, continue-watching tracking, and TV auto-next.
 */
export function CinematicPlayer({
  type,
  mediaId,
  imdbId,
  title,
  year,
  genres,
  runtime,
  rating,
  posterPath,
  backdropPath,
  season,
  episode,
  episodeTitle,
  releaseDate,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
}: CinematicPlayerProps) {
  const router = useRouter();
  const {
    preferredProvider,
    setPreferredProvider,
    playerSettings: settings,
    reportProgress,
    getResume,
    isFavorite,
    toggleFavorite,
    pushToast,
  } = useApp();

  const [activeId, setActiveId] = useState(preferredProvider);
  const [status, setStatus] = useState<Status>("loading");
  const [autoTried, setAutoTried] = useState<string[]>([]);

  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState(settings.quality);
  const [subtitle, setSubtitle] = useState(settings.sub);
  const [audio, setAudio] = useState(settings.dub);

  const [showControls, setShowControls] = useState(true);
  const [showProviderMenu, setShowProviderMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const watchdog = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastReport = useRef(0);
  const countdownTimer = useRef<ReturnType<typeof setInterval>>(undefined);

  const provider = getProvider(activeId);
  const accent = `#${(settings.accent || "E50914")}`;
  const startAt = settings.rememberPlayback ? getResume(mediaId, season, episode) : 0;

  const url = useMemo(
    () =>
      buildEmbedUrl(
        activeId,
        type,
        mediaId,
        imdbId ?? null,
        { ...settings, quality, sub: subtitle, dub: audio },
        season,
        episode,
        startAt,
        type === "tv" ? 30 : undefined
      ),
    [activeId, type, mediaId, imdbId, settings, quality, subtitle, audio, season, episode, startAt]
  );

  /* --------------------------- Failover --------------------------- */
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
    setPlaying(true);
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
    setStatus((s) => (s === "ready" ? "ready" : "ready"));
  }, []);

  /* --------------------- postMessage event bridge --------------------- */
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!PLAYER_ORIGINS.has(e.origin)) return;
      const evt = parsePlayerEvent(e.data);
      if (!evt) return;
      if (evt.ready) {
        markReady();
        setPlaying(true);
      }
      if (typeof evt.time === "number") {
        setTime(evt.time);
        setShowSkipIntro(type === "tv" && evt.time > 1 && evt.time < 14);
        if (settings.rememberPlayback) {
          const now = Date.now();
          if (now - lastReport.current > 4000) {
            lastReport.current = now;
            reportProgress({
              id: mediaId,
              type,
              title,
              poster_path: posterPath ?? null,
              backdrop_path: backdropPath ?? null,
              vote_average: rating ?? 0,
              release_date: releaseDate,
              season,
              episode,
              time: evt.time,
              duration: evt.duration ?? duration,
              provider: activeId,
            });
          }
        }
      }
      if (typeof evt.duration === "number") setDuration(evt.duration);
      if (evt.status === "paused") setPlaying(false);
      if (evt.status === "playing") setPlaying(true);
      if (evt.ended) handleEnded();
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaId, type, duration, activeId, settings.rememberPlayback]);

  /* --------------------------- Controls auto-hide --------------------------- */
  const wake = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (playing && !showProviderMenu && !showSettings) setShowControls(false);
    }, HIDE_MS);
  }, [playing, showProviderMenu, showSettings]);

  useEffect(() => {
    wake();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [wake]);

  /* --------------------------- Fullscreen tracking --------------------------- */
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  /* --------------------------- Auto-next countdown --------------------------- */
  const cancelNext = useCallback(() => {
    setNextCountdown(null);
    if (countdownTimer.current) clearInterval(countdownTimer.current);
  }, []);

  const handleEnded = useCallback(() => {
    if (type === "tv" && settings.autoNext && hasNext) {
      setNextCountdown(8);
      countdownTimer.current = setInterval(() => {
        setNextCountdown((c) => {
          if (c === null) return null;
          if (c <= 1) {
            clearInterval(countdownTimer.current);
            onNext?.();
            return null;
          }
          return c - 1;
        });
      }, 1000);
    }
  }, [type, settings.autoNext, hasNext, onNext]);

  useEffect(() => () => cancelNext(), [cancelNext]);

  /* --------------------------- Commands --------------------------- */
  const cmd = (command: string, extra: Record<string, unknown> = {}) =>
    sendCommand(iframeRef.current, provider.origin, command, extra);

  const togglePlay = () => {
    setPlaying((p) => {
      cmd(playing ? "pause" : "play");
      return !p;
    });
  };
  const seek = (t: number) => {
    const clamped = Math.max(0, Math.min(t, duration || t));
    setTime(clamped);
    cmd("seek", { time: clamped, currentTime: clamped });
  };
  const skip = (delta: number) => seek(time + delta);
  const changeVolume = (v: number) => {
    setVolume(v);
    setMuted(v === 0);
    cmd("volume", { volume: v });
  };
  const changeSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
    cmd("speed", { rate: next, playbackRate: next });
  };
  const changeQuality = () => {
    const idx = QUALITIES.indexOf(quality);
    setQuality(QUALITIES[(idx + 1) % QUALITIES.length]);
  };
  const changeSubtitle = () => {
    const idx = SUBS.indexOf(subtitle);
    setSubtitle(SUBS[(idx + 1) % SUBS.length]);
  };
  const changeAudio = () => {
    const idx = AUDIOS.indexOf(audio);
    setAudio(AUDIOS[(idx + 1) % AUDIOS.length]);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  const togglePip = async () => {
    const v = iframeRef.current as HTMLIFrameElement & {
      requestPictureInPicture?: () => Promise<unknown>;
    };
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (v?.requestPictureInPicture) await v.requestPictureInPicture();
    } catch {
      pushToast("Picture-in-Picture unavailable for this source", "error");
    }
  };

  const selectProvider = (id: string) => {
    setAutoTried([]);
    setActiveId(id);
    setPreferredProvider(id);
  };

  const share = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) await navigator.share({ title, url: shareUrl });
      else {
        await navigator.clipboard.writeText(shareUrl);
        pushToast("Link copied to clipboard", "success");
      }
    } catch {
      /* user cancelled */
    }
  };

  const fav = isFavorite(mediaId);
  const progressPct = duration > 0 ? (time / duration) * 100 : 0;
  const VolIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const overlayBusy = status !== "ready";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full"
      style={{ ["--accent" as string]: accent }}
    >
      <div
        ref={containerRef}
        onMouseMove={wake}
        onMouseLeave={() => playing && setShowControls(false)}
        onTouchStart={wake}
        className="group/cinema relative aspect-video w-full overflow-hidden rounded-[20px] border border-white/10 bg-black shadow-[0_40px_90px_-25px_rgba(0,0,0,0.95)]"
      >
        {/* Backdrop sits behind the iframe for a cinematic pre-load look */}
        {backdropPath && (
          <div className="absolute inset-0">
            <SmartImage
              src={imageUrl(backdropPath, "w1280")}
              alt={title}
              sizes="100vw"
              className="h-full w-full opacity-30"
              imgClassName="object-center"
            />
            <div className="absolute inset-0 bg-black/50" />
          </div>
        )}

        {/* The embedded provider */}
        <iframe
          ref={iframeRef}
          key={url}
          src={url}
          title={title}
          loading="lazy"
          onLoad={markReady}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope"
          allowFullScreen
          referrerPolicy="origin"
          className="absolute inset-0 h-full w-full"
        />

        {/* ---------- Overlay layer ---------- */}
        <div
          className={cn(
            "absolute inset-0 z-20 transition-opacity duration-500",
            showControls || overlayBusy ? "opacity-100" : "opacity-0",
            showControls || overlayBusy ? "pointer-events-auto" : "pointer-events-none"
          )}
        >
          {/* Top gradient + bar */}
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 via-black/30 to-transparent p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              {/* Left: back + meta */}
              <div className="flex min-w-0 items-start gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  aria-label="Go back"
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                {posterPath && (
                  <div className="hidden h-14 w-10 shrink-0 overflow-hidden rounded-md ring-1 ring-white/20 sm:block">
                    <SmartImage src={imageUrl(posterPath, "w185")} alt={title} sizes="40px" className="h-full w-full" />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-white sm:text-lg">{title}</h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/70">
                    {episodeTitle && type === "tv" && (
                      <span className="font-semibold text-white">S{season} E{episode}</span>
                    )}
                    {year && <span>{year}</span>}
                    {runtime && <span>{runtime}</span>}
                    {rating ? <span className="text-amber-400">★ {rating.toFixed(1)}</span> : null}
                    {genres?.slice(0, 2).map((g) => (
                      <span key={g} className="hidden md:inline">{g}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: actions */}
              <div className="flex shrink-0 items-center gap-1">
                <IconBtn label="Favorite" onClick={() => toggleFavorite({ id: mediaId, type, title, poster_path: posterPath ?? null, backdrop_path: backdropPath ?? null, vote_average: rating ?? 0, release_date: releaseDate })}>
                  <Heart className={cn("h-4 w-4", fav && "fill-accent text-accent")} />
                </IconBtn>
                <IconBtn label="Share" onClick={share} className="hidden sm:flex">
                  <Share2 className="h-4 w-4" />
                </IconBtn>
                <IconBtn label="Picture in picture" onClick={togglePip} className="hidden sm:flex">
                  <PictureInPicture2 className="h-4 w-4" />
                </IconBtn>
                <IconBtn label="Fullscreen" onClick={toggleFullscreen}>
                  {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                </IconBtn>
                <div className="relative">
                  <IconBtn label="Select source" onClick={() => setShowProviderMenu((v) => !v)}>
                    <Layers className="h-4 w-4" />
                  </IconBtn>
                  <ProviderMenu activeId={activeId} onSelect={selectProvider} open={showProviderMenu} onClose={() => setShowProviderMenu(false)} />
                </div>
                <IconBtn label="Settings" onClick={() => setShowSettings(true)}>
                  <Settings2 className="h-4 w-4" />
                </IconBtn>
              </div>
            </div>
          </div>

          {/* Skip intro (TV) */}
          <AnimatePresence>
            {showSkipIntro && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={() => seek(time + 85)}
                className="absolute bottom-24 right-4 z-10 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-black shadow-lg transition-transform hover:scale-105 sm:right-6"
              >
                Skip Intro
              </motion.button>
            )}
          </AnimatePresence>

          {/* Bottom gradient + controls */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-4 pb-3 pt-10 sm:px-5 sm:pb-4">
            {/* Progress bar */}
            <div
              className="group/bar relative mb-3 h-1.5 cursor-pointer rounded-full bg-white/20"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const frac = (e.clientX - rect.left) / rect.width;
                seek(frac * (duration || 0));
              }}
            >
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${progressPct}%`, backgroundColor: "var(--accent)" }}
              />
              <div
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/bar:opacity-100"
                style={{ left: `${progressPct}%` }}
              />
            </div>

            {/* Transport row */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <IconBtn label={playing ? "Pause" : "Play"} onClick={togglePlay} filled>
                {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
              </IconBtn>
              <IconBtn label="Back 10 seconds" onClick={() => skip(-10)} className="hidden sm:flex">
                <RotateCcw className="h-4 w-4" />
              </IconBtn>
              <IconBtn label="Forward 10 seconds" onClick={() => skip(10)} className="hidden sm:flex">
                <RotateCw className="h-4 w-4" />
              </IconBtn>

              {/* Volume */}
              <div className="group/vol flex items-center">
                <IconBtn label="Mute" onClick={() => changeVolume(muted || volume === 0 ? 1 : 0)}>
                  <VolIcon className="h-4 w-4" />
                </IconBtn>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => changeVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="h-1 w-0 cursor-pointer appearance-none rounded-full bg-white/30 opacity-0 transition-all duration-300 group-hover/vol:w-16 group-hover/vol:opacity-100 sm:w-16 sm:opacity-100 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  style={{ accentColor: "var(--accent)" }}
                />
              </div>

              {/* Time */}
              <div className="ml-1 flex items-center gap-1.5 text-xs font-medium tabular-nums text-white/80">
                <span>{formatTime(time)}</span>
                {duration > 0 && (
                  <>
                    <span className="text-white/40">/</span>
                    <span className="text-white/50">-{formatTime(Math.max(0, duration - time))}</span>
                  </>
                )}
              </div>

              {/* Continue watching indicator */}
              {progressPct > 1 && (
                <span className="ml-1 hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 lg:flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Saved
                </span>
              )}

              {/* Right cluster */}
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <PillBtn label="Speed" onClick={changeSpeed}>{speed}x</PillBtn>
                <PillBtn label="Quality" onClick={changeQuality} className="hidden sm:flex">
                  {quality === "auto" ? "HD" : quality}
                </PillBtn>
                <PillBtn label="Subtitles" onClick={changeSubtitle} active={subtitle !== "Off"}>
                  <Captions className="h-4 w-4" />
                </PillBtn>
                <PillBtn label="Audio" onClick={changeAudio} className="hidden md:flex">
                  <Languages className="h-4 w-4" />
                </PillBtn>
                {type === "tv" && hasNext && (
                  <IconBtn label="Next episode" onClick={() => onNext?.()}>
                    <SkipForward className="h-4 w-4" />
                  </IconBtn>
                )}
                <IconBtn label="Fullscreen" onClick={toggleFullscreen} className="sm:hidden">
                  {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                </IconBtn>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Center status (loading / switching / failed / next) ---------- */}
        <AnimatePresence>
          {overlayBusy && nextCountdown === null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/80 px-6 text-center backdrop-blur-sm"
            >
              {status === "failed" ? (
                <>
                  <AlertTriangle className="h-10 w-10 text-accent" />
                  <p className="text-sm font-bold">All sources unavailable</p>
                  <p className="max-w-xs text-xs text-muted">We tried every provider. Pick a source or retry.</p>
                  <button
                    type="button"
                    onClick={() => { setAutoTried([]); setActiveId(preferredProvider); }}
                    className="mt-1 flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-bold text-white hover:opacity-90"
                  >
                    <RefreshCw className="h-4 w-4" /> Retry
                  </button>
                </>
              ) : (
                <>
                  <Loader2 className="h-9 w-9 animate-spin" style={{ color: "var(--accent)" }} />
                  <p className="text-sm font-semibold">
                    {status === "switching" ? "Switching to another streaming source…" : "Loading source…"}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: provider.appearance.color }} />
                    Connecting via {provider.name}
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Auto-next countdown (TV) ---------- */}
        <AnimatePresence>
          {nextCountdown !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-black/85 px-6 text-center backdrop-blur-md"
            >
              <Radio className="h-8 w-8 text-accent" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Up Next</p>
                <p className="mt-1 text-lg font-bold">Next episode in {nextCountdown}s</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={cancelNext}
                  className="rounded-full border border-line bg-card/60 px-5 py-2 text-sm font-bold backdrop-blur hover:bg-card"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => { cancelNext(); onNext?.(); }}
                  className="flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-bold text-white hover:opacity-90"
                >
                  <SkipForward className="h-4 w-4" /> Play Now
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Provider badge (always visible, bottom-left corner) */}
        <div className="pointer-events-none absolute left-3 top-3 z-30 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: provider.appearance.color }} />
          {provider.name}
        </div>
      </div>

      {/* Episode navigation row (TV) */}
      {type === "tv" && (hasPrev || hasNext) && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            className={cn(
              "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              hasPrev ? "border-line bg-card/50 text-white hover:border-white/20" : "cursor-not-allowed border-line/50 text-subtle"
            )}
          >
            <RotateCcw className="h-4 w-4" /> Previous
          </button>
          <span className="text-xs text-muted">
            {type === "tv" ? `Season ${season} · Episode ${episode}` : title}
          </span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => onNext?.()}
            className={cn(
              "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              hasNext ? "border-accent bg-accent text-white hover:opacity-90" : "cursor-not-allowed border-line/50 text-subtle"
            )}
          >
            Next Episode <SkipForward className="h-4 w-4" />
          </button>
        </div>
      )}

      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
    </motion.div>
  );
}

/* ----------------------------- Small UI atoms ----------------------------- */

function IconBtn({
  children,
  label,
  onClick,
  filled,
  className,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  filled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full text-white backdrop-blur transition-all hover:scale-105 active:scale-95",
        filled ? "bg-white text-black hover:bg-white/90" : "bg-white/10 hover:bg-white/20",
        className
      )}
    >
      {children}
    </button>
  );
}

function PillBtn({
  children,
  label,
  onClick,
  active,
  className,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-2.5 text-xs font-bold backdrop-blur transition-all hover:scale-105 active:scale-95",
        active ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20",
        className
      )}
    >
      {children}
    </button>
  );
}
