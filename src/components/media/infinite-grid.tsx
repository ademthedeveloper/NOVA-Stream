"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Media } from "@/lib/types";
import { MediaCard } from "./media-card";

interface InfiniteGridProps {
  kind: string;
  genre?: string;
  sort?: string;
  window?: "day" | "week";
  lang?: string;
  provider?: number;
  initialItems: Media[];
  /** Page number of the *next* page to fetch (usually 2). */
  startPage: number;
}

const MAX_PAGES = 500;

/**
 * Responsive grid that loads additional pages from /api/browse as the user
 * scrolls, using an IntersectionObserver sentinel element.
 */
export function InfiniteGrid({
  kind,
  genre,
  sort,
  window,
  lang,
  provider,
  initialItems,
  startPage,
}: InfiniteGridProps) {
  const [items, setItems] = useState<Media[]>(initialItems);
  const [page, setPage] = useState(startPage);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(initialItems.length === 0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || done) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ kind, page: String(page) });
      if (genre) params.set("genre", genre);
      if (sort) params.set("sort", sort);
      if (window) params.set("window", window);

      const res = await fetch(`/api/browse?${params.toString()}`);
      const data = (await res.json()) as { results: Media[] };

      if (!data.results.length) {
        setDone(true);
      } else {
        setItems((prev) => [...prev, ...data.results]);
        setPage((p) => p + 1);
        if (data.results.length < 20 || page + 1 >= MAX_PAGES) setDone(true);
      }
    } catch {
      setDone(true);
    } finally {
      setLoading(false);
    }
  }, [kind, genre, sort, window, page, loading, done]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "600px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  if (items.length === 0) return null;

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((media, i) => (
          <MediaCard key={`${media.id}-${i}`} media={media} index={i % 12} />
        ))}
      </div>

      <div ref={sentinelRef} className="flex items-center justify-center py-10">
        {loading && (
          <Loader2 className="h-7 w-7 animate-spin text-accent" aria-label="Loading more" />
        )}
        {done && items.length > 0 && (
          <p className="text-sm text-subtle">You&apos;ve reached the end</p>
        )}
      </div>
    </div>
  );
}
