"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  Home,
  Film,
  Tv,
  Sparkles,
  Compass,
  Bookmark,
  Search,
  Settings,
  Bell,
  User,
  Command,
} from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { SearchOverlay } from "@/components/search/search-overlay";
import { AuthModal } from "@/components/auth/auth-modal";
import { useApp } from "@/components/providers/app-provider";
import { useAuth } from "@/components/providers/auth-provider";

// Icons for the mobile bottom navigation (5 slots).
const BOTTOM = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies", label: "Movies", icon: Film },
  { href: "/tv", label: "TV", icon: Tv },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/watchlist", label: "List", icon: Bookmark },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { commandOpen, setCommandOpen } = useApp();
  const { user, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  // Shrink the bar slightly as the user scrolls.
  const navScale = useTransform(scrollY, [0, 120], [1, 0.97]);
  const navWidth = useTransform(scrollY, [0, 120], ["min(100%, 1120px)", "min(100%, 940px)"]);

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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* ---------------- Desktop + mobile-top floating bar ---------------- */}
      <motion.header
        style={{ scale: navScale }}
        className="fixed inset-x-0 top-3 z-50 flex justify-center px-3"
      >
        <motion.nav
          style={{ width: navWidth }}
          className={cn(
            "flex items-center justify-between gap-2 rounded-full border border-white/[0.08] px-3 py-2 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-colors duration-500",
            scrolled ? "bg-[#0b0b0b]/80" : "bg-white/[0.04]"
          )}
          // Frosted-glass blur applied here.
        >
          {/* subtle inner gradient sheen */}
          <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/5" />

          <div className="relative flex items-center gap-1 pl-1">
            <Logo compact />
            {/* Center links (desktop) */}
            <ul className="ml-4 hidden items-center gap-0.5 md:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                      isActive(link.href) ? "text-black" : "text-white/70 hover:text-white"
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
          </div>

          {/* Right actions */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="group flex items-center gap-2 rounded-full bg-white/[0.06] py-2 pl-3 pr-2 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Search className="h-4 w-4" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden items-center gap-0.5 rounded border border-white/10 bg-black/40 px-1.5 py-0.5 text-[10px] font-medium text-white/40 md:flex">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>
            <IconButton label="Notifications" badge>
              <Bell className="h-[18px] w-[18px]" />
            </IconButton>
            <Link
              href="/watchlist"
              className="hidden sm:block"
              aria-label="My list"
            >
              <IconButton label="My list">
                <Bookmark className="h-[18px] w-[18px]" />
              </IconButton>
            </Link>
            <button type="button" aria-label="Settings" className="hidden sm:block">
              <IconButton label="Settings">
                <Settings className="h-[18px] w-[18px]" />
              </IconButton>
            </button>
            {/* Account: avatar + menu when signed in, otherwise Sign In */}
            {user ? (
              <div className="relative ml-1">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Account"
                  className="flex items-center gap-2 rounded-full bg-white/10 p-1 pr-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                    {(user.email ?? "?").charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[120px] truncate sm:inline">{user.email}</span>
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <>
                      <button
                        type="button"
                        aria-label="Close menu"
                        tabIndex={-1}
                        onClick={() => setMenuOpen(false)}
                        className="fixed inset-0 z-40 cursor-default"
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="glass-strong absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-white/[0.08] p-2 shadow-2xl"
                      >
                        <div className="px-3 py-2">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Watchlist synced
                          </p>
                          <p className="mt-0.5 truncate text-xs text-white/50">{user.email}</p>
                        </div>
                        <hr className="my-1 border-white/[0.06]" />
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            signOut();
                          }}
                          className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          Sign out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                aria-label="Sign in"
                className="ml-1 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition-transform hover:scale-105"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </motion.nav>
      </motion.header>

      {/* ---------------- Mobile floating bottom navigation ---------------- */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex justify-center pb-[max(env(safe-area-inset-bottom),12px)] md:hidden"
        aria-label="Primary"
      >
        <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0b0b0b]/85 px-2 py-2 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          {BOTTOM.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex h-11 w-12 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-medium transition-colors",
                  active ? "text-black" : "text-white/60"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="h-[18px] w-[18px]" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SearchOverlay open={commandOpen} onClose={() => setCommandOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

function IconButton({
  children,
  label,
  badge,
}: {
  children: React.ReactNode;
  label: string;
  badge?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
    >
      {children}
      {badge && (
        <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
      )}
    </button>
  );
}
