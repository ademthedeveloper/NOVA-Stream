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
  User,
  LogIn,
  History,
  Clapperboard,
  Command,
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
  const [scrolled, setScrolled] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsDropdown, setSettingsDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const { commandOpen, setCommandOpen } = useApp();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  useEffect(() => {
    setSearchOpen(commandOpen);
  }, [commandOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setCommandOpen(false);
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <nav
          className={cn(
            "mx-auto flex w-full max-w-[1500px] items-center justify-between px-4 py-3 transition-all duration-500 md:px-8",
            scrolled ? "border-b border-white/[0.06] bg-black/70 backdrop-blur-2xl" : "bg-transparent"
          )}
        >
          {/* Left: Logo */}
          <div className="flex items-center gap-2">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 md:hidden"
              aria-label="Open menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Logo />
          </div>

          {/* Right: Nav items + Search + Settings dropdown */}
          <div className="flex items-center gap-1">
            {/* Nav pills (desktop) */}
            <ul className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-black/40 p-1 backdrop-blur-md md:flex">
              {NAV_ITEMS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-300",
                      isActive(link.href) ? "text-black" : "text-white/80 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {isActive(link.href) && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-white"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Search button */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Search className="h-[22px] w-[22px]" />
            </button>

            {/* Settings dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSettingsDropdown((v) => !v)}
                aria-label="Settings menu"
                className="flex h-10 items-center gap-1 rounded-full px-2.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <SettingsIcon className="h-[22px] w-[22px]" />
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
                      className="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/95 p-1.5 shadow-2xl backdrop-blur-2xl"
                    >
                      {/* Profile/Login */}
                      {user ? (
                        <Link
                          href="/watchlist"
                          onClick={() => setSettingsDropdown(false)}
                          className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-white/[0.06]"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                            {(user.email ?? "?").charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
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
                          className="flex items-center gap-3 rounded-xl p-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.06]"
                        >
                          <LogIn className="h-4 w-4 text-accent" /> Login
                        </Link>
                      )}

                      <hr className="my-1 border-white/[0.06]" />

                      <Link
                        href="#settings"
                        onClick={(e) => { e.preventDefault(); setSettingsDropdown(false); setSettingsOpen(true); }}
                        className="flex items-center gap-3 rounded-xl p-2.5 text-sm text-white/80 transition-colors hover:bg-white/[0.06]"
                      >
                        <SettingsIcon className="h-4 w-4" /> Settings
                      </Link>
                      <Link
                        href="/watchlist"
                        onClick={() => setSettingsDropdown(false)}
                        className="flex items-center gap-3 rounded-xl p-2.5 text-sm text-white/80 transition-colors hover:bg-white/[0.06]"
                      >
                        <History className="h-4 w-4" /> Watch History
                      </Link>
                      <Link
                        href="/shorts"
                        onClick={() => setSettingsDropdown(false)}
                        className="flex items-center gap-3 rounded-xl p-2.5 text-sm text-white/80 transition-colors hover:bg-white/[0.06]"
                      >
                        <Clapperboard className="h-4 w-4" /> Shorts
                      </Link>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </nav>
      </header>

      <MobileMenu open={mobileMenu} onClose={() => setMobileMenu(false)} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
