"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, Play, CheckCircle2 } from "lucide-react";
import type { Episode, Media } from "@/lib/types";
import { useApp } from "@/components/providers/app-provider";
import { StreamingPlayer } from "@/components/player/streaming-player";
import { MediaRow } from "@/components/media/media-row";
import { Container } from "@/components/layout/container";
import { SmartImage } from "@/components/ui/smart-image";
import { imageUrl } from "@/lib/tmdb";
import { cn, formatDate, formatRating, getYear } from "@/lib/utils";

interface TVWatchProps {
  tv: Media;
  seasonNumber: number;
  episodeNumber: number;
  episodes: Episode[];
  recommendations: Media[];
}

export function TVWatch({
  tv,
  seasonNumber,
  episodeNumber,
  episodes,
  recommendations,
}: TVWatchProps) {
  const router = useRouter();
  const { addContinueWatching } = useApp();

  const seasons = useMemo(
    () => (tv.seasons ?? []).filter((s) => s.season_number > 0 && s.episode_count > 0),
    [tv.seasons]
  );
  const maxSeason = seasons.reduce((m, s) => Math.max(m, s.season_number), 1);
  const seasonEpCounts = useMemo(
    () => new Map(seasons.map((s) => [s.season_number, s.episode_count])),
    [seasons]
  );

  const go = (s: number, e: number) =>
    router.push(`/watch/tv/${tv.id}?s=${s}&e=${e}`, { scroll: false });

  // Track progress + scroll to top whenever the episode changes.
  useEffect(() => {
    addContinueWatching({
      id: tv.id,
      type: "tv",
      title: tv.name ?? "Untitled",
      poster_path: tv.poster_path,
      backdrop_path: tv.backdrop_path,
      vote_average: tv.vote_average,
      release_date: tv.first_air_date,
      season: seasonNumber,
      episode: episodeNumber,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tv.id, seasonNumber, episodeNumber]);

  const prevDisabled = seasonNumber <= 1 && episodeNumber <= 1;
  const nextDisabled =
    seasonNumber >= maxSeason && episodeNumber >= episodes.length;

  const onPrev = () => {
    if (episodeNumber > 1) go(seasonNumber, episodeNumber - 1);
    else if (seasonNumber > 1) go(seasonNumber - 1, seasonEpCounts.get(seasonNumber - 1) ?? 1);
  };
  const onNext = () => {
    if (episodeNumber < episodes.length) go(seasonNumber, episodeNumber + 1);
    else if (seasonNumber < maxSeason) go(seasonNumber + 1, 1);
  };

  return (
    <Container className="pt-24">
      <div className="mb-4 flex items-center justify-between">
        <Link href={`/tv/${tv.id}`} className="flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-white">
          <ChevronLeft className="h-4 w-4" /> Back to series
        </Link>
        <Link href={`/tv/${tv.id}`} className="flex items-center gap-1.5 rounded-full border border-line bg-card/50 px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-white">
          <Info className="h-4 w-4" /> Details
        </Link>
      </div>

      <StreamingPlayer
        type="tv"
        mediaId={tv.id}
        imdbId={tv.imdb_id}
        title={`${tv.name ?? "Untitled"} S${seasonNumber} E${episodeNumber}`}
        season={seasonNumber}
        episode={episodeNumber}
        posterPath={tv.poster_path}
        backdropPath={tv.backdrop_path}
        voteAverage={tv.vote_average}
        releaseDate={tv.first_air_date}
        onEnded={onNext}
      />

      {/* Episode controls */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{tv.name}</h1>
          <p className="mt-1 text-sm text-muted">
            Season {seasonNumber} · Episode {episodeNumber}
            {episodes.find((e) => e.episode_number === episodeNumber)?.name
              ? ` — ${episodes.find((e) => e.episode_number === episodeNumber)?.name}`
              : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Season selector */}
          <div className="relative">
            <select
              value={seasonNumber}
              onChange={(e) => go(Number(e.target.value), 1)}
              aria-label="Select season"
              className="appearance-none rounded-full border border-line bg-card/60 py-2 pl-4 pr-9 text-sm font-semibold focus:border-accent focus:outline-none"
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.season_number}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-muted" />
          </div>

          <button
            type="button"
            onClick={onPrev}
            disabled={prevDisabled}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card/60 transition-colors enabled:hover:border-accent enabled:hover:text-accent disabled:opacity-30"
            aria-label="Previous episode"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={nextDisabled}
            className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:opacity-30"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Episode list */}
      <div className="mt-6 space-y-2.5">
        {episodes.map((ep) => {
          const active = ep.episode_number === episodeNumber;
          return (
            <button
              key={ep.id}
              type="button"
              onClick={() => go(seasonNumber, ep.episode_number)}
              className={cn(
                "group flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-all",
                active
                  ? "border-accent bg-accent/10"
                  : "border-line bg-card/40 hover:border-white/20 hover:bg-card"
              )}
            >
              <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-card sm:w-40">
                <SmartImage
                  src={imageUrl(ep.still_path, "w300")}
                  alt={ep.name}
                  sizes="160px"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                  {active ? (
                    <CheckCircle2 className="h-6 w-6 text-accent" />
                  ) : (
                    <Play className="h-6 w-6 fill-white text-white" />
                  )}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-accent">E{ep.episode_number}</span>
                  <p className="truncate text-sm font-semibold">{ep.name}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{ep.overview || "No description available."}</p>
                <p className="mt-1 text-[11px] text-subtle">{formatDate(ep.air_date)}{ep.runtime ? ` · ${ep.runtime}m` : ""}</p>
              </div>
            </button>
          );
        })}
      </div>

      {recommendations.length > 0 && (
        <div className="mt-10">
          <MediaRow title="You Might Also Like" items={recommendations} />
        </div>
      )}
    </Container>
  );
}
