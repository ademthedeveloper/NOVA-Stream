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
import {
  DEFAULT_PLAYER_SETTINGS,
  DEFAULT_PROVIDER_ID,
  type PlayerSettings,
} from "@/lib/providers";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/auth-provider";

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
  time?: number; // current position in seconds (for resume)
  duration?: number; // total runtime in seconds
  provider?: string; // which provider was last used
}

export interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

/** Payload emitted by the Peachify player via postMessage, normalised. */
export interface ProgressPayload {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  season?: number;
  episode?: number;
  progress?: number;
  time?: number;
  duration?: number;
  provider?: string;
}

interface AppContextValue {
  hydrated: boolean;
  watchlist: SavedItem[];
  favorites: SavedItem[];
  continueWatching: ProgressItem[];
  toasts: Toast[];
  commandOpen: boolean;
  playerSettings: PlayerSettings;
  preferredProvider: string;
  setCommandOpen: (v: boolean) => void;
  isInWatchlist: (id: number) => boolean;
  isFavorite: (id: number) => boolean;
  toggleWatchlist: (item: Omit<SavedItem, "addedAt">) => void;
  toggleFavorite: (item: Omit<SavedItem, "addedAt">) => void;
  addContinueWatching: (item: Omit<ProgressItem, "addedAt" | "progress"> & { progress?: number }) => void;
  reportProgress: (payload: ProgressPayload) => void;
  getResume: (id: number, season?: number, episode?: number) => number;
  removeWatchlist: (id: number) => void;
  clearContinueWatching: () => void;
  setPlayerSettings: (patch: Partial<PlayerSettings>) => void;
  setPreferredProvider: (id: string) => void;
  pushToast: (message: string, type?: Toast["type"]) => void;
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const KEYS = {
  watchlist: "nova.watchlist",
  favorites: "nova.favorites",
  continue: "nova.continue",
  peachify: "peachifyProgress",
  settings: "nova.playerSettings",
  provider: "nova.preferredProvider",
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
  const [playerSettings, setPlayerSettingsState] = useState<PlayerSettings>(
    DEFAULT_PLAYER_SETTINGS
  );
  const [preferredProvider, setPreferredProviderState] = useState<string>(
    DEFAULT_PROVIDER_ID
  );
  const toastId = useRef(0);
  const { user } = useAuth();

  // Hydrate from localStorage once on mount.
  useEffect(() => {
    setWatchlist(read(KEYS.watchlist, []));
    setFavorites(read(KEYS.favorites, []));
    setContinueWatching(read(KEYS.continue, []));
    setPlayerSettingsState(read(KEYS.settings, DEFAULT_PLAYER_SETTINGS));
    setPreferredProviderState(read(KEYS.provider, DEFAULT_PROVIDER_ID));
    setHydrated(true);
  }, []);

  // Persist collections (after hydration).
  useEffect(() => {
    if (hydrated) write(KEYS.watchlist, watchlist);
  }, [watchlist, hydrated]);
  useEffect(() => {
    if (hydrated) write(KEYS.favorites, favorites);
  }, [favorites, hydrated]);
  useEffect(() => {
    if (hydrated) write(KEYS.continue, continueWatching);
  }, [continueWatching, hydrated]);
  // Mirror continue watching into the spec's `peachifyProgress` storage shape.
  useEffect(() => {
    if (!hydrated) return;
    const mirrored = continueWatching.map((c) => ({
      id: c.id,
      type: c.type,
      title: c.title,
      poster_path: c.poster_path,
      progress: c.progress,
      season: c.season,
      episode: c.episode,
      provider: c.provider,
      time: c.time,
    }));
    write(KEYS.peachify, mirrored);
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

  // Upsert into Continue Watching, merging with any existing entry so that
  // progress / resume position survive navigation between episodes.
  const addContinueWatching = useCallback(
    (item: Omit<ProgressItem, "addedAt" | "progress"> & { progress?: number }) => {
      setContinueWatching((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        const next: ProgressItem = {
          id: item.id,
          type: item.type,
          title: item.title,
          poster_path: item.poster_path,
          backdrop_path: item.backdrop_path,
          vote_average: item.vote_average,
          release_date: item.release_date,
          season: item.season ?? existing?.season,
          episode: item.episode ?? existing?.episode,
          progress: item.progress ?? existing?.progress ?? 15,
          time: existing?.time,
          duration: existing?.duration,
          provider: existing?.provider,
          addedAt: Date.now(),
        };
        const without = prev.filter((c) => c.id !== item.id);
        return [next, ...without].slice(0, 20);
      });
    },
    []
  );

  // Live progress reporting (driven by the Peachify postMessage listener).
  const reportProgress = useCallback((payload: ProgressPayload) => {
    setContinueWatching((prev) => {
      const existing = prev.find(
        (c) =>
          c.id === payload.id &&
          (payload.season == null ||
            (c.season === payload.season && c.episode === payload.episode))
      );
      const any = prev.find((c) => c.id === payload.id);
      const base = existing ?? any;
      const progress =
        payload.progress ??
        (base?.duration && payload.time
          ? Math.min(99, Math.round((payload.time / base.duration) * 100))
          : base?.progress ?? 15);
      const next: ProgressItem = {
        id: payload.id,
        type: payload.type,
        title: payload.title,
        poster_path: payload.poster_path,
        backdrop_path: payload.backdrop_path,
        vote_average: payload.vote_average,
        release_date: payload.release_date,
        season: payload.season ?? base?.season,
        episode: payload.episode ?? base?.episode,
        progress,
        time: payload.time ?? base?.time,
        duration: payload.duration ?? base?.duration,
        provider: payload.provider ?? base?.provider,
        addedAt: Date.now(),
      };
      const without = prev.filter((c) => c.id !== payload.id);
      return [next, ...without].slice(0, 20);
    });
  }, []);

  // Resolve a resume position (seconds) for a title / specific episode.
  const getResume = useCallback(
    (id: number, season?: number, episode?: number) => {
      const item = continueWatching.find(
        (c) =>
          c.id === id &&
          (season == null || (c.season === season && c.episode === episode))
      );
      return item?.time ?? 0;
    },
    [continueWatching]
  );

  const clearContinueWatching = useCallback(() => {
    setContinueWatching([]);
    pushToast("Continue watching cleared", "info");
  }, [pushToast]);

  const setPlayerSettings = useCallback((patch: Partial<PlayerSettings>) => {
    setPlayerSettingsState((prev) => ({ ...prev, ...patch }));
  }, []);

  const setPreferredProvider = useCallback(
    (id: string) => {
      setPreferredProviderState(id);
      pushToast(`Source set to ${id === "peachify" ? "Peachify" : id === "vidfast" ? "VidFast" : "111Movies"}`, "info");
    },
    [pushToast]
  );

  // Persist settings + provider choice.
  useEffect(() => {
    if (hydrated) write(KEYS.settings, playerSettings);
  }, [playerSettings, hydrated]);
  useEffect(() => {
    if (hydrated) write(KEYS.provider, preferredProvider);
  }, [preferredProvider, hydrated]);

  /* ----------- Supabase watchlist sync (only when signed in) ----------- */
  const remoteLoaded = useRef(false);

  // Load the user's watchlist + subscribe to live cross-device changes.
  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !user) {
      remoteLoaded.current = false;
      return;
    }
    let active = true;

    const loadRemote = async () => {
      const { data } = await sb.from("watchlists").select("item").eq("user_id", user.id);
      if (!active) return;
      const remote = ((data ?? []) as { item: SavedItem }[])
        .map((r) => r.item)
        .filter((x): x is SavedItem => Boolean(x && typeof x.id === "number"));

      setWatchlist((prev) => {
        const remoteIds = new Set(remote.map((w) => w.id));
        // First-time sync with an empty cloud list: keep local (it'll upload).
        if (remote.length === 0 && prev.length > 0 && !remoteLoaded.current) return prev;
        // Remote is the source of truth, but preserve items added locally in the
        // last 30s that haven't synced yet so nothing is lost mid-flight.
        const cutoff = Date.now() - 30000;
        const fresh = prev.filter((w) => w.addedAt > cutoff && !remoteIds.has(w.id));
        const map = new Map<number, SavedItem>();
        remote.forEach((w) => map.set(w.id, { ...w, addedAt: w.addedAt ?? Date.now() }));
        fresh.forEach((w) => map.set(w.id, w));
        const next = Array.from(map.values()).sort((a, b) => b.addedAt - a.addedAt);
        // Skip the state update when the id-set is unchanged (avoids feedback loops).
        const same =
          prev.length === next.length && next.every((w) => prev.some((p) => p.id === w.id));
        return same ? prev : next;
      });
      remoteLoaded.current = true;
    };

    loadRemote();
    const channel = sb
      .channel(`watchlist-${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "watchlists", filter: `user_id=eq.${user.id}` },
        () => loadRemote()
      )
      .subscribe();

    return () => {
      active = false;
      sb.removeChannel(channel);
    };
  }, [user]);

  // Push local watchlist changes to the cloud (debounced) when signed in.
  useEffect(() => {
    if (!remoteLoaded.current || !user) return;
    const sb = getSupabase();
    if (!sb) return;
    const t = setTimeout(async () => {
      const ids = watchlist.map((w) => w.id);
      try {
        if (ids.length) {
          await sb
            .from("watchlists")
            .delete()
            .eq("user_id", user.id)
            .not("item_id", "in", `(${ids.join(",")})`);
          await sb.from("watchlists").upsert(
            watchlist.map((w) => ({ user_id: user.id, item_id: w.id, item: w })),
            { onConflict: "user_id,item_id" }
          );
        } else {
          await sb.from("watchlists").delete().eq("user_id", user.id);
        }
      } catch {
        /* transient network error — the next change retries */
      }
    }, 700);
    return () => clearTimeout(t);
  }, [watchlist, user]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      watchlist,
      favorites,
      continueWatching,
      toasts,
      commandOpen,
      playerSettings,
      preferredProvider,
      setCommandOpen,
      isInWatchlist,
      isFavorite,
      toggleWatchlist,
      toggleFavorite,
      addContinueWatching,
      reportProgress,
      getResume,
      removeWatchlist,
      clearContinueWatching,
      setPlayerSettings,
      setPreferredProvider,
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
      playerSettings,
      preferredProvider,
      isInWatchlist,
      isFavorite,
      toggleWatchlist,
      toggleFavorite,
      addContinueWatching,
      reportProgress,
      getResume,
      removeWatchlist,
      clearContinueWatching,
      setPlayerSettings,
      setPreferredProvider,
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
