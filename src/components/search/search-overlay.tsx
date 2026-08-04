"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, Film, Tv, User, Loader2, SearchX } from "lucide-react";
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

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchData | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus + reset on open, close on Escape.
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
      setResults(null);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Debounced search.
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
        const data = (await res.json()) as SearchData;
        setResults(data);
      } catch {
        setResults({ movies: [], tv: [], people: [] });
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(t);
  }, [query]);

  const hasResults =
    !!results &&
    (results.movies.length || results.tv.length || results.people.length) > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[90] flex justify-center bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong mt-[8vh] flex h-[82vh] w-[92vw] max-w-3xl flex-col overflow-hidden rounded-2xl border border-line shadow-2xl"
          >
            {/* Input */}
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-accent" />
              ) : (
                <Search className="h-5 w-5 text-muted" />
              )}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, TV shows, actors…"
                className="flex-1 bg-transparent text-lg font-medium text-foreground placeholder:text-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-card hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Results */}
            <div className="no-scrollbar flex-1 overflow-y-auto p-4">
              {!query.trim() && (
                <EmptyHint
                  icon={<Search className="h-8 w-8" />}
                  title="Start typing to search"
                  subtitle="Find movies, series and people from the TMDb catalog"
                />
              )}

              {query.trim() && !loading && !hasResults && (
                <EmptyHint
                  icon={<SearchX className="h-8 w-8" />}
                  title={`No results for “${query}”`}
                  subtitle="Try a different title or actor name"
                />
              )}

              {hasResults && (
                <div className="space-y-6">
                  {results!.movies.length > 0 && (
                    <Group label="Movies" icon={<Film className="h-4 w-4" />}>
                      {results!.movies.map((m) => (
                        <ResultRow key={`m-${m.id}`} media={m} onClose={onClose} />
                      ))}
                    </Group>
                  )}
                  {results!.tv.length > 0 && (
                    <Group label="TV Shows" icon={<Tv className="h-4 w-4" />}>
                      {results!.tv.map((m) => (
                        <ResultRow key={`t-${m.id}`} media={m} onClose={onClose} />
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

function Group({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-muted">
        {icon} {label}
      </h3>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function ResultRow({ media, onClose }: { media: Media; onClose: () => void }) {
  const type = getMediaType(media);
  return (
    <Link
      href={`/${type}/${media.id}`}
      onClick={onClose}
      className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-card"
    >
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md bg-card">
        <SmartImage
          src={imageUrl(media.poster_path, "w185")}
          alt={getTitle(media)}
          sizes="48px"
          className="h-full w-full"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{getTitle(media)}</p>
        <p className="text-xs text-muted">
          {getYear(media.release_date ?? media.first_air_date) || "—"} ·{" "}
          {type === "tv" ? "TV Series" : "Movie"}
        </p>
      </div>
    </Link>
  );
}

function PersonRow({
  person,
  onClose,
}: {
  person: MultiSearchResult;
  onClose: () => void;
}) {
  const knownFor = (person.known_for ?? [])
    .map((k) => getTitle(k))
    .slice(0, 2)
    .join(", ");
  return (
    <Link
      href={`/search?q=${encodeURIComponent(person.name ?? "")}`}
      onClick={onClose}
      className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-card"
    >
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-card">
        <SmartImage
          src={imageUrl(person.profile_path, "w185")}
          alt={person.name ?? "Person"}
          sizes="56px"
          className="h-full w-full"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{person.name}</p>
        <p className="truncate text-xs text-muted">
          {knownFor ? `Known for ${knownFor}` : "Person"}
        </p>
      </div>
    </Link>
  );
}

function EmptyHint({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card text-muted">
        {icon}
      </div>
      <p className="font-semibold text-foreground">{title}</p>
      <p className="max-w-xs text-sm text-muted">{subtitle}</p>
    </div>
  );
}
