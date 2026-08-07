"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { StreamingService } from "@/lib/streaming";
import { cn } from "@/lib/utils";
import { imageUrl } from "@/lib/tmdb";

interface StreamingBarProps {
  services: StreamingService[];
  /** Approximate title counts per provider (optional). */
  counts?: Record<number, number>;
}

/** Horizontally scrollable streaming-service selector. Writes `provider` to the URL. */
export function StreamingBar({ services, counts }: StreamingBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const active = params.get("provider") ?? "all";

  const select = (slug: string) => {
    const next = new URLSearchParams(params.toString());
    if (slug === "all") next.delete("provider");
    else next.set("provider", slug);
    next.delete("page");
    const qs = next.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  const bySlug = (slug: string) => services.find((s) => s.slug === slug);

  return (
    <div className="no-scrollbar -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      {/* All */}
      <button
        type="button"
        onClick={() => select("all")}
        className={cn(
          "flex h-[68px] shrink-0 items-center gap-2 rounded-2xl border px-4 text-sm font-bold backdrop-blur-xl transition-all duration-300",
          active === "all"
            ? "border-white/30 bg-white/10 text-white shadow-[0_10px_30px_-10px_rgba(255,255,255,0.3)]"
            : "border-white/[0.08] bg-white/[0.04] text-white/60 hover:border-white/20 hover:text-white"
        )}
      >
        All Titles
      </button>

      {services.map((s) => {
        const isActive = active === s.slug;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => select(s.slug)}
            className="group relative flex h-[80px] w-[80px] shrink-0 items-center justify-center transition-all duration-300"
          >
            {/* Subtle glow on hover/active — no frame, no card */}
            <span
              className={cn(
                "pointer-events-none absolute inset-0 rounded-full blur-2xl transition-opacity duration-500",
                isActive ? "opacity-40" : "opacity-0 group-hover:opacity-25"
              )}
              style={{ backgroundColor: s.color }}
            />
            {s.logoPath ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl(s.logoPath, "w154")}
                alt={s.name}
                className="relative h-[56px] w-[56px] rounded-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            ) : (
              <span
                className="relative flex h-[56px] w-[56px] items-center justify-center rounded-full text-lg font-black text-black transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: s.color === "#FFFFFF" ? "#e5e5e5" : s.color }}
              >
                {s.emoji || s.name.charAt(0)}
              </span>
            )}
            {/* Active indicator — a ring glow, not a frame */}
            {isActive && (
              <span className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/40" />
            )}
          </button>
        );
      })}
    </div>
  );
}


