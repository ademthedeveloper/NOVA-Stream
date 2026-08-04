"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Play, Plus, Check, Info, Star, Clock, Calendar } from "lucide-react";
import type { Media } from "@/lib/types";
import {
  cn,
  formatRating,
  getMediaType,
  getTitle,
  getYear,
} from "@/lib/utils";
import { imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";
import { useApp } from "@/components/providers/app-provider";

interface HeroProps {
  movies: Media[];
  genreMap?: Record<number, string>;
}

const ROTATE_MS = 8000;

export function Hero({ movies, genreMap = {} }: HeroProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { toggleWatchlist, isInWatchlist } = useApp();
  const { scrollY } = useScroll();

  // Parallax: backdrop drifts and fades as the page scrolls.
  const bgY = useTransform(scrollY, [0, 700], [0, 140]);
  const bgScale = useTransform(scrollY, [0, 700], [1.05, 1.18]);
  const contentY = useTransform(scrollY, [0, 500], [0, 80]);
  const contentOpacity = useTransform(scrollY, [0, 360], [1, 0]);

  useEffect(() => {
    if (paused || movies.length <= 1) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % movies.length);
    }, ROTATE_MS);
    return () => clearInterval(t);
  }, [paused, movies.length]);

  if (!movies.length) return null;
  const movie = movies[index];
  const type = getMediaType(movie);
  const title = getTitle(movie);
  const year = getYear(movie.release_date ?? movie.first_air_date);
  const saved = isInWatchlist(movie.id);
  const genres =
    movie.genres?.map((g) => g.name) ??
    (movie.genre_ids ?? []).map((id) => genreMap[id]).filter(Boolean);

  return (
    <section
      className="relative h-[88vh] min-h-[560px] w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured titles"
    >
      {/* Backdrop crossfade */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
            <SmartImage
              src={imageUrl(movie.backdrop_path, "original")}
              alt={title}
              sizes="100vw"
              priority
              className="h-full w-full"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Cinematic gradients */}
      <div className="absolute inset-0 hero-fade-left" />
      <div className="absolute inset-0 hero-fade" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />

      {/* Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="absolute inset-x-0 bottom-0 px-4 pb-16 sm:px-6 lg:px-10 lg:pb-20"
      >
        <div className="mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <span className="rounded-md bg-accent/90 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                  Featured
                </span>
                {movie.vote_average > 0 && (
                  <span className="flex items-center gap-1 text-sm font-semibold text-amber-400">
                    <Star className="h-4 w-4 fill-amber-400" />
                    {formatRating(movie.vote_average)}
                  </span>
                )}
                {year && (
                  <span className="flex items-center gap-1 text-sm text-muted">
                    <Calendar className="h-3.5 w-3.5" /> {year}
                  </span>
                )}
                {type === "movie" && movie.runtime ? (
                  <span className="flex items-center gap-1 text-sm text-muted">
                    <Clock className="h-3.5 w-3.5" /> {movie.runtime}m
                  </span>
                ) : null}
              </div>

              <h1 className="text-balance text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl lg:text-7xl">
                <span className="text-gradient">{title}</span>
              </h1>

              {genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {genres.slice(0, 4).map((g, i) => (
                    <span
                      key={`${g}-${i}`}
                      className="rounded-full border border-line bg-card/40 px-3 py-1 text-xs font-medium text-muted backdrop-blur"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted line-clamp-3 sm:text-base">
                {movie.overview}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/watch/${type}/${movie.id}`}
                  className="group flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-black shadow-lg transition-all hover:scale-105 hover:shadow-white/20"
                >
                  <Play className="h-5 w-5 fill-black transition-transform group-hover:scale-110" />
                  Watch Now
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    toggleWatchlist({
                      id: movie.id,
                      type,
                      title,
                      poster_path: movie.poster_path,
                      backdrop_path: movie.backdrop_path,
                      vote_average: movie.vote_average,
                      release_date: movie.release_date ?? movie.first_air_date,
                    })
                  }
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold backdrop-blur transition-all hover:scale-105",
                    saved
                      ? "border-accent bg-accent text-white"
                      : "border-line bg-card/40 text-white hover:border-white/40"
                  )}
                >
                  {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                  {saved ? "In Watchlist" : "Watchlist"}
                </button>

                <Link
                  href={`/${type}/${movie.id}`}
                  className="flex items-center gap-2 rounded-full border border-line bg-card/40 px-6 py-3 text-sm font-bold backdrop-blur transition-all hover:scale-105 hover:border-white/40"
                >
                  <Info className="h-5 w-5" />
                  More Info
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Indicators */}
      {movies.length > 1 && (
        <div className="absolute bottom-6 right-4 z-10 flex gap-2 sm:right-6 lg:right-10">
          {movies.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show featured title ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500",
                i === index ? "w-8 bg-accent" : "w-3 bg-white/30 hover:bg-white/60"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
