"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";

/** Global error boundary — recovers gracefully with a retry action. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6 pt-24 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card text-3xl">
        🎬
      </div>
      <div>
        <h1 className="text-2xl font-bold">A scene went wrong</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Something broke while loading this page. You can try again or head back home.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
        >
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full border border-line bg-card/50 px-6 py-3 text-sm font-bold backdrop-blur transition-colors hover:border-white/20"
        >
          <Home className="h-4 w-4" /> Home
        </Link>
      </div>
    </main>
  );
}
