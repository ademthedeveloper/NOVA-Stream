"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/* ------------------------------- Types ------------------------------- */

export interface SavedItem {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  addedAt: number;
}

export interface ProgressItem extends SavedItem {
  progress: number; // 0-100
  season?: number;
  episode?: number;
}

export interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

interface AppContextValue {
  hydrated: boolean;
  watchlist: SavedItem[];
  favorites: SavedItem[];
  continueWatching: ProgressItem[];
  toasts: Toast[];
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
  isInWatchlist: (id: number) => boolean;
  isFavorite: (id: number) => boolean;
  toggleWatchlist: (item: Omit<SavedItem, "addedAt">) => void;
  toggleFavorite: (item: Omit<SavedItem, "addedAt">) => void;
  addContinueWatching: (item: Omit<ProgressItem, "addedAt" | "progress"> & { progress?: number }) => void;
  removeWatchlist: (id: number) => void;
  clearContinueWatching: () => void;
  pushToast: (message: string, type?: Toast["type"]) => void;
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const KEYS = {
  watchlist: "arena.watchlist",
  favorites: "arena.favorites",
  continue: "arena.continue",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be full or unavailable — ignore */
  }
}

/* ----------------------------- Provider ----------------------------- */

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [watchlist, setWatchlist] = useState<SavedItem[]>([]);
  const [favorites, setFavorites] = useState<SavedItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<ProgressItem[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const toastId = useRef(0);

  // Hydrate from localStorage once on mount.
  useEffect(() => {
    setWatchlist(read(KEYS.watchlist, []));
    setFavorites(read(KEYS.favorites, []));
    setContinueWatching(read(KEYS.continue, []));
    setHydrated(true);
  }, []);

  // Persist whenever collections change (after hydration).
  useEffect(() => {
    if (hydrated) write(KEYS.watchlist, watchlist);
  }, [watchlist, hydrated]);
  useEffect(() => {
    if (hydrated) write(KEYS.favorites, favorites);
  }, [favorites, hydrated]);
  useEffect(() => {
    if (hydrated) write(KEYS.continue, continueWatching);
  }, [continueWatching, hydrated]);

  const pushToast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const isInWatchlist = useCallback(
    (id: number) => watchlist.some((w) => w.id === id),
    [watchlist]
  );

  const isFavorite = useCallback(
    (id: number) => favorites.some((f) => f.id === id),
    [favorites]
  );

  const toggleWatchlist = useCallback(
    (item: Omit<SavedItem, "addedAt">) => {
      setWatchlist((prev) => {
        const exists = prev.some((w) => w.id === item.id);
        if (exists) {
          pushToast("Removed from Watchlist", "info");
          return prev.filter((w) => w.id !== item.id);
        }
        pushToast("Added to Watchlist", "success");
        return [{ ...item, addedAt: Date.now() }, ...prev];
      });
    },
    [pushToast]
  );

  const removeWatchlist = useCallback(
    (id: number) => {
      setWatchlist((prev) => prev.filter((w) => w.id !== id));
      pushToast("Removed from Watchlist", "info");
    },
    [pushToast]
  );

  const toggleFavorite = useCallback(
    (item: Omit<SavedItem, "addedAt">) => {
      setFavorites((prev) => {
        const exists = prev.some((f) => f.id === item.id);
        if (exists) return prev.filter((f) => f.id !== item.id);
        return [{ ...item, addedAt: Date.now() }, ...prev];
      });
    },
    []
  );

  const addContinueWatching = useCallback(
    (item: Omit<ProgressItem, "addedAt" | "progress"> & { progress?: number }) => {
      setContinueWatching((prev) => {
        const { progress, ...rest } = item;
        const next: ProgressItem = {
          ...rest,
          progress: progress ?? 15,
          addedAt: Date.now(),
        };
        const without = prev.filter((c) => c.id !== item.id);
        return [next, ...without].slice(0, 20);
      });
    },
    []
  );

  const clearContinueWatching = useCallback(() => {
    setContinueWatching([]);
    pushToast("Continue watching cleared", "info");
  }, [pushToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      watchlist,
      favorites,
      continueWatching,
      toasts,
      commandOpen,
      setCommandOpen,
      isInWatchlist,
      isFavorite,
      toggleWatchlist,
      toggleFavorite,
      addContinueWatching,
      removeWatchlist,
      clearContinueWatching,
      pushToast,
      dismissToast,
    }),
    [
      hydrated,
      watchlist,
      favorites,
      continueWatching,
      toasts,
      commandOpen,
      isInWatchlist,
      isFavorite,
      toggleWatchlist,
      toggleFavorite,
      addContinueWatching,
      removeWatchlist,
      clearContinueWatching,
      pushToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
