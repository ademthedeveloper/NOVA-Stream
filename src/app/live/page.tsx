"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, Play, Users } from "lucide-react";
import { Container } from "@/components/layout/container";
import { LIVE_CATEGORIES } from "@/lib/site";
import { cn } from "@/lib/utils";

interface Channel {
  id: number;
  name: string;
  category: string;
  desc: string;
  viewers: string;
  emoji: string;
  gradient: string;
}

const CHANNELS: Channel[] = [
  { id: 1, name: "Apex Sports", category: "Sports", desc: "Live football, basketball & more", viewers: "48.2K", emoji: "⚽", gradient: "from-emerald-500/30 to-emerald-900/10" },
  { id: 2, name: "Velocity Racing", category: "Sports", desc: "Motorsport 24/7", viewers: "21.7K", emoji: "🏎️", gradient: "from-red-500/30 to-red-900/10" },
  { id: 3, name: "World Pulse News", category: "News", desc: "Breaking headlines around the clock", viewers: "102K", emoji: "📰", gradient: "from-sky-500/30 to-sky-900/10" },
  { id: 4, name: "Cinema Gold", category: "Movies", desc: "Timeless classics, back to back", viewers: "33.9K", emoji: "🎬", gradient: "from-amber-500/30 to-amber-900/10" },
  { id: 5, name: "Toon Universe", category: "Kids", desc: "Cartoons & family fun", viewers: "55.1K", emoji: "🧸", gradient: "from-fuchsia-500/30 to-fuchsia-900/10" },
  { id: 6, name: "Sound Wave", category: "Music", desc: "Music videos & live sets", viewers: "18.4K", emoji: "🎵", gradient: "from-violet-500/30 to-violet-900/10" },
  { id: 7, name: "Nature Realms", category: "Documentary", desc: "Wildlife & planet documentaries", viewers: "27.6K", emoji: "🌍", gradient: "from-teal-500/30 to-teal-900/10" },
  { id: 8, name: "Combat Live", category: "Sports", desc: "MMA & boxing events", viewers: "40.3K", emoji: "🥊", gradient: "from-orange-500/30 to-orange-900/10" },
  { id: 9, name: "Finance Desk", category: "News", desc: "Markets & business analysis", viewers: "15.2K", emoji: "📈", gradient: "from-lime-500/30 to-lime-900/10" },
  { id: 10, name: "Indie Reels", category: "Movies", desc: "Award-winning indie cinema", viewers: "9.8K", emoji: "🎞️", gradient: "from-indigo-500/30 to-indigo-900/10" },
  { id: 11, name: "Kids Junior", category: "Kids", desc: "Educational & animated shows", viewers: "31.5K", emoji: "🎈", gradient: "from-rose-500/30 to-rose-900/10" },
  { id: 12, name: "Beat Lab", category: "Music", desc: "Electronic & chill mixes", viewers: "12.1K", emoji: "🎧", gradient: "from-cyan-500/30 to-cyan-900/10" },
  { id: 13, name: "History Vault", category: "Documentary", desc: "Ancient worlds & eras", viewers: "19.7K", emoji: "🏛️", gradient: "from-yellow-500/30 to-yellow-900/10" },
  { id: 14, name: "Goal Zone", category: "Sports", desc: "Live soccer from every league", viewers: "63.4K", emoji: "🥅", gradient: "from-green-500/30 to-green-900/10" },
  { id: 15, name: "Tech Today", category: "News", desc: "Gadgets, science & innovation", viewers: "22.9K", emoji: "💡", gradient: "from-blue-500/30 to-blue-900/10" },
  { id: 16, name: "Popcorn Hits", category: "Movies", desc: "Blockbuster marathons", viewers: "44.6K", emoji: "🍿", gradient: "from-pink-500/30 to-pink-900/10" },
];

export default function LivePage() {
  const [active, setActive] = useState<string>("All");
  const filtered =
    active === "All" ? CHANNELS : CHANNELS.filter((c) => c.category === active);

  return (
    <Container>
      <div className="mb-6">
        <div className="flex items-center gap-2 text-accent">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          <span className="text-sm font-bold uppercase tracking-wider">Live Now</span>
        </div>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
          <span className="text-gradient">Live Channels</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          Tune into curated live channels across sports, news, music and more.
        </p>
      </div>

      {/* Category filter */}
      <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1">
        {LIVE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActive(cat)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all",
              active === cat
                ? "border-accent bg-accent text-white"
                : "border-line bg-card/50 text-muted hover:border-white/20 hover:text-white"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((channel, i) => (
            <motion.button
              layout
              key={channel.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
              type="button"
              className={cn(
                "group relative flex aspect-video flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br p-5 text-left transition-all duration-500",
                "hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)]",
                channel.gradient
              )}
            >
              <div className="flex items-start justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-background/40 text-3xl backdrop-blur">
                  {channel.emoji}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">
                  <Radio className="h-3 w-3" /> LIVE
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {channel.category}
                </span>
                <h3 className="text-xl font-black tracking-tight">{channel.name}</h3>
                <p className="mt-0.5 text-xs text-muted">{channel.desc}</p>
                <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                  <Users className="h-3 w-3" /> {channel.viewers} watching
                </p>
              </div>

              {/* Hover play overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-background/40 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <span className="flex h-14 w-14 scale-90 items-center justify-center rounded-full bg-white text-black shadow-xl transition-transform duration-300 group-hover:scale-100">
                  <Play className="ml-1 h-6 w-6 fill-black" />
                </span>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
    </Container>
  );
}
