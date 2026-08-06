"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, Radio, X, AlertTriangle, Tv, Heart, Play } from "lucide-react";
import {
  LIVE_COUNTRIES,
  LIVE_CATEGORIES,
  SPORTS_SUBS,
} from "@/lib/site";
import { parseM3U, type LiveChannel } from "@/lib/m3u";
import { cn, cleanChannelName, detectQuality } from "@/lib/utils";
import { useApp } from "@/components/providers/app-provider";
import { Skeleton } from "@/components/ui/skeleton";

type HlsType = import("hls.js").default;
const DISPLAY_LIMIT = 72;
const BASE = "https://iptv-org.github.io/iptv";

function playlistForCountry(code: string): string {
  return code === "global" ? `${BASE}/index.m3u` : `${BASE}/countries/${code}.m3u`;
}

/**
 * Premium IPTV dashboard.
 * Country selector + category filter + (for Sports) sport subcategories.
 * Streams play through the /api/stream HLS proxy via hls.js.
 */
export function LiveTVGrid() {
  const { isFavorite, toggleFavorite } = useApp();
  const [country, setCountry] = useState("us");
  const [category, setCategory] = useState("sports");
  const [sport, setSport] = useState("all");
  const [channels, setChannels] = useState<LiveChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<LiveChannel | null>(null);

  const cat = LIVE_CATEGORIES.find((c) => c.id === category) ?? LIVE_CATEGORIES[0];
  const sub = SPORTS_SUBS.find((s) => s.id === sport) ?? SPORTS_SUBS[0];
  const countryObj = LIVE_COUNTRIES.find((c) => c.code === country) ?? LIVE_COUNTRIES[0];

  // Fetch the country playlist whenever the country changes.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await fetch(playlistForCountry(country), { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const parsed = parseM3U(await res.text());
        if (cancelled) return;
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
  }, [country]);

  // Reset sport sub-filter when leaving Sports.
  useEffect(() => {
    if (category !== "sports") setSport("all");
  }, [category]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((c) => {
      // category via group-title
      let inCat = true;
      if (cat.keywords.length) {
        const g = c.group.toLowerCase();
        inCat = cat.keywords.some((k) => g.includes(k));
      }
      // sport sub via name
      let inSport = true;
      if (category === "sports" && sub.keywords.length) {
        const n = cleanChannelName(c.title).toLowerCase();
        inSport = sub.keywords.some((k) => n.includes(k));
      }
      const inQ = !q || c.title.toLowerCase().includes(q);
      return inCat && inSport && inQ;
    });
  }, [channels, cat, category, sub, query]);

  // Stable numeric id for a channel (favorites need numeric ids).
  const chanId = (ch: LiveChannel, i: number) =>
    Math.abs([...(ch.url || ch.title || "")].reduce((a, c) => a + c.charCodeAt(0), 0)) || i;

  return (
    <>
      {/* Country selector */}
      <div className="no-scrollbar -mx-1 mb-4 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        {LIVE_COUNTRIES.map((c) => (
          <button
            key={c.code}
            type="button"
            onClick={() => setCountry(c.code)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all",
              c.code === country
                ? "border-white/30 bg-white/10 text-white"
                : "border-line bg-transparent text-muted hover:text-white"
            )}
          >
            <span className="text-base leading-none">{c.flag}</span>
            {c.label}
          </button>
        ))}
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-1 mb-2 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        {LIVE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
              c.id === category
                ? "border-accent bg-accent text-white"
                : "border-line bg-card/50 text-muted hover:border-white/20 hover:text-white"
            )}
          >
            {c.id === category && <Radio className="h-3.5 w-3.5" />}
            {c.label}
          </button>
        ))}
      </div>

      {/* Sports subcategories */}
      <AnimatePresence>
        {category === "sports" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="no-scrollbar -mx-1 mb-4 flex items-center gap-2 overflow-x-auto px-1 pb-1 pt-2">
              {SPORTS_SUBS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSport(s.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                    s.id === sport
                      ? "border-white/30 bg-white/10 text-white"
                      : "border-line/60 bg-transparent text-muted hover:text-white"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + count */}
      <div className="mb-6 mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
        <p className="text-xs text-subtle">
          {loading ? "Loading…" : `${filtered.length} channels`} · {countryObj.label}
        </p>
      </div>

      {/* States */}
      {loading && <LiveGridSkeleton />}
      {error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-card/30 py-20 text-center">
          <AlertTriangle className="h-8 w-8 text-accent" />
          <p className="font-semibold">Couldn&apos;t load channels for {countryObj.label}</p>
          <p className="max-w-xs text-sm text-muted">Try another country or check back shortly.</p>
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-card/30 py-20 text-center">
          <Tv className="h-8 w-8 text-muted" />
          <p className="font-semibold">No channels found</p>
          <p className="max-w-xs text-sm text-muted">Try a different category, sport, or country.</p>
        </div>
      )}

      {/* Channel grid */}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, DISPLAY_LIMIT).map((ch, i) => {
              const clean = cleanChannelName(ch.title);
              const quality = detectQuality(ch.title);
              const id = chanId(ch, i);
              const fav = isFavorite(id);
              return (
                <motion.div
                  key={`${ch.id}-${i}`}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35, delay: Math.min(i * 0.012, 0.25) }}
                  className="group relative flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card to-secondary transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)]"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setPlaying(ch)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setPlaying(ch)}
                    className="flex h-full w-full cursor-pointer flex-col"
                  >
                    {/* Favorite */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite({
                          id,
                          type: "tv",
                          title: clean,
                          poster_path: ch.logo ?? null,
                          backdrop_path: null,
                          vote_average: 0,
                        });
                      }}
                      aria-label="Favorite"
                      className={cn(
                        "absolute right-2 bottom-[64px] z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition-all hover:scale-110",
                        fav ? "bg-accent text-white" : "bg-black/50 text-white/80 opacity-0 group-hover:opacity-100"
                      )}
                    >
                      <Heart className={cn("h-4 w-4", fav && "fill-white")} />
                    </button>
                    {/* Logo zone */}
                    <div className="relative flex flex-1 items-center justify-center p-4">
                      <span className="absolute text-5xl font-black text-white/[0.05]">
                        {(clean || "?").charAt(0).toUpperCase()}
                      </span>
                      {ch.logo && (
                        <img
                          src={ch.logo}
                          alt={clean}
                          loading="lazy"
                          className="relative max-h-[60px] max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.opacity = "0";
                          }}
                        />
                      )}
                      {/* badges */}
                      <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-accent px-1.5 py-0.5 text-[8px] font-bold text-white shadow">
                        <Radio className="h-2 w-2" /> LIVE
                      </span>
                      <span className="absolute right-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[8px] font-bold text-emerald-400 backdrop-blur">
                        {quality}
                      </span>
                      {/* hover play */}
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-lg">
                          <Play className="ml-0.5 h-5 w-5 fill-black" />
                        </span>
                      </span>
                    </div>
                    {/* Footer */}
                    <div className="border-t border-white/[0.06] bg-black/30 px-3 py-2 backdrop-blur">
                      <p className="truncate text-xs font-bold text-white">{clean}</p>
                      <p className="truncate text-[10px] uppercase tracking-wide text-white/40">
                        {ch.group || countryObj.label}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Player modal */}
      <AnimatePresence>
        {playing && <PlayerModal channel={playing} country={countryObj.label} onClose={() => setPlaying(null)} />}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------- Player modal ------------------------------- */

function PlayerModal({
  channel,
  country,
  onClose,
}: {
  channel: LiveChannel;
  country: string;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let destroyed = false;
    setState("loading");
    const play = async () => {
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
            <h2 className="truncate text-sm font-semibold text-white">
              {cleanChannelName(channel.title)}
            </h2>
            <span className="hidden truncate text-xs text-muted sm:inline">
              {channel.group} · {country}
            </span>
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
        <div key={i} className="flex aspect-[4/3] flex-col rounded-2xl border border-line bg-card">
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
          <div className="border-t border-white/[0.06] p-2">
            <Skeleton className="h-2.5 w-3/4 rounded" />
            <Skeleton className="mt-2 h-2 w-1/2 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}


