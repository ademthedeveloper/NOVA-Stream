"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Loader2,
  Settings2,
  AlertTriangle,
  RefreshCw,
  Languages,
  Captions,
  Gauge,
  Server,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import {
  PROVIDER_CHAIN,
  buildEmbedUrl,
  getProvider,
  nextProviderId,
  type PlayerSettings,
} from "@/lib/providers";
import { PeachifyPlayer } from "./peachify-player";
import { cn } from "@/lib/utils";

interface StreamingPlayerProps {
  type: "movie" | "tv";
  mediaId: number;
  imdbId?: string | null;
  title: string;
  season?: number;
  episode?: number;
  posterPath?: string | null;
  backdropPath?: string | null;
  voteAverage?: number;
  releaseDate?: string;
  /** Fired when playback ends (used for TV auto-next). */
  onEnded?: () => void;
}

type Status = "loading" | "ready" | "switching" | "failed";

const WATCHDOG_MS = 14000;

/**
 * Universal streaming engine.
 * Default source is Peachify, with automatic fallback to VidFast then 111Movies
 * if a source fails to load. The user can override the source at any time and
 * their preference is remembered.
 */
export function StreamingPlayer({
  type,
  mediaId,
  imdbId,
  title,
  season,
  episode,
  posterPath,
  backdropPath,
  voteAverage,
  releaseDate,
  onEnded,
}: StreamingPlayerProps) {
  const {
    preferredProvider,
    setPreferredProvider,
    playerSettings,
    reportProgress,
    getResume,
  } = useApp();

  const [activeId, setActiveId] = useState<string>(preferredProvider);
  const [status, setStatus] = useState<Status>("loading");
  const [showSettings, setShowSettings] = useState(false);
  const [autoTried, setAutoTried] = useState<string[]>([]);
  const watchdog = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastReport = useRef(0);

  const activeProvider = getProvider(activeId);
  const startAt = getResume(mediaId, season, episode);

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
        startAt,
        type === "tv" ? 30 : undefined
      ),
    [activeId, type, mediaId, imdbId, playerSettings, season, episode, startAt]
  );

  // Smart fallback — advance through the provider chain on watchdog timeout.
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

  // Restart the watchdog whenever the source or media changes.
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

  // Throttled progress reporting → Continue Watching / resume store.
  const handleProgress = useCallback(
    (time: number, duration: number) => {
      const now = Date.now();
      if (now - lastReport.current < 4000) return;
      lastReport.current = now;
      reportProgress({
        id: mediaId,
        type,
        title,
        poster_path: posterPath ?? null,
        backdrop_path: backdropPath ?? null,
        vote_average: voteAverage ?? 0,
        release_date: releaseDate,
        season,
        episode,
        time,
        duration,
      });
    },
    [
      mediaId,
      type,
      title,
      posterPath,
      backdropPath,
      voteAverage,
      releaseDate,
      season,
      episode,
      reportProgress,
    ]
  );

  const handleEnded = useCallback(() => {
    if (type === "tv") onEnded?.();
  }, [type, onEnded]);

  const selectProvider = (id: string) => {
    setAutoTried([]);
    setActiveId(id);
    setPreferredProvider(id);
  };

  const retry = () => {
    setAutoTried([]);
    setActiveId(preferredProvider);
  };

  const overlayVisible = status !== "ready";

  return (
    <div className="group/player relative">
      {/* Player surface */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-black shadow-2xl">
        {activeProvider.id === "peachify" ? (
          <PeachifyPlayer
            type={type}
            mediaId={mediaId}
            imdbId={imdbId}
            season={season}
            episode={episode}
            settings={playerSettings}
            startAt={startAt}
            autoNext={type === "tv" ? 30 : undefined}
            showNextBtn={type === "tv"}
            title={title}
            onLoaded={markReady}
            onProgress={handleProgress}
            onEnded={handleEnded}
          />
        ) : (
          <PlainEmbed url={url} title={title} onLoaded={markReady} provider={activeProvider.name} />
        )}

        {/* Loading / switching / failed overlay */}
        <AnimatePresence>
          {overlayVisible && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center backdrop-blur-sm"
            >
              {status === "failed" ? (
                <>
                  <AlertTriangle className="h-9 w-9 text-accent" />
                  <p className="text-sm font-semibold">All sources unavailable</p>
                  <p className="max-w-xs text-xs text-muted">
                    We tried every provider. Check your connection or pick a source below.
                  </p>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-1 flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                  >
                    <RefreshCw className="h-4 w-4" /> Retry
                  </button>
                </>
              ) : (
                <>
                  <Loader2 className="h-8 w-8 animate-spin text-accent" />
                  <p className="text-sm font-semibold">
                    {status === "switching" ? "Switching source…" : "Loading source…"}
                  </p>
                  <p className="text-xs text-muted">Connecting via {activeProvider.name}</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls bar: provider selector + settings */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Source
          </span>
          <div
            className="flex gap-1 rounded-full border border-line bg-card/50 p-1"
            role="radiogroup"
            aria-label="Streaming provider"
          >
            {PROVIDER_CHAIN.map((p, i) => {
              const active = p.id === activeId;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => selectProvider(p.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all",
                    active
                      ? "bg-accent text-white"
                      : "text-muted hover:bg-card hover:text-white"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      active ? "bg-white" : i === 0 ? "bg-emerald-400" : "bg-muted"
                    )}
                  />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          aria-expanded={showSettings}
          className={cn(
            "flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
            showSettings
              ? "border-accent bg-accent/10 text-white"
              : "border-line bg-card/50 text-muted hover:text-white"
          )}
        >
          <Settings2 className="h-4 w-4" /> Settings
        </button>
      </div>

      {/* Advanced settings panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <SettingsPanel settings={playerSettings} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* --------------------------- Sub-components --------------------------- */

function PlainEmbed({
  url,
  title,
  onLoaded,
  provider,
}: {
  url: string;
  title: string;
  onLoaded: () => void;
  provider: string;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative h-full w-full">
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="text-sm text-muted">Loading {provider}…</p>
        </div>
      )}
      <iframe
        key={url}
        src={url}
        title={title}
        loading="lazy"
        onLoad={() => {
          setLoaded(true);
          onLoaded();
        }}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope"
        allowFullScreen
        referrerPolicy="origin"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

const LANGS = ["English", "Arabic", "Turkish"];
const QUALITIES = [
  { v: "auto", l: "Auto" },
  { v: "1080", l: "1080p" },
  { v: "720", l: "720p" },
];
const SERVERS = [
  { v: "auto", l: "Auto" },
  { v: "iron", l: "Iron" },
  { v: "spider", l: "Spider" },
  { v: "multi", l: "Multi" },
];

function SettingsPanel({ settings }: { settings: PlayerSettings }) {
  const { setPlayerSettings, pushToast } = useApp();

  const update = (key: keyof PlayerSettings, value: string) => {
    setPlayerSettings({ [key]: value });
    pushToast("Player settings updated", "info");
  };

  return (
    <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-card/40 p-4 sm:grid-cols-4">
      <Field icon={<Languages className="h-4 w-4" />} label="Language">
        <Select value={settings.dub} onChange={(v) => update("dub", v)} options={LANGS} />
      </Field>
      <Field icon={<Captions className="h-4 w-4" />} label="Subtitles">
        <Select
          value={settings.sub}
          onChange={(v) => update("sub", v)}
          options={["Off", ...LANGS]}
        />
      </Field>
      <Field icon={<Gauge className="h-4 w-4" />} label="Quality">
        <Select
          value={settings.quality}
          onChange={(v) => update("quality", v)}
          options={QUALITIES}
        />
      </Field>
      <Field icon={<Server className="h-4 w-4" />} label="Server">
        <Select
          value={settings.server}
          onChange={(v) => update("server", v)}
          options={SERVERS}
        />
      </Field>
      <p className="col-span-2 text-[11px] text-subtle sm:col-span-4">
        Audio, subtitle, quality and server preferences apply to the Peachify player.
      </p>
    </div>
  );
}

function Field({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
        {icon} {label}
      </span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly string[] | readonly { v: string; l: string }[];
}) {
  const isObj = typeof options[0] === "object";
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-line bg-background/60 px-3 py-2 pr-8 text-sm font-medium text-foreground focus:border-accent focus:outline-none"
      >
        {options.map((o) => {
          const v = isObj ? (o as { v: string; l: string }).v : (o as string);
          const l = isObj ? (o as { v: string; l: string }).l : (o as string);
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
      <svg
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
