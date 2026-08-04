"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, Heart, Clapperboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/components/providers/app-provider";
import { TrailerModal } from "./trailer-modal";

interface DetailActionsProps {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  trailerKey: string | null;
}

export function DetailActions({
  id,
  type,
  title,
  poster_path,
  backdrop_path,
  vote_average,
  release_date,
  trailerKey,
}: DetailActionsProps) {
  const { isInWatchlist, toggleWatchlist, isFavorite, toggleFavorite } = useApp();
  const [trailerOpen, setTrailerOpen] = useState(false);

  const saved = isInWatchlist(id);
  const fav = isFavorite(id);
  const summary = { id, type, title, poster_path, backdrop_path, vote_average, release_date };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/watch/${type}/${id}`}
          className="group flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-black shadow-lg transition-all hover:scale-105"
        >
          <Play className="h-5 w-5 fill-black transition-transform group-hover:scale-110" />
          Watch Now
        </Link>

        <button
          type="button"
          onClick={() => toggleWatchlist(summary)}
          className={cn(
            "flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold backdrop-blur transition-all hover:scale-105",
            saved ? "border-accent bg-accent text-white" : "border-line bg-card/40 text-white hover:border-white/40"
          )}
        >
          {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          {saved ? "Saved" : "Watchlist"}
        </button>

        <button
          type="button"
          onClick={() => toggleFavorite(summary)}
          aria-label="Toggle favorite"
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur transition-all hover:scale-105",
            fav ? "border-accent bg-accent text-white" : "border-line bg-card/40 text-white hover:border-white/40"
          )}
        >
          <Heart className={cn("h-5 w-5", fav && "fill-white")} />
        </button>

        {trailerKey && (
          <button
            type="button"
            onClick={() => setTrailerOpen(true)}
            className="flex items-center gap-2 rounded-full border border-line bg-card/40 px-6 py-3 text-sm font-bold backdrop-blur transition-all hover:scale-105 hover:border-white/40"
          >
            <Clapperboard className="h-5 w-5" />
            Trailer
          </button>
        )}
      </div>

      <TrailerModal
        trailerKey={trailerKey}
        title={title}
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />
    </>
  );
}
