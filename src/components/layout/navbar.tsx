"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  Film,
  Tv,
  Bookmark,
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
import { useApp } from "@/components/providers/app-provider";
import { useAuth } from "@/components/providers/auth-provider";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "Shows", href: "/tv" },
  { label: "My List", href: "/watchlist" },
];

// Bottom bar items for mobile.
const BOTTOM_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies", label: "Movies", icon: Film },
  { href: "/tv", label: "Shows", icon: Tv },
  { href: "/watchlist", label: "List", icon: Bookmark },
];

export function Navbar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsDropdown, setSettingsDropdown] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);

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
      {/* ============ DESKTOP: Floating glass pills (logo left, nav + actions right) ============ */}
      {/* ============ MOBILE: Logo-only glass pill on the left ============ */}
      <div className="fixed inset-x-0 top-0 z-50 px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between">
          {/* LEFT: Logo (floating glass) — mobile shows only this */}
          <div className="rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-2 backdrop-blur-xl">
            <Logo />
          </div>

          {/* RIGHT: Desktop only — two separate glass pills */}
          <div className="hidden items-center gap-3 md:flex">
            {/* Pill 1: Navigation */}
            <div className="flex items-center gap-0.5 rounded-2xl border border-white/[0.08] bg-black/30 p-1.5 backdrop-blur-xl">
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

            {/* Pill 2: Search + Settings */}
            <div className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-black/30 p-1.5 backdrop-blur-xl">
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
                      <button type="button" tabIndex={-1} aria-label="Close" onClick={() => setSettingsDropdown(false)} className="fixed inset-0 z-40 cursor-default" />
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-[52px] z-50 w-56 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-1.5 shadow-2xl backdrop-blur-2xl"
                      >
                        {user ? (
                          <Link href="/watchlist" onClick={() => setSettingsDropdown(false)} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-white/[0.06]">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                              {(user.email ?? "?").charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-white">{user.email}</p>
                              <button type="button" onClick={(e) => { e.preventDefault(); signOut(); }} className="text-[11px] text-white/40 hover:text-white">Sign out</button>
                            </div>
                          </Link>
                        ) : (
                          <Link href="/login" onClick={() => setSettingsDropdown(false)} className="flex items-center gap-3 rounded-xl p-3 text-[15px] font-semibold text-white hover:bg-white/[0.06]">
                            <LogIn className="h-5 w-5 text-accent" /> Login
                          </Link>
                        )}
                        <hr className="my-1 border-white/[0.06]" />
                        <button type="button" onClick={() => { setSettingsDropdown(false); setSettingsOpen(true); }} className="flex w-full items-center gap-3 rounded-xl p-3 text-[15px] text-white/80 hover:bg-white/[0.06]">
                          <SettingsIcon className="h-5 w-5" /> Settings
                        </button>
                        <Link href="/watchlist" onClick={() => setSettingsDropdown(false)} className="flex items-center gap-3 rounded-xl p-3 text-[15px] text-white/80 hover:bg-white/[0.06]">
                          <History className="h-5 w-5" /> Watch History
                        </Link>
                        <Link href="/shorts" onClick={() => setSettingsDropdown(false)} className="flex items-center gap-3 rounded-xl p-3 text-[15px] text-white/80 hover:bg-white/[0.06]">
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

      {/* ============ MOBILE: Floating glass bottom bar ============ */}
      <nav
        className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 md:hidden"
        aria-label="Mobile navigation"
        style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0px)" }}
      >
        <div className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-black/50 p-2 shadow-[0_16px_50px_-12px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
          {BOTTOM_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-xl transition-all active:scale-90",
                  active ? "text-accent" : "text-white/55"
                )}
              >
                <Icon className="h-[26px] w-[26px]" strokeWidth={active ? 2.5 : 2} />
              </Link>
            );
          })}

          {/* Divider */}
          <span className="mx-0.5 h-7 w-px bg-white/10" />

          {/* Search */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search"
            className="flex h-12 w-12 items-center justify-center rounded-xl text-white/55 transition-all active:scale-90 hover:text-white"
          >
            <Search className="h-[26px] w-[26px]" />
          </button>

          {/* Settings — opens mobile menu with 4 options */}
          <button
            type="button"
            onClick={() => setMobileSettingsOpen(true)}
            aria-label="Settings"
            className="flex h-12 w-12 items-center justify-center rounded-xl text-white/55 transition-all active:scale-90 hover:text-white"
          >
            <SettingsIcon className="h-[26px] w-[26px]" />
          </button>
        </div>
      </nav>

      {/* ============ MOBILE: Settings sheet (4 options) ============ */}
      <AnimatePresence>
        {mobileSettingsOpen && (
          <>
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label="Close settings"
              onClick={() => setMobileSettingsOpen(false)}
              className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-md md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-[81] rounded-t-3xl border-t border-white/[0.08] bg-[#0a0a0a]/95 p-5 shadow-2xl backdrop-blur-2xl md:hidden"
              style={{ paddingBottom: "max(env(safe-area-inset-bottom), 24px)" }}
            >
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20" />
              <h3 className="mb-4 px-1 text-xs font-bold uppercase tracking-[0.15em] text-white/30">Menu</h3>
              <div className="space-y-1.5">
                {user ? (
                  <Link
                    href="/watchlist"
                    onClick={() => setMobileSettingsOpen(false)}
                    className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
                      {(user.email ?? "?").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-bold text-white">{user.email}</p>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); signOut(); setMobileSettingsOpen(false); }}
                        className="text-xs text-white/40 hover:text-white"
                      >
                        Sign out
                      </button>
                    </div>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileSettingsOpen(false)}
                    className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 active:scale-[0.98]"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                      <LogIn className="h-6 w-6" />
                    </span>
                    <span className="text-base font-bold text-white">Login</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => { setMobileSettingsOpen(false); setSettingsOpen(true); }}
                  className="flex w-full items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 active:scale-[0.98]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-white/80">
                    <SettingsIcon className="h-6 w-6" />
                  </span>
                  <span className="text-base font-bold text-white">Settings</span>
                </button>
                <Link
                  href="/watchlist"
                  onClick={() => setMobileSettingsOpen(false)}
                  className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 active:scale-[0.98]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-white/80">
                    <History className="h-6 w-6" />
                  </span>
                  <span className="text-base font-bold text-white">Watch History</span>
                </Link>
                <Link
                  href="/shorts"
                  onClick={() => setMobileSettingsOpen(false)}
                  className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 active:scale-[0.98]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-white/80">
                    <Clapperboard className="h-6 w-6" />
                  </span>
                  <span className="text-base font-bold text-white">Shorts</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SearchOverlay open={commandOpen} onClose={() => setCommandOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
