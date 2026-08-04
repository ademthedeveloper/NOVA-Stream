"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { SORT_OPTIONS, type SortOption } from "@/lib/filters";
import { cn } from "@/lib/utils";
import type { Genre } from "@/lib/types";

interface SortFilterProps {
  type: "movie" | "tv";
  genres?: Genre[];
  /** Show the genre dropdown. */
  withGenre?: boolean;
}

/** Segmented sort control + optional genre dropdown, synced to the URL. */
export function SortFilter({ type, genres, withGenre }: SortFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const currentSort = params.get("sort") ?? "popularity.desc";
  const currentGenre = params.get("genre") ?? "";

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Sort segmented control */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-full border border-line bg-card/50 p-1.5">
        {SORT_OPTIONS[type].map((opt: SortOption) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => update("sort", opt.value)}
            className={cn(
              "relative shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              currentSort === opt.value ? "text-white" : "text-muted hover:text-white"
            )}
          >
            {currentSort === opt.value && (
              <motion.span
                layoutId="sort-active"
                className="absolute inset-0 -z-10 rounded-full bg-accent"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            {opt.label}
          </button>
        ))}
      </div>

      {/* Genre dropdown */}
      {withGenre && genres && (
        <div className="relative">
          <select
            value={currentGenre}
            onChange={(e) => update("genre", e.target.value)}
            aria-label="Filter by genre"
            className="w-full appearance-none rounded-full border border-line bg-card/50 py-2 pl-4 pr-10 text-sm font-medium text-foreground focus:border-accent focus:outline-none sm:w-auto"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      )}
    </div>
  );
}
