"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Info, Clapperboard } from "lucide-react";
import type { Media } from "@/lib/types";
import { formatRuntime, formatRating, getYear, pickTrailer } from "@/lib/utils";
import { useApp } from "@/components/providers/app-provider";
import { Player } from "@/components/player/player";
import { MediaRow } from "@/components/media/media-row";
import { ContinueWatching } from "@/components/media/continue-watching";
import { CastRow } from "@/components/media/cast-row";
import { TrailerModal } from "@/components/media/trailer-modal";

interface MovieWatchProps {
  movie: Media;
  recommendations: Media[];
  similar: Media[];
  trending: Media[];
}

export function MovieWatch({ movie, recommendations, similar, trending }: MovieWatchProps) {
  const { addContinueWatching } = useApp();

  // Ensure the title lands in Continue Watching immediately (progress is then
  // refined by live postMessage events from the player).
  useEffect(() => {
    addContinueWatching({
      id: movie.id,
      type: "movie",
      title: movie.title ?? "Untitled",
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      vote_average: movie.vote_average,
      release_date: movie.release_date,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movie.id]);

  const [trailerOpen, setTrailerOpen] = useState(false);
  const trailerKey = pickTrailer(movie.videos);
  const cast = movie.credits?.cast ?? [];

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto max-w-[1400px] px-4 pt-24 sm:px-6 lg:px-10">
        <div className="mb-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-white">
            <ChevronLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
            {trailerKey && (
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-line bg-card/50 px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-white"
              >
                <Clapperboard className="h-4 w-4" /> Trailer
              </button>
            )}
            <Link href={`/movie/${movie.id}`} className="flex items-center gap-1.5 rounded-full border border-line bg-card/50 px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-white">
              <Info className="h-4 w-4" /> Details
            </Link>
          </div>
        </div>

        <Player
          type="movie"
          mediaId={movie.id}
          imdbId={movie.imdb_id}
          title={movie.title ?? "Untitled"}
          backdropPath={movie.backdrop_path}
        />

        {/* Info */}
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{movie.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              {movie.vote_average > 0 && (
                <span className="font-semibold text-amber-400">★ {formatRating(movie.vote_average)}</span>
              )}
              {movie.release_date && <span>{getYear(movie.release_date)}</span>}
              {movie.runtime ? <span>{formatRuntime(movie.runtime)}</span> : null}
              {movie.genres?.slice(0, 3).map((g) => (
                <span key={g.id}>{g.name}</span>
              ))}
            </div>
            {movie.tagline && <p className="mt-3 text-sm italic text-muted">“{movie.tagline}”</p>}
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted line-clamp-5">
              {movie.overview}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 self-start">
            <Fact label="Status" value={movie.status ?? "—"} />
            <Fact label="Language" value={movie.spoken_languages?.[0]?.english_name ?? "—"} />
            <Fact label="Budget" value={movie.budget ? `$${(movie.budget / 1e6).toFixed(0)}M` : "—"} />
            <Fact label="Revenue" value={movie.revenue ? `$${(movie.revenue / 1e6).toFixed(0)}M` : "—"} />
          </div>
        </div>

        {/* Cast */}
        {cast.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 flex items-center gap-3 text-lg font-bold tracking-tight sm:text-xl">
              <span className="h-5 w-1 rounded-full bg-accent" /> Top Cast
            </h2>
            <CastRow cast={cast} />
          </div>
        )}

        {/* Recommendations */}
        <div className="mt-12 space-y-10">
          <ContinueWatching />
          {recommendations.length > 0 && <MediaRow title="More Like This" items={recommendations} />}
          {similar.length > 0 && <MediaRow title="Because You Watched" items={similar} />}
          {trending.length > 0 && <MediaRow title="Trending Now" items={trending} />}
        </div>
      </div>

      <TrailerModal trailerKey={trailerKey} title={movie.title ?? "Trailer"} open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card/40 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
