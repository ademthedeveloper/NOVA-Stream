"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, Radio, X, AlertTriangle, Tv } from "lucide-react";
import { LIVE_M3U_URL } from "@/lib/site";
import { parseM3U, type LiveChannel } from "@/lib/m3u";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type HlsType = import("hls.js").default;

/**
 * Real live-TV grid powered by an M3U playlist.
 * Fetches + parses the playlist, renders a filterable channel grid, and plays
 * each stream in a modal using hls.js (native HLS on Safari/iOS).
 */
export function LiveTVGrid() {
  const [channels, setChannels] = useState<LiveChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<LiveChannel | null>(null);

  // Fetch + parse the playlist once on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(LIVE_M3U_URL, { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const text = await res.text();
        const parsed = parseM3U(text);
        if (cancelled) return;
        if (!parsed.length) throw new Error("empty playlist");
        setChannels(parsed);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load channels");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Categories derived from group-title.
  const categories = useMemo(() => {
    const set = new Set<string>();
    channels.forEach((c) => c.group && set.add(c.group));
    return ["All", ...Array.from(set).sort()];
  }, [channels]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((c) => {
      const inCat = category === "All" || c.group === category;
      const inQ = !q || c.title.toLowerCase().includes(q);
      return inCat && inQ;
    });
  }, [channels, category, query]);

  return (
    <>
      {/* Controls: search + category filter */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {categories.slice(0, 16).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                category === cat
                  ? "border-accent bg-accent text-white"
                  : "border-line bg-card/50 text-muted hover:border-white/20 hover:text-white"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* States */}
      {loading && <LiveGridSkeleton />}
      {error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-card/30 py-20 text-center">
          <AlertTriangle className="h-8 w-8 text-accent" />
          <p className="font-semibold">Couldn&apos;t load the live playlist</p>
          <p className="max-w-xs text-sm text-muted">Please try again in a moment.</p>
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
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, 60).map((ch, i) => (
              <motion.button
                key={`${ch.id}-${i}`}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.02, 0.3) }}
                type="button"
                onClick={() => setPlaying(ch)}
                className="group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card to-secondary p-4 text-center transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)]"
              >
                {ch.logo ? (
                  <img
                    src={ch.logo}
                    alt={ch.title}
                    loading="lazy"
                    className="mb-3 max-h-12 w-auto max-w-[80%] object-contain opacity-80 transition-all duration-300 group-hover:scale-110 group-hover:opacity-100"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <Tv className="mb-3 h-8 w-8 text-muted" />
                )}
                <p className="line-clamp-2 text-xs font-semibold text-foreground">{ch.title}</p>
                <span className="mt-1 truncate text-[10px] uppercase tracking-wider text-muted">
                  {ch.group}
                </span>

                {/* Live badge */}
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Radio className="h-2.5 w-2.5" /> LIVE
                </span>
                {/* Hover play ring */}
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-lg">
                    <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-black">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                </span>
              </motion.button>
            ))}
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

  // Load the stream via hls.js whenever the channel changes.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let destroyed = false;
    setState("loading");

    const play = async () => {
      const url = channel.url;
      try {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          // Native HLS (Safari / iOS).
          video.src = url;
          video.play().catch(() => setState("error"));
          setState("ready");
          return;
        }
        const Hls = (await import("hls.js")).default;
        if (destroyed) return;
        if (Hls.isSupported()) {
          const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
          hlsRef.current = hls;
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            setState("ready");
            video.play().catch(() => {});
          });
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (data?.fatal) {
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
            }
          });
        } else if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
          // Direct progressive fallback.
          video.src = url;
          video.play().catch(() => setState("error"));
          setState("ready");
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

  // Lock scroll + close on Escape.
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
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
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
            <h2 className="truncate text-sm font-semibold text-white">{channel.title}</h2>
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
          <video
            ref={videoRef}
            controls
            playsInline
            autoPlay
            className="h-full w-full"
          />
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
              <p className="max-w-xs text-xs text-muted">
                This channel may be offline or blocked by cross-origin rules.
              </p>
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
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 15 }).map((_, i) => (
        <div key={i} className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-line bg-card p-4">
          <Skeleton className="mb-3 h-12 w-12 rounded-lg" />
          <Skeleton className="h-3 w-3/4 rounded" />
          <Skeleton className="mt-2 h-2 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}
