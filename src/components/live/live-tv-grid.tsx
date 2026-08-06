"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, Radio, X, AlertTriangle, Tv } from "lucide-react";
import { LIVE_SOURCES } from "@/lib/site";
import { parseM3U, type LiveChannel } from "@/lib/m3u";
import { cn, cleanChannelName } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type HlsType = import("hls.js").default;
const DISPLAY_LIMIT = 60;

/**
 * Real live-TV grid powered by public iptv-org M3U playlists.
 *
 * - Top-level category tabs switch the source playlist (Movies, News, …).
 * - Each channel shows its tvg-logo (with an initials fallback).
 * - Streams play through the /api/stream HLS proxy so cross-origin IPTV works
 *   in the browser via hls.js (native HLS on Safari/iOS).
 */
export function LiveTVGrid() {
  const [sourceId, setSourceId] = useState(LIVE_SOURCES[0].id);
  const [channels, setChannels] = useState<LiveChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [group, setGroup] = useState("All");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<LiveChannel | null>(null);

  const source = LIVE_SOURCES.find((s) => s.id === sourceId) ?? LIVE_SOURCES[0];

  // Fetch + parse whenever the source tab changes.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setGroup("All");
    (async () => {
      try {
        const res = await fetch(source.url, { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const parsed = parseM3U(await res.text());
        if (cancelled) return;
        if (!parsed.length) throw new Error("empty playlist");
        // Prefer channels that actually have a stream url.
        setChannels(parsed.filter((c) => c.url));
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [source.url]);

  // Groups derived from group-title within the active playlist.
  const groups = useMemo(() => {
    const set = new Set<string>();
    channels.forEach((c) => c.group && set.add(c.group));
    return ["All", ...Array.from(set).sort()];
  }, [channels]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((c) => {
      const inGroup = group === "All" || c.group === group;
      const inQ = !q || c.title.toLowerCase().includes(q);
      return inGroup && inQ;
    });
  }, [channels, group, query]);

  return (
    <>
      {/* Category tabs */}
      <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {LIVE_SOURCES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSourceId(s.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
              s.id === sourceId
                ? "border-accent bg-accent text-white"
                : "border-line bg-card/50 text-muted hover:border-white/20 hover:text-white"
            )}
          >
            {s.id === sourceId && <Radio className="h-3.5 w-3.5" />}
            {s.label}
          </button>
        ))}
      </div>

      {/* Search + group filter */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels…"
            className="w-full rounded-full border border-line bg-card/50 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </div>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {groups.slice(0, 14).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                group === g ? "border-white/30 bg-white/10 text-white" : "border-line bg-transparent text-muted hover:text-white"
              )}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-xs text-subtle">
        {loading ? "Loading…" : `${filtered.length} channels`} · {source.label}
      </p>

      {/* States */}
      {loading && <LiveGridSkeleton />}
      {error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-card/30 py-20 text-center">
          <AlertTriangle className="h-8 w-8 text-accent" />
          <p className="font-semibold">Couldn&apos;t load the live playlist</p>
          <p className="max-w-xs text-sm text-muted">Please try another category or try again shortly.</p>
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-card/30 py-20 text-center">
          <Tv className="h-8 w-8 text-muted" />
          <p className="font-semibold">No channels match your search</p>
        </div>
      )}

      {/* Channel grid */}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, DISPLAY_LIMIT).map((ch, i) => {
              const clean = cleanChannelName(ch.title);
              return (
                <motion.button
                  key={`${ch.id}-${i}`}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35, delay: Math.min(i * 0.015, 0.3) }}
                  type="button"
                  onClick={() => setPlaying(ch)}
                  className="group relative flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card to-secondary transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)]"
                >
                  {/* Prominent logo zone (with initials placeholder behind) */}
                  <div className="relative flex flex-1 items-center justify-center p-4">
                    <span className="absolute text-4xl font-black text-white/[0.06]">
                      {(clean || "?").charAt(0).toUpperCase()}
                    </span>
                    {ch.logo && (
                      <img
                        src={ch.logo}
                        alt={clean}
                        loading="lazy"
                        className="relative max-h-[68px] max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.opacity = "0";
                        }}
                      />
                    )}
                    {/* LIVE badge */}
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-accent px-1.5 py-0.5 text-[8px] font-bold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <Radio className="h-2 w-2" /> LIVE
                    </span>
                  </div>
                  {/* Name + category footer */}
                  <div className="border-t border-white/[0.06] bg-black/30 px-3 py-2 text-center backdrop-blur">
                    <p className="truncate text-xs font-bold text-white">{clean}</p>
                    {ch.group && <p className="truncate text-[10px] uppercase tracking-wide text-white/40">{ch.group}</p>}
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* HLS player modal */}
      <AnimatePresence>
        {playing && <PlayerModal channel={playing} onClose={() => setPlaying(null)} />}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------- Player modal ------------------------------- */

function PlayerModal({ channel, onClose }: { channel: LiveChannel; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let destroyed = false;
    setState("loading");

    const play = async () => {
      // Route through the HLS proxy so cross-origin IPTV streams play.
      const proxied = `/api/stream?url=${encodeURIComponent(channel.url)}`;
      try {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = proxied;
          setState("ready");
          video.play().catch(() => setState("error"));
          return;
        }
        const Hls = (await import("hls.js")).default;
        if (destroyed) return;
        if (Hls.isSupported()) {
          const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
          hlsRef.current = hls;
          hls.loadSource(proxied);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            setState("ready");
            video.play().catch(() => {});
          });
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (!data?.fatal) return;
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                hls.recoverMediaError();
                break;
              default:
                setState("error");
            }
          });
        } else {
          setState("error");
        }
      } catch {
        if (!destroyed) setState("error");
      }
    };
    play();

    return () => {
      destroyed = true;
      try {
        video.pause();
      } catch {}
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch {}
        hlsRef.current = null;
      }
      video.removeAttribute("src");
      try {
        video.load();
      } catch {}
    };
  }, [channel]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-black shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 bg-secondary px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase text-white">
              <Radio className="h-3 w-3" /> Live
            </span>
            <h2 className="truncate text-sm font-semibold text-white">{cleanChannelName(channel.title)}</h2>
            <span className="hidden truncate text-xs text-muted sm:inline">{channel.group}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <video ref={videoRef} controls playsInline autoPlay className="h-full w-full" />
          {state === "loading" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black">
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
              <p className="text-sm text-muted">Connecting to stream…</p>
            </div>
          )}
          {state === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black text-center">
              <AlertTriangle className="h-8 w-8 text-accent" />
              <p className="text-sm font-semibold">Stream unavailable</p>
              <p className="max-w-xs text-xs text-muted">This channel may be offline right now — try another.</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* --------------------------------- Skeleton --------------------------------- */

function LiveGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 15 }).map((_, i) => (
        <div key={i} className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-line bg-card p-3">
          <Skeleton className="mb-2 h-11 w-11 rounded-xl" />
          <Skeleton className="h-2.5 w-3/4 rounded" />
        </div>
      ))}
    </div>
  );
}
