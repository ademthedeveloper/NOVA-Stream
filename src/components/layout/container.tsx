import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Standard content container with the fixed-navbar offset baked in. */
export function Container({
  children,
  className,
  withOffset = true,
}: {
  children: ReactNode;
  className?: string;
  withOffset?: boolean;
}) {
  return (
    <div
      className={cn(
        "mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10",
        withOffset && "pt-28 pb-16",
        className
      )}
    >
      {children}
    </div>
  );
}
