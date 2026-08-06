"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Bell,
  CheckCheck,
  Trash2,
  Film,
  Tv,
  TrendingUp,
  PlusCircle,
  PlayCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
}

// Seeded sample notifications so the panel is functional out of the box.
const seed = [
  { id: 1, icon: Film, title: "New release added", body: "Dune: Part Two is now available to stream.", time: "2h ago", color: "text-amber-400" },
  { id: 2, icon: Tv, title: "New episode", body: "The Bear · Season 3, Episode 4 just dropped.", time: "5h ago", color: "text-sky-400" },
  { id: 3, icon: PlayCircle, title: "Continue watching", body: "Pick up where you left off on Inception.", time: "1d ago", color: "text-emerald-400" },
  { id: 4, icon: TrendingUp, title: "Trending now", body: "Everyone's watching Oppenheimer this week.", time: "1d ago", color: "text-fuchsia-400" },
  { id: 5, icon: PlusCircle, title: "Watchlist update", body: "3 titles in your list are now available.", time: "2d ago", color: "text-accent" },
];

const READ_KEY = "nova.notifRead";

export function NotificationsPanel({ open, onClose }: NotificationsPanelProps) {
  const { pushToast } = useApp();
  const [read, setReadState] = useRead();

  const unread = seed.filter((n) => !read.includes(n.id));
  const markAll = () => {
    setReadState(seed.map((n) => n.id));
    pushToast("All caught up", "info");
  };
  const clear = () => {
    setReadState(seed.map((n) => n.id));
    pushToast("Notifications cleared", "info");
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            tabIndex={-1}
            onClick={onClose}
            className="fixed inset-0 z-[60] cursor-default"
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong absolute right-0 top-12 z-[61] w-[340px] max-w-[90vw] overflow-hidden rounded-2xl border border-white/[0.08] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Bell className="h-4 w-4 text-accent" /> Notifications
                {unread.length > 0 && (
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {unread.length}
                  </span>
                )}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={markAll}
                  aria-label="Mark all read"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <CheckCheck className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={clear}
                  aria-label="Clear notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">
              {seed.length === 0 || unread.length === 0 ? (
                <p className="py-10 text-center text-sm text-white/40">You&apos;re all caught up 🎉</p>
              ) : (
                seed.map((n) => {
                  const isRead = read.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setReadState((r) => [...new Set([...r, n.id])])}
                      className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:bg-white/[0.06] ${
                        isRead ? "opacity-50" : ""
                      }`}
                    >
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] ${n.color}`}>
                        <n.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-white">{n.title}</span>
                          {!isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                        </span>
                        <span className="mt-0.5 block text-xs leading-snug text-white/50">{n.body}</span>
                        <span className="mt-1 block text-[10px] text-white/30">{n.time}</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Tiny localStorage-backed hook for read state.
import { useEffect, useState } from "react";
function useRead() {
  const [read, setRead] = useState<number[]>([]);
  useEffect(() => {
    try {
      setRead(JSON.parse(localStorage.getItem(READ_KEY) ?? "[]"));
    } catch {
      setRead([]);
    }
  }, []);
  const setter = (next: number[] | ((prev: number[]) => number[])) => {
    setRead((prev) => {
      const value = typeof next === "function" ? (next as (p: number[]) => number[])(prev) : next;
      try {
        localStorage.setItem(READ_KEY, JSON.stringify(value));
      } catch {}
      return value;
    });
  };
  return [read, setter] as const;
}
