import Link from "next/link";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Brand mark — a play glyph inside a rounded gradient tile. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE.name} home`}
      className={cn("group flex items-center gap-2.5", className)}
    >
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-accent shadow-[0_0_24px_-4px_rgba(229,9,20,0.7)] transition-transform duration-300 group-hover:scale-105">
        <span className="absolute inset-0 bg-gradient-to-br from-accent-hover to-accent" />
        <svg viewBox="0 0 24 24" className="relative h-4 w-4 fill-white" aria-hidden>
          <path d="M8 5.5v13l11-6.5z" />
        </svg>
      </span>
      {!compact && (
        <span className="text-xl font-black tracking-tight text-white">
          {SITE.name}
          <span className="text-accent">.</span>
        </span>
      )}
    </Link>
  );
}
