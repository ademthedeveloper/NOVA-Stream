"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Loader2,
  RefreshCw,
  AlertTriangle,
  Settings2,
  ChevronDown,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import {
  buildEmbedUrl,
  getProvider,
  nextProviderId,
  PROVIDER_CHAIN,
  type PlayerSettings,
} from "@/lib/providers";
import { parsePlayerEvent, PLAYER_ORIGINS } from "@/lib/player-events";
import { cn } from "@/lib/utils";

interface PlayerProps {
  type: "movie" | "tv";
  mediaId: number;
  imdbId?: string | null;
  title: string;
  season?: number;
  episode?: number;
}

type Status = "loading" | "ready" | "switching" | "failed";

const WATCHDOG_MS = 14000;

/**
 * Normal, clean embedded player.
 * Renders the provider iframe with its own native controls, keeps smart
 * multi-source failover (VidCore → Peachify → VidAPI → VidFast → 111Movies),
 * a simple source selector, and a compact settings panel.
 */
export function Player({ type, mediaId, imdbId, title, season, episode }: PlayerProps) {
  const {
    preferredProvider,
    setPreferredProvider,
    playerSettings,
    reportProgress,
    getResume,
  } = useApp();

  const [activeId, setActiveId] = useState(preferredProvider);
  const [status, setStatus] = useState<Status>("loading");
  const [autoTried, setAutoTried] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const watchdog = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastReport = useRef(0);

  const provider = getProvider(activeId);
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

  // Smart failover — advance through the chain on watchdog timeout.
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

  // Silent progress tracking (continue watching / resume) — no custom UI.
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

  const selectProvider = (id: string) => {
    setAutoTried([]);
    setActiveId(id);
    setPreferredProvider(id);
  };

  const retry = () => {
    setAutoTried([]);
    setActiveId(preferredProvider);
  };

  return (
    <div>
      {/* Normal embedded player */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-black">
        <iframe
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

        {/* Loading / switching / failed state */}
        {status !== "ready" && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/90 px-6 text-center">
            {status === "failed" ? (
              <>
                <AlertTriangle className="h-8 w-8 text-accent" />
                <p className="text-sm font-semibold">All sources unavailable</p>
                <button
                  type="button"
                  onClick={retry}
                  className="mt-1 flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-bold text-white hover:opacity-90"
                >
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              </>
            ) : (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
                <p className="text-sm font-semibold">
                  {status === "switching"
                    ? "Switching to another streaming source…"
                    : "Loading…"}
                </p>
                <p className="text-xs text-muted">Via {provider.name}</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Source selector + settings */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted">Source</span>
          <div className="flex flex-wrap gap-1 rounded-full border border-line bg-card/50 p-1">
            {PROVIDER_CHAIN.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectProvider(p.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  p.id === activeId ? "bg-accent text-white" : "text-muted hover:text-white"
                )}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          className="flex items-center gap-2 rounded-full border border-line bg-card/50 px-4 py-2 text-xs font-semibold text-muted transition-colors hover:text-white"
        >
          <Settings2 className="h-4 w-4" /> Settings
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showSettings && "rotate-180")} />
        </button>
      </div>

      {showSettings && <SettingsPanel />}
    </div>
  );
}

/* --------------------------- Settings panel --------------------------- */

const LANGS = ["English", "Arabic", "Turkish"];
const QUALITIES = [
  { v: "auto", l: "Auto" },
  { v: "1080", l: "1080p" },
  { v: "720", l: "720p" },
];

function SettingsPanel() {
  const { playerSettings, setPlayerSettings, preferredProvider, setPreferredProvider } = useApp();

  return (
    <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-line bg-card/40 p-4 sm:grid-cols-3">
      <Field label="Provider">
        <Select
          value={preferredProvider}
          onChange={setPreferredProvider}
          options={PROVIDER_CHAIN.map((p) => ({ v: p.id, l: p.name }))}
        />
      </Field>
      <Field label="Audio">
        <Select value={playerSettings.dub} onChange={(v) => setPlayerSettings({ dub: v })} options={LANGS} />
      </Field>
      <Field label="Subtitles">
        <Select
          value={playerSettings.sub}
          onChange={(v) => setPlayerSettings({ sub: v })}
          options={["Off", ...LANGS]}
        />
      </Field>
      <Field label="Quality">
        <Select
          value={playerSettings.quality}
          onChange={(v) => setPlayerSettings({ quality: v })}
          options={QUALITIES}
        />
      </Field>
      <div className="col-span-2 flex flex-wrap gap-4 sm:col-span-3">
        <Toggle
          label="Autoplay"
          checked={playerSettings.autoplay}
          onChange={(v) => setPlayerSettings({ autoplay: v })}
        />
        <Toggle
          label="Auto Next"
          checked={playerSettings.autoNext}
          onChange={(v) => setPlayerSettings({ autoNext: v })}
        />
        <Toggle
          label="Remember position"
          checked={playerSettings.rememberPlayback}
          onChange={(v) => setPlayerSettings({ rememberPlayback: v })}
        />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted">
        {label}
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
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-sm font-medium text-muted"
    >
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors",
          checked ? "bg-accent" : "bg-card"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all",
            checked ? "left-[18px]" : "left-0.5"
          )}
        />
      </span>
      {label}
    </button>
  );
}
