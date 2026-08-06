"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Palette,
  Languages,
  Captions,
  Gauge,
  Play,
  Sparkles,
  Keyboard,
  Info,
  Shield,
  User,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

const LANGS = ["English", "Arabic", "Turkish", "Spanish", "French", "German", "Japanese"];
const ACCENTS = [
  { v: "E50914", l: "Crimson" },
  { v: "8b5cf6", l: "Violet" },
  { v: "3b82f6", l: "Ocean" },
  { v: "22c55e", l: "Emerald" },
  { v: "f59e0b", l: "Amber" },
];

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { playerSettings, setPlayerSettings } = useApp();
  const [appearance, setAppearance] = useState<"dark" | "light" | "system">("dark");
  const [reduceMotion, setReduceMotion] = useState(false);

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
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-lg overflow-hidden rounded-3xl border border-white/[0.08] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Sparkles className="h-5 w-5 text-accent" /> Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5">
              {/* Appearance */}
              <Section icon={<Moon className="h-4 w-4" />} label="Appearance">
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { v: "dark", l: "Dark", icon: Moon },
                    { v: "light", l: "Light", icon: Sun },
                    { v: "system", l: "System", icon: Monitor },
                  ] as const).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => setAppearance(o.v)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-semibold transition-all",
                        appearance === o.v
                          ? "border-accent bg-accent/10 text-white"
                          : "border-white/[0.08] bg-white/[0.04] text-white/60 hover:text-white"
                      )}
                    >
                      <o.icon className="h-4 w-4" />
                      {o.l}
                    </button>
                  ))}
                </div>
              </Section>

              {/* Accent */}
              <Section icon={<Palette className="h-4 w-4" />} label="Theme Accent Color">
                <div className="flex flex-wrap gap-2.5">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.v}
                      type="button"
                      onClick={() => setPlayerSettings({ accent: a.v })}
                      aria-label={a.l}
                      className={cn(
                        "h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-[#0b0b0b] transition-transform hover:scale-110",
                        playerSettings.accent.toLowerCase() === a.v.toLowerCase() ? "ring-white" : "ring-transparent"
                      )}
                      style={{ backgroundColor: `#${a.v}` }}
                    />
                  ))}
                </div>
              </Section>

              {/* Language */}
              <Section icon={<Languages className="h-4 w-4" />} label="Preferred Language">
                <Dropdown value={playerSettings.dub} options={LANGS} onChange={(v) => setPlayerSettings({ dub: v })} />
              </Section>

              {/* Subtitles */}
              <Section icon={<Captions className="h-4 w-4" />} label="Subtitle Language">
                <Dropdown value={playerSettings.sub} options={["Off", ...LANGS]} onChange={(v) => setPlayerSettings({ sub: v })} />
              </Section>

              {/* Quality */}
              <Section icon={<Gauge className="h-4 w-4" />} label="Default Video Quality">
                <Dropdown
                  value={playerSettings.quality}
                  options={[
                    { v: "auto", l: "Auto" },
                    { v: "1080", l: "1080p" },
                    { v: "720", l: "720p" },
                  ]}
                  onChange={(v) => setPlayerSettings({ quality: v })}
                />
              </Section>

              {/* Toggles */}
              <Section icon={<Play className="h-4 w-4" />} label="Playback">
                <div className="space-y-1 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-1.5">
                  <Toggle label="Autoplay" checked={playerSettings.autoplay} onChange={(v) => setPlayerSettings({ autoplay: v })} />
                  <Toggle label="Autoplay Next Episode" checked={playerSettings.autoNext} onChange={(v) => setPlayerSettings({ autoNext: v })} />
                  <Toggle label="Remember playback position" checked={playerSettings.rememberPlayback} onChange={(v) => setPlayerSettings({ rememberPlayback: v })} />
                  <Toggle label="Reduce Motion" checked={reduceMotion} onChange={setReduceMotion} />
                </div>
              </Section>

              {/* About / links */}
              <Section icon={<Info className="h-4 w-4" />} label="More">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {[
                    { l: "Account", icon: User },
                    { l: "Privacy", icon: Shield },
                    { l: "Keyboard Shortcuts", icon: Keyboard },
                    { l: "About NOVA", icon: Info },
                  ].map((x) => (
                    <button
                      key={x.l}
                      type="button"
                      className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 text-left text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
                    >
                      <x.icon className="h-4 w-4" /> {x.l}
                    </button>
                  ))}
                </div>
              </Section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/50">
        {icon} {label}
      </h3>
      {children}
    </div>
  );
}

function Dropdown({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[] | readonly { v: string; l: string }[];
  onChange: (v: string) => void;
}) {
  const isObj = typeof options[0] === "object";
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 pr-9 text-sm font-medium text-white focus:border-accent focus:outline-none"
      >
        {options.map((o) => {
          const v = isObj ? (o as { v: string; l: string }).v : (o as string);
          const l = isObj ? (o as { v: string; l: string }).l : (o as string);
          return (
            <option key={v} value={v} className="bg-[#0b0b0b]">
              {l}
            </option>
          );
        })}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.05]">
      <span className="text-sm font-medium text-white/80">{label}</span>
      <span className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-accent" : "bg-white/15")}>
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white", checked ? "left-[22px]" : "left-0.5")} />
      </span>
    </button>
  );
}
