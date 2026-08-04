import { Skeleton, RowSkeleton } from "@/components/ui/skeleton";

/** Global loading state shown during navigation and route transitions. */
export default function Loading() {
  return (
    <div className="pb-16">
      {/* Hero skeleton */}
      <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
      </div>
      <div className="relative z-10 -mt-10 space-y-10 px-4 pb-16 sm:px-6 lg:px-10">
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  );
}
