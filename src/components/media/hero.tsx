"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Play, Plus, Check, Info, Star, Clock, Calendar } from "lucide-react";
import type { Media } from "@/lib/types";
import { cn, formatRating, getMediaType, getTitle, getYear } from "@/lib/utils";
import { imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";
import { useApp } from "@/components/providers/app-provider";

interface HeroProps {
  movies: Media[];
  genreMap?: Record<number, string>;
  logos?: Record<number, string>;
}

const ROTATE_MS = 8500;

export function Hero({ movies, genreMap = {}, logos = {} }: HeroProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { toggleWatchlist, isInWatchlist } = useApp();
  const { scrollY } = useScroll();

  const bgY = useTransform(scrollY, [0, 700], [0, 140]);
  const bgScale = useTransform(scrollY, [0, 700], [1.05, 1.2]);
  const contentY = useTransform(scrollY, [0, 500], [0, 80]);
  const contentOpacity = useTransform(scrollY, [0, 380], [1, 0]);

  useEffect(() => {
    if (paused || movies.length <= 1) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % movies.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [paused, index, movies.length]);

  if (!movies.length) return null;
  const movie = movies[index];
  const type = getMediaType(movie);
  const title = getTitle(movie);
  const year = getYear(movie.release_date ?? movie.first_air_date);
  const saved = isInWatchlist(movie.id);
  const genres =
    movie.genres?.map((g) => g.name) ??
    (movie.genre_ids ?? []).map((id) => genreMap[id]).filter(Boolean);
  const logo = logos[movie.id];

  return (
    <section
      className="relative h-[92vh] min-h-[600px] w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured titles"
    >
      {/* Backdrop crossfade */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.08 }}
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

      {/* Cinematic overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-transparent" />
      {/* radial glow behind text */}
      <div className="absolute inset-y-0 left-0 w-2/3 bg-[radial-gradient(ellipse_at_left,rgba(229,9,20,0.18),transparent_60%)]" />
      {/* soft vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.55)_100%)]" />

      {/* Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="absolute inset-x-0 bottom-0 px-4 pb-20 sm:px-6 lg:px-12"
      >
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              {/* Title artwork (logo) or text */}
              {logo ? (
                <div className="mb-4 h-[90px] w-[min(440px,80vw)] sm:h-[130px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl(logo, "w500")}
                    alt={title}
                    className="h-full w-full object-contain object-left drop-shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
                  />
                </div>
              ) : (
                <h1 className="mb-4 text-balance text-4xl font-black leading-[1.02] tracking-tight text-white drop-shadow-2xl sm:text-6xl lg:text-7xl">
                  {title}
                </h1>
              )}

              {/* Metadata */}
              <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                {movie.vote_average > 0 && (
                  <span className="flex items-center gap-1 font-semibold text-amber-400">
                    <Star className="h-4 w-4 fill-amber-400" /> {formatRating(movie.vote_average)}
                  </span>
                )}
                {year && (
                  <span className="flex items-center gap-1 text-white/70">
                    <Calendar className="h-3.5 w-3.5" /> {year}
                  </span>
                )}
                {type === "movie" && movie.runtime ? (
                  <span className="flex items-center gap-1 text-white/70">
                    <Clock className="h-3.5 w-3.5" /> {movie.runtime}m
                  </span>
                ) : null}
                <span className="rounded border border-white/15 px-1.5 py-0.5 text-[11px] font-semibold text-white/70">
                  {type === "tv" ? "Series" : "Movie"}
                </span>
              </div>

              {/* Genres */}
              {genres.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {genres.slice(0, 3).map((g, i) => (
                    <span key={`${g}-${i}`} className="text-sm text-white/60">
                      {g}
                      {i < Math.min(genres.length, 3) - 1 && <span className="ml-2 text-white/25">•</span>}
                    </span>
                  ))}
                </div>
              )}

              {/* Description with fade */}
              <p className="mb-6 max-w-xl text-pretty text-sm leading-relaxed text-white/80 [mask-image:linear-gradient(to_bottom,black_70%,transparent)] sm:text-base">
                {movie.overview}
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/watch/${type}/${movie.id}`}
                  className="group flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-black shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-white/20"
                >
                  <Play className="h-5 w-5 fill-black transition-transform group-hover:scale-110" />
                  Play
                </Link>
                <Link
                  href={`/${type}/${movie.id}`}
                  className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-white/20"
                >
                  <Info className="h-5 w-5" /> More Info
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
                    "flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-110",
                    saved ? "border-accent bg-accent text-white" : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  )}
                  aria-label="Add to list"
                >
                  {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Carousel indicators (bottom-right) */}
      {movies.length > 1 && (
        <div className="absolute bottom-8 right-4 z-10 flex items-center gap-1.5 sm:right-6 lg:right-12">
          {movies.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative h-1.5 overflow-hidden rounded-full transition-all duration-500",
                i === index ? "w-10 bg-white/25" : "w-4 bg-white/20 hover:bg-white/40"
              )}
            >
              {i === index && !paused && (
                <motion.span
                  key={index}
                  className="absolute inset-0 bg-white"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
