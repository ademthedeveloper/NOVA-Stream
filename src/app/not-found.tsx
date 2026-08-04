import Link from "next/link";
import { Home, Compass } from "lucide-react";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[120px]" />

      <div className="relative">
        <p className="text-[8rem] font-black leading-none tracking-tighter text-transparent [-webkit-text-stroke:2px_rgba(229,9,20,0.5)] sm:text-[12rem]">
          404
        </p>
        <div className="-mt-8 sm:-mt-12">
          <h1 className="text-2xl font-bold sm:text-3xl">Lost in the credits</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            The page you&apos;re looking for has wrapped production or never existed.
            Let&apos;s get you back to the show.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              <Home className="h-4 w-4" /> Back to Home
            </Link>
            <Link
              href="/trending"
              className="flex items-center gap-2 rounded-full border border-line bg-card/50 px-6 py-3 text-sm font-bold backdrop-blur transition-colors hover:border-white/20"
            >
              <Compass className="h-4 w-4" /> Explore Trending
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8">
        <Logo />
      </div>
    </main>
  );
}
