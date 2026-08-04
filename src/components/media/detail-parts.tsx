import type { ReactNode } from "react";
import { Star, Calendar, Clock, Globe, Film } from "lucide-react";

/** Section heading used across detail pages. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
      <span className="h-5 w-1 rounded-full bg-accent" />
      {children}
    </h2>
  );
}

/** Labeled fact for the sidebar (status, budget, etc.). */
export function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-card/40 p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground">{value || "—"}</p>
    </div>
  );
}

interface MetaBadgeProps {
  icon: "star" | "calendar" | "clock" | "globe" | "film";
  children: ReactNode;
}

const ICONS = { star: Star, calendar: Calendar, clock: Clock, globe: Globe, film: Film };

/** Pill badge for rating / year / runtime etc. in the hero meta row. */
export function MetaBadge({ icon, children }: MetaBadgeProps) {
  const Icon = ICONS[icon];
  const tone = icon === "star" ? "text-amber-400" : "text-muted";
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium">
      <Icon className={`h-4 w-4 ${icon === "star" ? "fill-amber-400" : ""} ${tone}`} />
      {children}
    </span>
  );
}
