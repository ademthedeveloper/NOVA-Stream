"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Heart, X, Play, Trash2, Clock } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Container } from "@/components/layout/container";
import { SmartImage } from "@/components/ui/smart-image";
import { EmptyState } from "@/components/ui/state";
import { ContinueWatching } from "@/components/media/continue-watching";
import { imageUrl } from "@/lib/tmdb";
import { formatRating, getYear } from "@/lib/utils";
import type { SavedItem } from "@/components/providers/app-provider";

const TABS = [
  { id: "watchlist", label: "Watchlist", icon: Bookmark },
  { id: "favorites", label: "Favorites", icon: Heart },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function WatchlistPage() {
  const { hydrated, watchlist, favorites, removeWatchlist, toggleFavorite } = useApp();
  const [tab, setTab] = useState<TabId>("watchlist");

  const items = tab === "watchlist" ? watchlist : favorites;

  return (
    <Container>
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
        <span className="text-gradient">My Library</span>
      </h1>
      <p className="mt-2 text-sm text-muted">
        Your personal collection — saved on this device.
      </p>

      <ContinueWatching />

      {/* Tabs */}
      <div className="mb-8 mt-8 inline-flex gap-1 rounded-full border border-line bg-card/50 p-1">
        {TABS.map((t) => {
          const count = t.id === "watchlist" ? watchlist.length : favorites.length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                tab === t.id ? "text-white" : "text-muted hover:text-white"
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="watchlist-tab"
                  className="absolute inset-0 -z-10 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <t.icon className="h-4 w-4" />
              {t.label}
              <span className="rounded-full bg-background/50 px-1.5 text-xs">{count}</span>
            </button>
          );
        })}
      </div>

      {!hydrated ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] w-full rounded-xl shimmer" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={tab === "watchlist" ? "Your watchlist is empty" : "No favorites yet"}
          message={
            tab === "watchlist"
              ? "Tap the ＋ on any title to save it here for later."
              : "Mark titles with a heart to keep your all-time favorites here."
          }
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        >
          <AnimatePresence mode="popLayout">
            {items.map((item, i) => (
              <WatchlistCard
                key={item.id}
                item={item}
                index={i}
                tab={tab}
                onRemove={() =>
                  tab === "watchlist"
                    ? removeWatchlist(item.id)
                    : toggleFavorite({
                        id: item.id,
                        type: item.type,
                        title: item.title,
                        poster_path: item.poster_path,
                        backdrop_path: item.backdrop_path,
                        vote_average: item.vote_average,
                        release_date: item.release_date,
                      })
                }
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </Container>
  );
}

function WatchlistCard({
  item,
  index,
  tab,
  onRemove,
}: {
  item: SavedItem;
  index: number;
  tab: TabId;
  onRemove: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.35, delay: index * 0.02 }}
      className="group relative"
    >
      <Link
        href={`/${item.type}/${item.id}`}
        className="relative block overflow-hidden rounded-xl bg-card ring-1 ring-line transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.8)]"
      >
        <div className="relative aspect-[2/3] w-full">
          <SmartImage
            src={imageUrl(item.poster_path, "w500")}
            alt={item.title}
            sizes="200px"
            className="h-full w-full"
            imgClassName="group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-black shadow-lg">
              <Play className="ml-0.5 h-5 w-5 fill-black" />
            </span>
          </div>
          {item.vote_average > 0 && (
            <span className="absolute right-2 top-2 rounded-md bg-background/70 px-1.5 py-0.5 text-xs font-bold text-amber-400 backdrop-blur">
              ★ {formatRating(item.vote_average)}
            </span>
          )}
        </div>
        <div className="p-3">
          <p className="truncate text-sm font-medium">{item.title}</p>
          <p className="text-xs text-muted">
            {getYear(item.release_date) || (item.type === "tv" ? "Series" : "Movie")}
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${item.title} from ${tab}`}
        className="absolute -right-1.5 -top-1.5 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-white opacity-0 shadow-lg transition-all hover:scale-110 group-hover:opacity-100"
      >
        {tab === "watchlist" ? <Trash2 className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
      </button>
    </motion.div>
  );
}
