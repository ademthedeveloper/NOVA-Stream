"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Plus, Check, Star } from "lucide-react";
import type { Media } from "@/lib/types";
import {
  cn,
  getMediaType,
  getTitle,
  getYear,
  formatRating,
} from "@/lib/utils";
import { imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";
import { useApp } from "@/components/providers/app-provider";

interface MediaCardProps {
  media: Media;
  index?: number;
  sizes?: string;
  priority?: boolean;
  /** Show an oversized rank numeral (Top 10). */
  rank?: number;
}

export function MediaCard({ media, index = 0, sizes, priority, rank }: MediaCardProps) {
  const { isInWatchlist, toggleWatchlist } = useApp();
  const type = getMediaType(media);
  const href = `/${type}/${media.id}`;
  const title = getTitle(media);
  const year = getYear(media.release_date ?? media.first_air_date);
  const saved = isInWatchlist(media.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
      className={cn("group/card relative w-full", rank !== undefined && "flex items-end")}
    >
      <div className={cn(rank !== undefined && "flex items-end gap-1")}>
        {rank !== undefined && (
          <span
            className="pointer-events-none select-none text-[110px] font-black leading-[0.8] tracking-tighter text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,0.18)] sm:text-[150px]"
            aria-hidden
          >
            {rank}
          </span>
        )}

        <Link
          href={href}
          className={cn(
            "relative block overflow-hidden rounded-xl bg-card ring-1 ring-line transition-all duration-500 ease-out",
            "group-hover/card:-translate-y-2 group-hover/card:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.8)]",
            rank !== undefined && "z-10 w-[150px] shrink-0 sm:w-[185px]"
          )}
          aria-label={`View ${title}`}
        >
          <div className="relative aspect-[2/3] w-full">
            <SmartImage
              src={imageUrl(media.poster_path, "w500")}
              alt={title}
              sizes={sizes ?? "200px"}
              priority={priority}
              className="h-full w-full"
              imgClassName="group-hover/card:scale-110"
            />

            {/* Top gradient + badges */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
              <div className="rounded-md bg-background/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted backdrop-blur">
                {type === "tv" ? "TV" : "Film"}
              </div>
              {media.vote_average > 0 && (
                <div className="flex items-center gap-1 rounded-md bg-background/70 px-1.5 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur">
                  <Star className="h-3 w-3 fill-amber-400" />
                  {formatRating(media.vote_average)}
                </div>
              )}
            </div>

            {/* Bottom info overlay on hover */}
            <div className="absolute inset-x-0 bottom-0 translate-y-3 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 opacity-0 transition-all duration-400 group-hover/card:translate-y-0 group-hover/card:opacity-100">
              <div className="flex items-center justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-black shadow-lg transition-transform duration-300 group-hover/card:scale-110">
                  <Play className="ml-0.5 h-5 w-5 fill-black" />
                </span>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Watchlist toggle — positioned over the card */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWatchlist({
            id: media.id,
            type,
            title,
            poster_path: media.poster_path,
            backdrop_path: media.backdrop_path,
            vote_average: media.vote_average,
            release_date: media.release_date ?? media.first_air_date,
          });
        }}
        aria-label={saved ? "Remove from watchlist" : "Add to watchlist"}
        aria-pressed={saved}
        className={cn(
          "absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition-all duration-300",
          "opacity-0 group-hover/card:opacity-100",
          saved
            ? "border-accent bg-accent text-white opacity-100"
            : "border-line bg-background/70 text-white hover:border-accent hover:bg-accent"
        )}
      >
        {saved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>

      {/* Title + year (always visible) */}
      {rank === undefined && (
        <div className="mt-2.5 px-0.5">
          <h3 className="truncate text-sm font-medium text-foreground transition-colors group-hover/card:text-white">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-muted">{year || "—"}</p>
        </div>
      )}
    </motion.div>
  );
}
