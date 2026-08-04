"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

interface PlayerProps {
  src: string;
  title: string;
}

/** VidFast iframe player with a loading state and fullscreen support. */
export function Player({ src, title }: PlayerProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-black shadow-2xl">
      {!loaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="text-sm text-muted">Preparing your stream…</p>
        </div>
      )}
      <iframe
        key={src}
        src={src}
        title={title}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="origin"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
