"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

/**
 * Image with a shimmer placeholder and blur-up reveal.
 * Used for every poster, backdrop, and still across the app.
 */
export function SmartImage({
  src,
  alt,
  sizes = "300px",
  priority = false,
  className,
  imgClassName,
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div className={cn("shimmer rounded-lg bg-card", className)} aria-hidden />
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-card", className)}>
      {!loaded && <div className="absolute inset-0 shimmer" aria-hidden />}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onLoad={() => setLoaded(true)}
        className={cn(
          "object-cover transition-all duration-[800ms] ease-out",
          loaded ? "scale-100 blur-0 opacity-100" : "scale-105 blur-xl opacity-0",
          imgClassName
        )}
      />
    </div>
  );
}
