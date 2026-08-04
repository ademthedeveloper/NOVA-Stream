"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { Media } from "@/lib/types";
import { MediaCard } from "./media-card";
import { cn } from "@/lib/utils";

interface MediaRowProps {
  title: string;
  items: Media[];
  seeAllHref?: string;
  sizes?: string;
  /** Number items as a Top 10 leaderboard. */
  ranked?: boolean;
}

export function MediaRow({ title, items, seeAllHref, sizes, ranked }: MediaRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (!items?.length) return null;

  return (
    <section className="group/row relative">
      <div className="mb-3 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <motion.h2
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 text-lg font-bold tracking-tight sm:text-xl"
        >
          <span className="h-5 w-1 rounded-full bg-accent" />
          {title}
        </motion.h2>

        <div className="flex items-center gap-2">
          {seeAllHref && (
            <Link
              href={seeAllHref}
              className="hidden items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-white sm:flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              disabled={!canLeft}
              aria-label={`Scroll ${title} left`}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card/60 backdrop-blur transition-all",
                canLeft
                  ? "opacity-0 hover:bg-accent hover:border-accent group-hover/row:opacity-100"
                  : "pointer-events-none opacity-0"
              )}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              disabled={!canRight}
              aria-label={`Scroll ${title} right`}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card/60 backdrop-blur transition-all",
                canRight
                  ? "opacity-0 hover:bg-accent hover:border-accent group-hover/row:opacity-100"
                  : "pointer-events-none opacity-0"
              )}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:px-6 lg:px-10"
      >
        {items.map((item, i) => (
          <div
            key={`${item.id}-${i}`}
            className={cn(
              "w-[150px] shrink-0 snap-start sm:w-[170px] lg:w-[180px]",
              ranked && "w-[240px] sm:w-[300px]"
            )}
          >
            <MediaCard
              media={item}
              index={i}
              sizes={sizes}
              rank={ranked ? i + 1 : undefined}
            />
          </div>
        ))}
        {/* Trailing spacer so last card isn't clipped by scroll padding */}
        <div className="w-1 shrink-0" aria-hidden />
      </div>
    </section>
  );
}
