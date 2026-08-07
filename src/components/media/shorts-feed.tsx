"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Star, ChevronUp, ChevronDown, Info } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, formatRating } from "@/lib/utils";

interface ShortItem {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster: string;
  backdrop: string;
  trailerKey: string | null;
  rating: number;
  overview: string;
}

export function ShortsFeed({ items }: { items: ShortItem[] }) {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = items[index];

  const next = () => setIndex((i) => Math.min(i + 1, items.length - 1));
  const prev = () => setIndex((i) => Math.max(i - 1, 0));

  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientY);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const delta = touchStart - e.changedTouches[0].clientY;
    if (delta > 50) next();
    else if (delta < -50) prev();
    setTouchStart(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 30) next();
    else if (e.deltaY < -30) prev();
  };

  if (!current) return null;

  return (
    <div className="flex items-start justify-center gap-4">
      {/* Vertical feed */}
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        className="relative mx-auto h-[72vh] w-full max-w-[400px] snap-y snap-mandatory overflow-hidden rounded-3xl border border-white/10 bg-black"
      >
        <AnimatePresence mode="popLayout">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 400, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -400, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="relative h-full w-full"
          >
            {/* Backdrop image */}
            <SmartImage
              src={current.backdrop}
              alt={current.title}
              sizes="400px"
              className="h-full w-full"
              imgClassName="object-cover"
            />
            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/60" />

            {/* Trailer badge if available */}
            {current.trailerKey && (
              <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                <Play className="h-3 w-3 fill-white" /> Trailer
              </span>
            )}

            {/* Rating */}
            {current.rating > 0 && (
              <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-400 backdrop-blur-md">
                <Star className="h-3 w-3 fill-amber-400" /> {formatRating(current.rating)}
              </span>
            )}

            {/* Bottom content */}
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h2 className="text-2xl font-black tracking-tight text-white drop-shadow-lg">{current.title}</h2>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/70">{current.overview}</p>
              <div className="mt-3 flex items-center gap-2">
                <Link
                  href={`/watch/${current.type}/${current.id}`}
                  className="flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition-transform hover:scale-105"
                >
                  <Play className="h-4 w-4 fill-black" /> Watch Now
                </Link>
                <Link
                  href={`/${current.type}/${current.id}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  <Info className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots */}
        <div className="absolute right-2 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1.5">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Short ${i + 1}`}
              className={cn(
                "w-1 rounded-full transition-all duration-300",
                i === index ? "h-6 bg-white" : "h-2 bg-white/30 hover:bg-white/50"
              )}
            />
          ))}
        </div>
      </div>

      {/* Desktop nav arrows */}
      <div className="hidden flex-col gap-2 lg:flex">
        <button
          type="button"
          onClick={prev}
          disabled={index === 0}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur-xl transition-all hover:bg-white/10 disabled:opacity-30"
          aria-label="Previous short"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          disabled={index === items.length - 1}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur-xl transition-all hover:bg-white/10 disabled:opacity-30"
          aria-label="Next short"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
        <span className="mt-2 text-center text-xs text-white/40">{index + 1} / {items.length}</span>
      </div>
    </div>
  );
}
