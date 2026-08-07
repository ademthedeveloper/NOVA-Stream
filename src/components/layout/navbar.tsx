"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Settings,
  Bell,
  User,
  Command,
  LogOut,
  Menu,
  Home,
  Film,
  Tv,
  Bookmark,
} from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { SearchOverlay } from "@/components/search/search-overlay";
import { NotificationsPanel } from "@/components/layout/notifications-panel";
import { SettingsPanel } from "@/components/layout/settings-panel";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { useApp } from "@/components/providers/app-provider";
import { useAuth } from "@/components/providers/auth-provider";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { commandOpen, setCommandOpen } = useApp();
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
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
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-12 w-12 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 active:scale-90 md:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <Logo />
          </div>

          {/* Right actions: Nav Pill + Search + Settings */}
          <div className="relative flex items-center gap-2">
            {/* Desktop Nav Pill Menu (top-right) */}
            <ul className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-black/40 p-1 backdrop-blur-md md:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-300",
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

            <div className="relative hidden sm:block">
              <IconButton label="Notifications" onClick={() => setNotifOpen((v) => !v)} badge>
                <Bell className="h-[22px] w-[22px]" />
              </IconButton>
              <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
            </div>

            <IconButton label="Settings" onClick={() => setSettingsOpen(true)}>
              <Settings className="h-[22px] w-[22px]" />
            </IconButton>

            {/* Account (desktop only — mobile uses the side menu) */}
            {user ? (
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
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
                  {accountOpen && (
                    <>
                      <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setAccountOpen(false)} className="fixed inset-0 z-40 cursor-default" />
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
                          onClick={() => { setAccountOpen(false); setSettingsOpen(true); }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Settings className="h-4 w-4" /> Settings
                        </button>
                        <button
                          type="button"
                          onClick={() => { setAccountOpen(false); signOut(); }}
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
                className="ml-1 hidden h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-black transition-transform hover:scale-105 sm:flex"
              >
                <User className="h-[18px] w-[18px]" />
                <span className="hidden lg:inline">Sign In</span>
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* ---------------- Mobile slide-over side menu ---------------- */}
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* ---------------- Mobile bottom navigation (floating glass pill) ---------------- */}
      <nav
        className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center gap-5 rounded-full border border-white/10 bg-black/60 px-6 py-3 backdrop-blur-xl">
          {[
            { href: "/", icon: Home },
            { href: "/movies", icon: Film },
            { href: "/tv", icon: Tv },
            { href: "/watchlist", icon: Bookmark },
          ].map(({ href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex h-6 w-6 items-center justify-center transition-colors",
                isActive(href) ? "text-accent" : "text-white/60"
              )}
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={isActive(href) ? 2.5 : 2} />
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="text-white/60 transition-colors hover:text-white"
            aria-label="Search"
          >
            <Search className="h-[22px] w-[22px]" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="text-white/60 transition-colors hover:text-white"
            aria-label="Settings"
          >
            <Settings className="h-[22px] w-[22px]" />
          </button>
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
