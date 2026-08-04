"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Zap, ShieldCheck } from "lucide-react";
import { PROVIDER_CHAIN } from "@/lib/providers";
import { cn } from "@/lib/utils";

interface ProviderMenuProps {
  activeId: string;
  onSelect: (id: string) => void;
  open: boolean;
  onClose: () => void;
}

/** Modern floating dropdown for picking a streaming source. */
export function ProviderMenu({ activeId, onSelect, open, onClose }: ProviderMenuProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* click-away catcher */}
          <button
            type="button"
            aria-label="Close provider menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={onClose}
            tabIndex={-1}
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong absolute right-0 top-12 z-50 w-[300px] overflow-hidden rounded-2xl border border-line p-2 shadow-2xl"
          >
            <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-muted">
              Streaming Source
            </p>
            <div className="space-y-1">
              {PROVIDER_CHAIN.map((p, i) => {
                const active = p.id === activeId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelect(p.id);
                      onClose();
                    }}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors",
                      active ? "bg-accent/10 ring-1 ring-accent/40" : "hover:bg-card"
                    )}
                  >
                    <span
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg"
                      style={{ backgroundColor: `${p.appearance.color}22` }}
                    >
                      {p.appearance.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{p.name}</span>
                        {i === 0 && (
                          <span className="rounded-full bg-accent/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-accent">
                            {p.appearance.tagline}
                          </span>
                        )}
                        {active && (
                          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3 text-emerald-400" /> {p.appearance.status}
                        </span>
                        <span className="flex items-center gap-1">
                          <Zap className="h-3 w-3 text-amber-400" /> {p.appearance.speed}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-subtle">
                        {p.appearance.features.join(" · ")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
