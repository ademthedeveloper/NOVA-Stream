"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Bookmark, Menu, X, User, Command } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { SearchOverlay } from "@/components/search/search-overlay";
import { useApp } from "@/components/providers/app-provider";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { commandOpen, setCommandOpen, watchlist } = useApp();

  // Darken the bar after scrolling away from the top.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Global command palette / search shortcut.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCommandOpen]);

  // Keep the search overlay synced with the command palette state.
  useEffect(() => {
    setSearchOpen(commandOpen);
  }, [commandOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setCommandOpen(false);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "glass-strong border-b border-line py-2.5"
            : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent py-4"
        )}
      >
        <nav className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-8">
            <Logo />

            {/* Desktop links */}
            <ul className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                      isActive(link.href)
                        ? "text-white"
                        : "text-muted hover:text-white"
                    )}
                  >
                    {link.label}
                    {isActive(link.href) && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-card"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Command palette / search */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open search"
              className="group flex items-center gap-2 rounded-full border border-line bg-card/50 py-2 pl-3 pr-2 text-sm text-muted backdrop-blur transition-colors hover:border-white/20 hover:text-white"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-xs sm:inline">Search</span>
              <kbd className="hidden items-center gap-0.5 rounded border border-line bg-background/60 px-1.5 py-0.5 text-[10px] font-medium text-subtle md:flex">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            {/* Watchlist */}
            <Link
              href="/watchlist"
              aria-label="Your watchlist"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-card hover:text-white"
            >
              <Bookmark className="h-5 w-5" />
              {watchlist.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {watchlist.length}
                </span>
              )}
            </Link>

            {/* Profile */}
            <button
              type="button"
              aria-label="Profile"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:text-white sm:flex"
            >
              <User className="h-5 w-5" />
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-card lg:hidden"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden lg:hidden"
            >
              <ul className="mx-4 mt-3 space-y-1 rounded-2xl border border-line bg-card/80 p-2 backdrop-blur">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "block rounded-xl px-4 py-3 text-base font-medium transition-colors",
                        isActive(link.href)
                          ? "bg-background text-white"
                          : "text-muted hover:bg-background hover:text-white"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}
