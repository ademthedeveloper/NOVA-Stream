"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Settings as SettingsIcon,
  ChevronDown,
  LogIn,
  History,
  Clapperboard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { SearchOverlay } from "@/components/search/search-overlay";
import { SettingsPanel } from "@/components/layout/settings-panel";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { useApp } from "@/components/providers/app-provider";
import { useAuth } from "@/components/providers/auth-provider";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "Shows", href: "/tv" },
  { label: "My List", href: "/watchlist" },
];

export function Navbar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsDropdown, setSettingsDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const { commandOpen, setCommandOpen } = useApp();
  const { user, signOut } = useAuth();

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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* ---- Floating top bar — always glass, never a solid header ---- */}
      <div className="fixed inset-x-0 top-0 z-50 px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
          {/* ---- LEFT: Logo (floating glass) ---- */}
          <div className="flex items-center gap-2">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-black/30 text-white backdrop-blur-xl transition-colors hover:bg-white/10 md:hidden"
              aria-label="Open menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-2 backdrop-blur-xl">
              <Logo />
            </div>
          </div>

          {/* ---- RIGHT: Two SEPARATE glass pills with a gap ---- */}
          <div className="flex items-center gap-3">
            {/* Pill 1: Navigation links */}
            <div className="hidden items-center gap-0.5 rounded-2xl border border-white/[0.08] bg-black/30 p-1.5 backdrop-blur-xl md:flex">
              {NAV_ITEMS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-xl px-5 py-2.5 text-[15px] font-semibold transition-colors duration-300",
                    isActive(link.href) ? "text-black" : "text-white/80 hover:text-white"
                  )}
                >
                  {isActive(link.href) && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-xl bg-white"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Pill 2: Search + Settings (separate glass container) */}
            <div className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-black/30 p-1.5 backdrop-blur-xl">
              {/* Search */}
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Search"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Search className="h-[24px] w-[24px]" />
              </button>

              {/* Settings dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSettingsDropdown((v) => !v)}
                  aria-label="Settings menu"
                  className="flex h-11 items-center gap-1 rounded-xl px-2.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <SettingsIcon className="h-[24px] w-[24px]" />
                  <ChevronDown className={cn("h-4 w-4 transition-transform", settingsDropdown && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {settingsDropdown && (
                    <>
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Close"
                        onClick={() => setSettingsDropdown(false)}
                        className="fixed inset-0 z-40 cursor-default"
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-0 top-[52px] z-50 w-56 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-1.5 shadow-2xl backdrop-blur-2xl"
                      >
                        {/* Login / Profile */}
                        {user ? (
                          <Link
                            href="/watchlist"
                            onClick={() => setSettingsDropdown(false)}
                            className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-white/[0.06]"
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                              {(user.email ?? "?").charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-white">{user.email}</p>
                              <button
                                type="button"
                                onClick={(e) => { e.preventDefault(); signOut(); }}
                                className="text-[11px] text-white/40 hover:text-white"
                              >
                                Sign out
                              </button>
                            </div>
                          </Link>
                        ) : (
                          <Link
                            href="/login"
                            onClick={() => setSettingsDropdown(false)}
                            className="flex items-center gap-3 rounded-xl p-3 text-[15px] font-semibold text-white transition-colors hover:bg-white/[0.06]"
                          >
                            <LogIn className="h-5 w-5 text-accent" /> Login
                          </Link>
                        )}

                        <hr className="my-1 border-white/[0.06]" />

                        <button
                          type="button"
                          onClick={() => { setSettingsDropdown(false); setSettingsOpen(true); }}
                          className="flex w-full items-center gap-3 rounded-xl p-3 text-[15px] text-white/80 transition-colors hover:bg-white/[0.06]"
                        >
                          <SettingsIcon className="h-5 w-5" /> Settings
                        </button>
                        <Link
                          href="/watchlist"
                          onClick={() => setSettingsDropdown(false)}
                          className="flex items-center gap-3 rounded-xl p-3 text-[15px] text-white/80 transition-colors hover:bg-white/[0.06]"
                        >
                          <History className="h-5 w-5" /> Watch History
                        </Link>
                        <Link
                          href="/shorts"
                          onClick={() => setSettingsDropdown(false)}
                          className="flex items-center gap-3 rounded-xl p-3 text-[15px] text-white/80 transition-colors hover:bg-white/[0.06]"
                        >
                          <Clapperboard className="h-5 w-5" /> Shorts
                        </Link>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MobileMenu open={mobileMenu} onClose={() => setMobileMenu(false)} />
      <SearchOverlay open={commandOpen} onClose={() => setCommandOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
