"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Search,
  Home,
  Tv,
  Film,
  MonitorPlay,
  Star,
  Library,
  Compass,
  Clapperboard,
  CalendarDays,
  LayoutGrid,
  Map,
  ChevronRight,
  User,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

// Provider pills shown in the menu (brand-colored).
const PROVIDERS = [
  { name: "Netflix", slug: "netflix", color: "#E50914" },
  { name: "Prime Video", slug: "prime", color: "#00A8E1" },
  { name: "Disney+", slug: "disney", color: "#113CCF" },
  { name: "Apple TV+", slug: "apple", color: "#9AA0A6" },
  { name: "Max", slug: "max", color: "#002BE7" },
  { name: "Hulu", slug: "hulu", color: "#1CE783" },
  { name: "Paramount+", slug: "paramount", color: "#0064FF" },
  { name: "Peacock", slug: "peacock", color: "#FFC107" },
  { name: "Crunchyroll", slug: "crunchyroll", color: "#F47521" },
  { name: "BBC iPlayer", slug: "bbc", color: "#FFFFFF" },
];

const MAIN = [
  { label: "Search", href: "#search", icon: Search, action: "search" as const },
  { label: "Home", href: "/", icon: Home },
  { label: "Live TV", href: "/live", icon: Tv },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "TV Shows", href: "/tv", icon: MonitorPlay },
  { label: "Anime", href: "/anime", icon: Star },
  { label: "Library", href: "/watchlist", icon: Library },
];

const MORE = [
  { label: "Discover", href: "/discover", icon: Compass },
  { label: "Shorts", href: "/discover", icon: Clapperboard },
  { label: "Calendar", href: "/discover", icon: CalendarDays },
  { label: "Genres", href: "/genres", icon: LayoutGrid },
  { label: "Roadmap", href: "/about", icon: Map },
];

/** Premium mobile slide-over side menu. */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  // Close on route change.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Lock body scroll while open.
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.04, delayChildren: 0.12 } },
  };
  const item = {
    hidden: { opacity: 0, x: -24 },
    show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-md md:hidden"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className="glass-strong fixed inset-y-0 left-0 z-[81] flex w-[86vw] max-w-[380px] flex-col overflow-y-auto border-r border-white/[0.08] bg-[#0a0a0a]/95 shadow-2xl md:hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3 pt-[max(env(safe-area-inset-top),18px)]">
              <span className="text-lg font-black tracking-tight text-white">
                {SITE.name}<span className="text-accent">.</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:bg-white/10 hover:text-white active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <motion.div variants={container} initial="hidden" animate="show" className="flex flex-1 flex-col gap-7 px-5 pb-[max(env(safe-area-inset-bottom),24px)] pt-4">
              {/* Profile section */}
              <motion.div variants={item}>
                {user ? (
                  <Link href="/watchlist" className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-white">
                      {(user.email ?? "?").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{user.email}</p>
                      <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Watchlist synced
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-white/50">
                      <User className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">Welcome to {SITE.name}</p>
                      <p className="text-[11px] text-white/40">Sign in to sync your library</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Main navigation */}
              <motion.nav variants={item} className="space-y-0.5">
                <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white/30">Menu</p>
                {MAIN.map((m) =>
                  m.action === "search" ? (
                    <SearchTrigger key={m.label} onClose={onClose}>
                      <MenuRow icon={m.icon} label={m.label} />
                    </SearchTrigger>
                  ) : (
                    <Link key={m.label} href={m.href}>
                      <MenuRow icon={m.icon} label={m.label} active={isActive(m.href)} />
                    </Link>
                  )
                )}
              </motion.nav>

              {/* More */}
              <motion.nav variants={item} className="space-y-0.5">
                <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white/30">More</p>
                {MORE.map((m) => (
                  <Link key={m.label} href={m.href}>
                    <MenuRow icon={m.icon} label={m.label} active={isActive(m.href)} />
                  </Link>
                ))}
              </motion.nav>

              {/* Channels & Apps */}
              <motion.div variants={item}>
                <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white/30">Channels &amp; Apps</p>
                <div className="flex flex-wrap gap-2">
                  {PROVIDERS.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/movies?provider=${p.slug}`}
                      className="group flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] py-1.5 pl-2 pr-3 text-xs font-semibold text-white/70 transition-all active:scale-95"
                    >
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-md text-[9px] font-black text-black"
                        style={{ backgroundColor: p.color === "#FFFFFF" ? "#e5e5e5" : p.color }}
                      >
                        {p.name.charAt(0)}
                      </span>
                      {p.name}
                    </Link>
                  ))}
                </div>
              </motion.div>

              {/* Sign In */}
              <motion.div variants={item} className="mt-auto pt-4">
                {user ? (
                  <Link
                    href="/login"
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.04] text-sm font-bold text-white transition-colors hover:bg-white/[0.08]"
                  >
                    <User className="h-4 w-4" /> Manage Account
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-black transition-transform active:scale-95"
                  >
                    Sign In <ChevronRight className="h-4 w-4" />
                  </Link>
                )}
              </motion.div>
            </motion.div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function MenuRow({
  icon: Icon,
  label,
  active,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  active?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative flex items-center gap-3.5 rounded-xl px-3 py-3 text-[15px] font-semibold transition-colors",
        active ? "text-white" : "text-white/60 hover:text-white"
      )}
    >
      {active && (
        <motion.span
          layoutId="mobile-menu-active"
          className="absolute inset-0 -z-10 rounded-xl bg-white/[0.08]"
          style={{ boxShadow: "0 0 26px -6px rgba(229,9,20,0.5)" }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}
      <Icon className={cn("h-[22px] w-[22px]", active && "text-accent")} strokeWidth={active ? 2.4 : 2} />
      {label}
    </span>
  );
}

// The "Search" row opens the global command palette instead of navigating.
function SearchTrigger({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  // Imported lazily to avoid pulling the hook into module scope mismatch.
  const { setCommandOpen } = useAppSafe();
  return (
    <button
      type="button"
      onClick={() => {
        onClose();
        setCommandOpen(true);
      }}
      className="block w-full text-left"
    >
      {children}
    </button>
  );
}

// Local import to keep SearchTrigger self-contained.
import { useApp } from "@/components/providers/app-provider";
function useAppSafe() {
  return useApp();
}
