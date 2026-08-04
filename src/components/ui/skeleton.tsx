import { cn } from "@/lib/utils";

/** Generic shimmering placeholder. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer rounded-lg", className)} />;
}

/** Poster-shaped skeleton for grids and carousels. */
export function PosterSkeleton({ className }: { className?: string }) {
  return <div className={cn("aspect-[2/3] w-full rounded-xl shimmer", className)} />;
}

/** Wide backdrop skeleton for hero / details. */
export function BackdropSkeleton({ className }: { className?: string }) {
  return <div className={cn("aspect-video w-full rounded-xl shimmer", className)} />;
}

/** A full horizontal row of poster skeletons. */
export function RowSkeleton({ count = 7 }: { count?: number }) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-48 rounded-md" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="w-[160px] shrink-0 sm:w-[180px]">
            <PosterSkeleton />
            <Skeleton className="mt-2 h-3 w-3/4 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Grid of poster skeletons for list pages. */
export function GridSkeleton({ count = 18 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <PosterSkeleton />
          <Skeleton className="mt-2 h-3 w-3/4 rounded" />
        </div>
      ))}
    </div>
  );
}
