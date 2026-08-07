"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toaster";

/** Hides the global Navbar + Footer on bare routes (login, etc.). */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = Boolean(pathname && (pathname.startsWith("/login") || pathname.startsWith("/auth")));

  if (bare) {
    return (
      <>
        <main className="min-h-screen">{children}</main>
        <Toaster />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      {/* spacer so content clears the mobile slide-over affordance */}
      <div aria-hidden className="h-6 md:hidden" />
      <Toaster />
    </>
  );
}
