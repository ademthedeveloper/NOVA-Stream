"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, Info, ArrowLeft } from "lucide-react";
import type { Media } from "@/lib/types";
import { formatRuntime, formatRating, getYear } from "@/lib/utils";
import { useApp } from "@/components/providers/app-provider";
import { StreamingPlayer } from "@/components/player/streaming-player";
import { MediaRow } from "@/components/media/media-row";
import { Container } from "@/components/layout/container";

interface MovieWatchProps {
  movie: Media;
  recommendations: Media[];
}

export function MovieWatch({ movie, recommendations }: MovieWatchProps) {
  const { addContinueWatching } = useApp();

  // Record this title in Continue Watching.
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

  return (
    <Container className="pt-24">
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>
        <Link
          href={`/movie/${movie.id}`}
          className="flex items-center gap-1.5 rounded-full border border-line bg-card/50 px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-white"
        >
          <Info className="h-4 w-4" /> Details
        </Link>
      </div>

      <StreamingPlayer
        type="movie"
        mediaId={movie.id}
        imdbId={movie.imdb_id}
        title={movie.title ?? "Untitled"}
        posterPath={movie.poster_path}
        backdropPath={movie.backdrop_path}
        voteAverage={movie.vote_average}
        releaseDate={movie.release_date}
      />

      {/* Info */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{movie.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            {movie.vote_average > 0 && (
              <span className="font-semibold text-amber-400">★ {formatRating(movie.vote_average)}</span>
            )}
            {movie.release_date && <span>{getYear(movie.release_date)}</span>}
            {movie.runtime ? <span>{formatRuntime(movie.runtime)}</span> : null}
            {movie.genres?.slice(0, 3).map((g) => <span key={g.id}>{g.name}</span>)}
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted line-clamp-4">
            {movie.overview}
          </p>
        </div>
        <div className="lg:col-span-1" />
      </div>

      {recommendations.length > 0 && (
        <div className="mt-10">
          <MediaRow title="Up Next" items={recommendations} />
        </div>
      )}
    </Container>
  );
}
