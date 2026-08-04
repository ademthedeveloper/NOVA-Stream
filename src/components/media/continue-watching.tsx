"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { SmartImage } from "@/components/ui/smart-image";
import { imageUrl } from "@/lib/tmdb";
import { getYear } from "@/lib/utils";

/** Continue Watching row — backed entirely by localStorage. */
export function ContinueWatching() {
  const { hydrated, continueWatching, clearContinueWatching } = useApp();

  if (!hydrated || continueWatching.length === 0) return null;

  return (
    <section className="group/row relative">
      <div className="mb-3 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <h2 className="flex items-center gap-3 text-lg font-bold tracking-tight sm:text-xl">
          <span className="h-5 w-1 rounded-full bg-accent" />
          Continue Watching
        </h2>
        <button
          type="button"
          onClick={clearContinueWatching}
          className="flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent"
        >
          <Trash2 className="h-4 w-4" /> Clear
        </button>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:px-6 lg:px-10">
        <AnimatePresence mode="popLayout">
          {continueWatching.map((item, i) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
              className="group/cw relative w-[280px] shrink-0 sm:w-[320px]"
            >
              <Link
                href={
                  item.type === "tv" && item.season
                    ? `/watch/tv/${item.id}?s=${item.season}&e=${item.episode ?? 1}`
                    : `/watch/${item.type}/${item.id}`
                }
                className="relative block overflow-hidden rounded-xl bg-card ring-1 ring-line transition-all duration-500 group-hover/cw:-translate-y-1.5 group-hover/cw:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.8)]"
              >
                <div className="relative aspect-video w-full">
                  <SmartImage
                    src={imageUrl(item.backdrop_path ?? item.poster_path, "w500")}
                    alt={item.title}
                    sizes="320px"
                    className="h-full w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover/cw:opacity-100">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-black shadow-lg">
                      <Play className="ml-0.5 h-5 w-5 fill-black" />
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                    <div
                      className="h-full bg-accent"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
                <div className="p-3">
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.season ? `S${item.season} E${item.episode ?? 1}` : getYear(item.release_date) || "Movie"}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="w-1 shrink-0" aria-hidden />
      </div>
    </section>
  );
}
