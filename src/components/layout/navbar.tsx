"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  Film,
  Tv,
  Compass,
  Bookmark,
  Search,
  Settings,
  Bell,
  User,
  Command,
  LogOut,
} from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { SearchOverlay } from "@/components/search/search-overlay";
import { NotificationsPanel } from "@/components/layout/notifications-panel";
import { SettingsPanel } from "@/components/layout/settings-panel";
import { useApp } from "@/components/providers/app-provider";
import { useAuth } from "@/components/providers/auth-provider";

// Icons for the mobile bottom navigation.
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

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
      {/* ---------------- Desktop + mobile-top floating bar (fixed height) ---------------- */}
      <header className="fixed inset-x-0 top-3 z-50 flex justify-center px-3">
        <nav
          className={cn(
            "flex w-[min(100%,1120px)] items-center justify-between gap-2 rounded-full border border-white/[0.08] px-3 py-2.5 backdrop-blur-xl transition-all duration-500",
            scrolled
              ? "bg-[#0b0b0b]/85 shadow-[0_16px_50px_-12px_rgba(0,0,0,0.85)]"
              : "bg-[#0b0b0b]/45 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.7)]"
          )}
        >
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

          {/* Right actions — all 48x48 touch targets */}
          <div className="relative flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="group flex h-12 items-center gap-2 rounded-full bg-white/[0.06] py-0 pl-3.5 pr-2.5 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Search className="h-[22px] w-[22px]" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden items-center gap-0.5 rounded border border-white/10 bg-black/40 px-1.5 py-0.5 text-[10px] font-medium text-white/40 md:flex">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <div className="relative">
              <IconButton label="Notifications" onClick={() => setNotifOpen((v) => !v)} badge>
                <Bell className="h-[22px] w-[22px]" />
              </IconButton>
              <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
            </div>

            <IconButton label="Settings" onClick={() => setSettingsOpen(true)} className="hidden sm:flex">
              <Settings className="h-[22px] w-[22px]" />
            </IconButton>

            {/* Account */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Account"
                  className="ml-1 flex h-12 items-center gap-2 rounded-full bg-white/10 pr-3 transition-colors hover:bg-white/20"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
                    {(user.email ?? "?").charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-sm font-semibold text-white sm:inline">
                    {user.email}
                  </span>
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <>
                      <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 cursor-default" />
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="glass-strong absolute right-0 top-14 z-50 w-60 overflow-hidden rounded-2xl border border-white/[0.08] p-2 shadow-2xl"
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
                          onClick={() => { setMenuOpen(false); setSettingsOpen(true); }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Settings className="h-4 w-4" /> Settings
                        </button>
                        <button
                          type="button"
                          onClick={() => { setMenuOpen(false); signOut(); }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in"
                className="ml-1 flex h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black transition-transform hover:scale-105"
              >
                <User className="h-[18px] w-[18px]" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* ---------------- Mobile floating bottom navigation (redesigned) ---------------- */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex justify-center pb-[max(env(safe-area-inset-bottom),10px)] md:hidden"
        aria-label="Primary"
      >
        <div className="flex items-center justify-between gap-1 rounded-[26px] border border-white/[0.08] bg-[#0b0b0b]/85 px-3 shadow-[0_18px_50px_-10px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
          {BOTTOM.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className="group relative flex h-[76px] w-[60px] flex-col items-center justify-center gap-1.5"
              >
                {/* active glow */}
                {active && (
                  <motion.span
                    layoutId="bottom-pill"
                    className="absolute inset-y-2 inset-x-1.5 -z-10 rounded-2xl bg-white/10"
                    style={{ boxShadow: "0 0 28px -6px rgba(255,255,255,0.25)" }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <motion.span
                  whileTap={{ scale: 0.82 }}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                    active ? "text-accent" : "text-white/55 group-active:scale-90"
                  )}
                >
                  <Icon className="h-[26px] w-[26px]" strokeWidth={active ? 2.5 : 2} />
                </motion.span>
                <span
                  className={cn(
                    "text-[10px] font-semibold transition-colors",
                    active ? "text-white" : "text-white/45"
                  )}
                >
                  {label}
                </span>
                {active && <span className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-accent" />}
              </Link>
            );
          })}
        </div>
      </nav>

      <SearchOverlay open={commandOpen} onClose={() => setCommandOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}

function IconButton({
  children,
  label,
  onClick,
  badge,
  className,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  badge?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "relative flex h-12 w-12 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white active:scale-90",
        className
      )}
    >
      {children}
      {badge && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent ring-2 ring-[#0b0b0b]" />}
    </button>
  );
}
