"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search as SearchIcon, TrendingUp, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Container } from "@/components/layout/container";
import { MediaCard } from "@/components/media/media-card";
import { EmptyState } from "@/components/ui/state";
import type { Media } from "@/lib/types";
import { getMediaType, getTitle } from "@/lib/utils";
import { imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";

const TRENDING_TERMS = ["Dune", "Breaking Bad", "The Bear", "Oppenheimer", "Anime", "Marvel"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  const [trending, setTrending] = useState<Media[]>([]);

  // Load trending on mount.
  useEffect(() => {
    fetch("/api/browse?kind=trending&window=day")
      .then((r) => r.json())
      .then((d) => {
        if (d.results) setTrending(d.results.slice(0, 20));
      })
      .catch(() => {});
  }, []);

  // Debounced search.
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        const all = [...(data.movies ?? []), ...(data.tv ?? [])].filter((m: Media) => m.poster_path);
        setResults(all);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <div className="relative min-h-screen">
      <div className="mx-auto max-w-[1400px] px-4 pt-32 pb-16 sm:px-6 lg:px-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Ready for an adventure?
          </h1>
          <p className="mt-3 text-sm text-white/50 sm:text-base">Search across thousands of movies and TV shows.</p>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mx-auto mt-8 max-w-3xl"
        >
          <div className="relative">
            <SearchIcon className="absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for tv shows and movies..."
              className="w-full rounded-full border border-white/10 bg-white/[0.05] py-4 pl-14 pr-5 text-lg text-white shadow-2xl backdrop-blur-2xl placeholder:text-white/40 focus:border-accent focus:outline-none"
              autoFocus
            />
            {loading && (
              <Loader2 className="absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-accent" />
            )}
          </div>

          {/* Trending terms (when empty) */}
          {!query.trim() && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {TRENDING_TERMS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setQuery(t)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Results */}
        {query.trim() && (
          <div className="mt-10">
            <p className="mb-4 text-sm text-white/40">
              {loading ? "Searching…" : `${results.length} results for "${query}"`}
            </p>
            {results.length === 0 && !loading ? (
              <EmptyState icon="search" title={`No results for "${query}"`} message="Try a different title or keyword." />
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {results.map((m, i) => (
                  <MediaCard key={`${m.id}-${i}`} media={m} index={i} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Trending today (when no search) */}
        {!query.trim() && trending.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
              <TrendingUp className="h-5 w-5 text-accent" /> Trending Today
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {trending.map((m, i) => (
                <MediaCard key={`${m.id}-${i}`} media={m} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
