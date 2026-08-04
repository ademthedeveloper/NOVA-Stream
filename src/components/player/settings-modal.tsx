"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Palette, Languages, Captions, Gauge, Server, Clapperboard } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PROVIDER_CHAIN, type PlayerSettings } from "@/lib/providers";
import { cn } from "@/lib/utils";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const LANGS = ["English", "Arabic", "Turkish"];
const QUALITIES = [
  { v: "auto", l: "Auto" },
  { v: "1080", l: "1080p" },
  { v: "720", l: "720p" },
];
const ACCENTS = [
  { v: "E50914", l: "Crimson" },
  { v: "8b5cf6", l: "Peachify" },
  { v: "3b82f6", l: "Ocean" },
  { v: "22c55e", l: "Emerald" },
  { v: "f59e0b", l: "Amber" },
];

/** Premium glassmorphism settings modal for player preferences. */
export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { playerSettings, setPlayerSettings, preferredProvider, setPreferredProvider } = useApp();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-md overflow-hidden rounded-3xl border border-line shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Clapperboard className="h-5 w-5 text-accent" /> Player Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-card hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              {/* Preferred provider */}
              <Row icon={<Server className="h-4 w-4" />} label="Preferred provider">
                <Segmented
                  value={preferredProvider}
                  options={PROVIDER_CHAIN.map((p) => ({ v: p.id, l: p.name }))}
                  onChange={(v) => setPreferredProvider(v)}
                  compact
                />
              </Row>

              {/* Language */}
              <Row icon={<Languages className="h-4 w-4" />} label="Preferred language">
                <Segmented value={playerSettings.dub} options={LANGS} onChange={(v) => setPlayerSettings({ dub: v })} />
              </Row>

              {/* Subtitles */}
              <Row icon={<Captions className="h-4 w-4" />} label="Subtitles">
                <Segmented value={playerSettings.sub} options={["Off", ...LANGS]} onChange={(v) => setPlayerSettings({ sub: v })} />
              </Row>

              {/* Quality */}
              <Row icon={<Gauge className="h-4 w-4" />} label="Default quality">
                <Segmented value={playerSettings.quality} options={QUALITIES} onChange={(v) => setPlayerSettings({ quality: v })} />
              </Row>

              {/* Accent */}
              <Row icon={<Palette className="h-4 w-4" />} label="Theme accent">
                <div className="flex flex-wrap gap-2">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.v}
                      type="button"
                      onClick={() => setPlayerSettings({ accent: a.v })}
                      aria-label={a.l}
                      className={cn(
                        "h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-background transition-transform hover:scale-110",
                        playerSettings.accent.toLowerCase() === a.v.toLowerCase() ? "ring-white" : "ring-transparent"
                      )}
                      style={{ backgroundColor: `#${a.v}` }}
                    />
                  ))}
                </div>
              </Row>

              {/* Toggles */}
              <div className="space-y-1 rounded-2xl border border-line bg-card/30 p-1.5">
                <Toggle
                  label="Autoplay"
                  checked={playerSettings.autoplay}
                  onChange={(v) => setPlayerSettings({ autoplay: v })}
                />
                <Toggle
                  label="Auto Next Episode"
                  checked={playerSettings.autoNext}
                  onChange={(v) => setPlayerSettings({ autoNext: v })}
                />
                <Toggle
                  label="Remember playback"
                  checked={playerSettings.rememberPlayback}
                  onChange={(v) => setPlayerSettings({ rememberPlayback: v })}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
        {icon} {label}
      </p>
      {children}
    </div>
  );
}

function Segmented({
  value,
  options,
  onChange,
  compact,
}: {
  value: string;
  options: readonly string[] | readonly { v: string; l: string }[];
  onChange: (v: string) => void;
  compact?: boolean;
}) {
  const isObj = typeof options[0] === "object";
  return (
    <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-background/40 p-1">
      {options.map((o) => {
        const v = isObj ? (o as { v: string; l: string }).v : (o as string);
        const l = isObj ? (o as { v: string; l: string }).l : (o as string);
        const active = String(value).toLowerCase() === v.toLowerCase();
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn(
              "relative shrink-0 rounded-full font-medium transition-colors",
              compact ? "px-3 py-1 text-[11px]" : "px-3.5 py-1.5 text-xs",
              active ? "text-white" : "text-muted hover:text-white"
            )}
          >
            {active && (
              <motion.span
                layoutId={`settings-${l}`}
                className="absolute inset-0 -z-10 rounded-full bg-accent"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            {l}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-card/60"
    >
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          checked ? "bg-accent" : "bg-card"
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow",
            checked ? "left-[22px]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}
