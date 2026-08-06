"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, Film, Tv, User, Loader2, SearchX, TrendingUp, Clock } from "lucide-react";
import type { Media, MultiSearchResult } from "@/lib/types";
import { getMediaType, getTitle, getYear } from "@/lib/utils";
import { imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

interface SearchData {
  movies: Media[];
  tv: Media[];
  people: MultiSearchResult[];
  total?: number;
}

const TRENDING = ["Dune", "Breaking Bad", "The Bear", "Oppenheimer", "Anime", "Marvel"];
const RECENT_KEY = "nova.recentSearches";

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchData | null>(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
      try {
        setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"));
      } catch {
        setRecent([]);
      }
    } else {
      setQuery("");
      setResults(null);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        setResults((await res.json()) as SearchData);
      } catch {
        setResults({ movies: [], tv: [], people: [] });
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => clearTimeout(t);
  }, [query]);

  const saveRecent = (term: string) => {
    const t = term.trim();
    if (!t) return;
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  };

  const hasResults =
    !!results && (results.movies.length || results.tv.length || results.people.length) > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[90] flex flex-col bg-black/80 backdrop-blur-2xl"
          onClick={onClose}
        >
          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto mt-[8vh] w-[92vw] max-w-3xl"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-5 py-4 shadow-2xl backdrop-blur-xl">
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-accent" />
              ) : (
                <Search className="h-5 w-5 text-white/50" />
              )}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveRecent(query)}
                placeholder="Search movies, shows, people…"
                className="flex-1 bg-transparent text-lg font-medium text-white placeholder:text-white/30 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="no-scrollbar mt-3 max-h-[68vh] overflow-y-auto rounded-2xl">
              {!query.trim() && (
                <div className="space-y-6 p-2">
                  {recent.length > 0 && (
                    <div>
                      <h3 className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-white/40">
                        <Clock className="h-3.5 w-3.5" /> Recent
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {recent.map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setQuery(r)}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <h3 className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-white/40">
                      <TrendingUp className="h-3.5 w-3.5" /> Trending searches
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {TRENDING.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setQuery(t)}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {query.trim() && !loading && !hasResults && (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.04] text-white/40">
                    <SearchX className="h-7 w-7" />
                  </div>
                  <p className="font-semibold text-white">No results for “{query}”</p>
                  <p className="text-sm text-white/40">Try a different title or actor.</p>
                </div>
              )}

              {hasResults && (
                <div className="space-y-6">
                  {results!.movies.length > 0 && (
                    <Group label="Movies" icon={<Film className="h-4 w-4" />}>
                      {results!.movies.map((m) => (
                        <ResultRow key={`m-${m.id}`} media={m} onClose={onClose} onPick={() => saveRecent(query)} />
                      ))}
                    </Group>
                  )}
                  {results!.tv.length > 0 && (
                    <Group label="TV Shows" icon={<Tv className="h-4 w-4" />}>
                      {results!.tv.map((m) => (
                        <ResultRow key={`t-${m.id}`} media={m} onClose={onClose} onPick={() => saveRecent(query)} />
                      ))}
                    </Group>
                  )}
                  {results!.people.length > 0 && (
                    <Group label="People" icon={<User className="h-4 w-4" />}>
                      {results!.people.map((p) => (
                        <PersonRow key={`p-${p.id}`} person={p} onClose={onClose} />
                      ))}
                    </Group>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Group({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-white/40">
        {icon} {label}
      </h3>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function ResultRow({ media, onClose, onPick }: { media: Media; onClose: () => void; onPick: () => void }) {
  const type = getMediaType(media);
  return (
    <Link
      href={`/${type}/${media.id}`}
      onClick={() => {
        onPick();
        onClose();
      }}
      className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.06]"
    >
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md bg-white/[0.04]">
        <SmartImage src={imageUrl(media.poster_path, "w185")} alt={getTitle(media)} sizes="48px" className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-white">{getTitle(media)}</p>
        <p className="text-xs text-white/40">
          {getYear(media.release_date ?? media.first_air_date) || "—"} · {type === "tv" ? "Series" : "Movie"}
        </p>
      </div>
    </Link>
  );
}

function PersonRow({ person, onClose }: { person: MultiSearchResult; onClose: () => void }) {
  const knownFor = (person.known_for ?? []).map((k) => getTitle(k)).slice(0, 2).join(", ");
  return (
    <Link
      href={`/search?q=${encodeURIComponent(person.name ?? "")}`}
      onClick={onClose}
      className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.06]"
    >
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-white/[0.04]">
        <SmartImage src={imageUrl(person.profile_path, "w185")} alt={person.name ?? "Person"} sizes="56px" className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-white">{person.name}</p>
        <p className="truncate text-xs text-white/40">{knownFor ? `Known for ${knownFor}` : "Person"}</p>
      </div>
    </Link>
  );
}
