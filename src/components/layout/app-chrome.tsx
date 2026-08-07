"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toaster";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { useApp } from "@/components/providers/app-provider";

/** Hides the global Navbar + Footer on bare routes (login) and applies the theme accent globally. */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { playerSettings } = useApp();
  const bare = Boolean(pathname && (pathname.startsWith("/login") || pathname.startsWith("/auth")));
  // Only show the animated background on content-browsing pages.
  const showBg = Boolean(
    pathname &&
    (pathname.startsWith("/movies") ||
      pathname.startsWith("/tv") ||
      pathname.startsWith("/watchlist") ||
      pathname.startsWith("/search") ||
      pathname.startsWith("/discover") ||
      pathname.startsWith("/anime"))
  );

  // Apply the accent color as a global CSS variable so every component can use it.
  useEffect(() => {
    const hex = `#${playerSettings.accent || "10b981"}`;
    document.documentElement.style.setProperty("--nova-accent", `${hex}40`); // 25% opacity for blobs
    document.documentElement.style.setProperty("--color-accent", hex);
    document.documentElement.style.setProperty("--color-accent-hover", `${hex}cc`);
  }, [playerSettings.accent]);

  return (
    <>
      {showBg && <AnimatedBackground />}

      {bare ? (
        <main className="relative z-0 min-h-screen">{children}</main>
      ) : (
        <>
          <Navbar />
          <main className="relative z-0 min-h-screen">{children}</main>
          <Footer />
          <div aria-hidden className="h-6 md:hidden" />
        </>
      )}
      <Toaster />
    </>
  );
}
