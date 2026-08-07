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
        const count = counts?.[s.id];
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => select(s.slug)}
            className={cn(
              "group relative flex h-[96px] w-[110px] shrink-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border px-3 backdrop-blur-xl transition-all duration-300",
              isActive
                ? "border-white/30 bg-white/10 shadow-[0_10px_30px_-10px_rgba(255,255,255,0.3)]"
                : "border-white/[0.08] bg-white/[0.04] hover:-translate-y-1 hover:border-white/20"
            )}
            style={isActive ? { boxShadow: `0 10px 30px -10px ${s.color}66` } : undefined}
          >
            {/* brand glow */}
            <span
              className="pointer-events-none absolute -bottom-8 left-1/2 h-16 w-20 -translate-x-1/2 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-50"
              style={{ backgroundColor: s.color }}
            />
            <span className="relative flex h-12 w-12 items-center justify-center">
              {s.logoPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl(s.logoPath, "w154")}
                  alt={s.name}
                  className="h-12 w-12 rounded-xl object-cover ring-1 ring-white/10"
                />
              ) : (
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-black text-black"
                  style={{ backgroundColor: s.color === "#FFFFFF" ? "#e5e5e5" : s.color }}
                >
                  {s.emoji || s.name.charAt(0)}
                </span>
              )}
            </span>
            <span className={cn("relative max-w-[100px] truncate text-xs font-semibold", isActive ? "text-white" : "text-white/60")}>
              {s.name}
            </span>
            {count != null && (
              <span className="relative text-[9px] text-white/35">{count.toLocaleString()}</span>
            )}
            {isActive && (
              <motion.span
                layoutId="provider-active"
                className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-white text-black"
              >
                <Check className="h-2.5 w-2.5" />
              </motion.span>
            )}
          </button>
        );
      })}
    </div>
  );
}


