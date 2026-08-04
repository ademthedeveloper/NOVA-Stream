"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Info, Play, CheckCircle2, Calendar, Clock, ChevronRight } from "lucide-react";
import type { Episode, Media } from "@/lib/types";
import { useApp } from "@/components/providers/app-provider";
import { CinematicPlayer } from "@/components/player/cinematic-player";
import { MediaRow } from "@/components/media/media-row";
import { ContinueWatching } from "@/components/media/continue-watching";
import { SmartImage } from "@/components/ui/smart-image";
import { imageUrl } from "@/lib/tmdb";
import { cn, formatDate, formatRating, getYear } from "@/lib/utils";

interface TVWatchProps {
  tv: Media;
  seasonNumber: number;
  episodeNumber: number;
  episodes: Episode[];
  recommendations: Media[];
  similar: Media[];
  trending: Media[];
}

export function TVWatch({
  tv,
  seasonNumber,
  episodeNumber,
  episodes,
  recommendations,
  similar,
  trending,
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

  const go = (s: number, e: number) => router.push(`/watch/tv/${tv.id}?s=${s}&e=${e}`, { scroll: false });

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

  const hasPrev = !(seasonNumber <= 1 && episodeNumber <= 1);
  const hasNext = !(seasonNumber >= maxSeason && episodeNumber >= episodes.length);

  const onPrev = () => {
    if (episodeNumber > 1) go(seasonNumber, episodeNumber - 1);
    else if (seasonNumber > 1) go(seasonNumber - 1, seasonEpCounts.get(seasonNumber - 1) ?? 1);
  };
  const onNext = () => {
    if (episodeNumber < episodes.length) go(seasonNumber, episodeNumber + 1);
    else if (seasonNumber < maxSeason) go(seasonNumber + 1, 1);
  };

  const current = episodes.find((e) => e.episode_number === episodeNumber);

  return (
    <div className="relative min-h-screen pb-16">
      {/* Cinematic backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[130vh] overflow-hidden">
        {tv.backdrop_path && (
          <SmartImage
            src={imageUrl(tv.backdrop_path, "original")}
            alt=""
            sizes="100vw"
            className="h-full w-full scale-110 blur-3xl"
          />
        )}
        <div className="absolute inset-0 bg-background/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/90 to-background" />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 pt-24 sm:px-6 lg:px-10">
        <div className="mb-4 flex items-center justify-between">
          <Link href={`/tv/${tv.id}`} className="flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-white">
            <ChevronLeft className="h-4 w-4" /> Back to series
          </Link>
          <Link href={`/tv/${tv.id}`} className="flex items-center gap-1.5 rounded-full border border-line bg-card/50 px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-white">
            <Info className="h-4 w-4" /> Details
          </Link>
        </div>

        <CinematicPlayer
          type="tv"
          mediaId={tv.id}
          imdbId={tv.imdb_id}
          title={tv.name ?? "Untitled"}
          episodeTitle={current?.name}
          year={getYear(tv.first_air_date)}
          genres={tv.genres?.map((g) => g.name)}
          rating={tv.vote_average}
          posterPath={tv.poster_path}
          backdropPath={tv.backdrop_path}
          releaseDate={tv.first_air_date}
          season={seasonNumber}
          episode={episodeNumber}
          hasPrev={hasPrev}
          hasNext={hasNext}
          onPrev={onPrev}
          onNext={onNext}
        />

        {/* Title + meta */}
        <div className="mt-8">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{tv.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            {tv.vote_average > 0 && <span className="font-semibold text-amber-400">★ {formatRating(tv.vote_average)}</span>}
            <span>Season {seasonNumber}</span>
            <span>Episode {episodeNumber}</span>
            {current?.runtime ? <span>{current.runtime}m</span> : null}
          </div>
          {current && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted line-clamp-3">{current.overview}</p>
          )}
        </div>

        {/* Episode browser */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-3 text-lg font-bold tracking-tight sm:text-xl">
              <span className="h-5 w-1 rounded-full bg-accent" /> Episodes
            </h2>
            <div className="relative">
              <select
                value={seasonNumber}
                onChange={(e) => go(Number(e.target.value), 1)}
                aria-label="Select season"
                className="appearance-none rounded-full border border-line bg-card/60 py-2 pl-4 pr-9 text-sm font-semibold focus:border-accent focus:outline-none"
              >
                {seasons.map((s) => (
                  <option key={s.id} value={s.season_number}>{s.name}</option>
                ))}
              </select>
              <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-muted" />
            </div>
          </div>

          <div className="space-y-2.5">
            {episodes.map((ep) => {
              const active = ep.episode_number === episodeNumber;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => go(seasonNumber, ep.episode_number)}
                  className={cn(
                    "group flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-all",
                    active ? "border-accent bg-accent/10" : "border-line bg-card/40 hover:border-white/20 hover:bg-card"
                  )}
                >
                  <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-card sm:w-44">
                    <SmartImage
                      src={imageUrl(ep.still_path, "w300")}
                      alt={ep.name}
                      sizes="176px"
                      className="h-full w-full"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                      {active ? <CheckCircle2 className="h-6 w-6 text-accent" /> : <Play className="h-6 w-6 fill-white text-white" />}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-accent">E{ep.episode_number}</span>
                      <p className="truncate text-sm font-semibold">{ep.name}</p>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted">{ep.overview || "No description available."}</p>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-subtle">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(ep.air_date)}</span>
                      {ep.runtime ? <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {ep.runtime}m</span> : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-12 space-y-10">
          <ContinueWatching />
          {recommendations.length > 0 && <MediaRow title="More Like This" items={recommendations} />}
          {similar.length > 0 && <MediaRow title="Related Series" items={similar} />}
          {trending.length > 0 && <MediaRow title="Trending Now" items={trending} />}
        </div>
      </div>
    </div>
  );
}
