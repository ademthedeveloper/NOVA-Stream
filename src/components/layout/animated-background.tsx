"use client";

import { useMemo } from "react";

/**
 * Original premium atmospheric background — inspired by aurora / underwater
 * cinematic aesthetics. Features flowing ribbons, a breathing glow orb,
 * ambient rising particles, a horizon light band, and a depth vignette.
 *
 * Fully theme-reactive: the glow uses `--nova-accent` (set by the accent picker).
 * Fixed behind all content (z-[-10], pointer-events: none).
 */
export function AnimatedBackground() {
  // Procedurally generate ambient particles (bubbles) — stable across renders.
  const bubbles = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => {
        const size = 6 + Math.random() * 28;
        const left = Math.random() * 100;
        const drift = `${(Math.random() - 0.5) * 80}px`;
        const duration = 14 + Math.random() * 20;
        const delay = -Math.random() * duration;
        return { id: i, size, left, drift, duration, delay };
      }),
    []
  );

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden bg-[#040810] pointer-events-none"
      aria-hidden
    >
      {/* ---- Base radial wash ---- */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#0a1a16_0%,#060c0a_40%,#020404_70%,#000_100%)]" />

      {/* ---- Ribbon layers (flowing, blurred aurora bands) ---- */}
      <div
        className="ribbon-layer absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, transparent 20%, var(--nova-accent,rgba(16,185,129,0.18)) 35%, transparent 55%, rgba(6,182,212,0.1) 70%, transparent 90%)",
          filter: "blur(60px)",
          mixBlendMode: "screen",
          animation: "ribbon-drift 28s ease-in-out infinite alternate",
        }}
      />
      <div
        className="ribbon-layer absolute inset-0"
        style={{
          background:
            "linear-gradient(45deg, transparent 30%, rgba(5,150,105,0.12) 50%, transparent 70%)",
          filter: "blur(50px)",
          mixBlendMode: "screen",
          animation: "ribbon-drift-2 34s ease-in-out infinite alternate",
        }}
      />

      {/* ---- Glow orb (breathing light source, top-right) ---- */}
      <div
        className="glow-orb absolute -right-[12%] -top-[15%] h-[55vmax] w-[55vmax] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--nova-accent,rgba(16,185,129,0.2)) 0%, rgba(16,185,129,0.05) 20%, transparent 55%)",
          filter: "blur(20px)",
          mixBlendMode: "screen",
          animation: "breathe 22s ease-in-out infinite alternate",
        }}
      />

      {/* ---- Secondary glow (bottom-left, teal) ---- */}
      <div
        className="glow-orb absolute -bottom-[15%] -left-[10%] h-[45vmax] w-[45vmax] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(20,184,166,0.14) 0%, rgba(20,184,166,0.03) 25%, transparent 60%)",
          filter: "blur(24px)",
          mixBlendMode: "screen",
          animation: "breathe 28s ease-in-out infinite alternate-reverse",
        }}
      />

      {/* ---- Light streak (thin diagonal glow) ---- */}
      <div
        className="ambient-streak absolute right-[-15%] top-[12%] h-[2px] w-[85vmax] rotate-[-12deg]"
        style={{
          background:
            "linear-gradient(90deg, transparent, var(--nova-accent,rgba(16,185,129,0.35)), transparent)",
          filter: "blur(5px)",
          mixBlendMode: "screen",
          animation: "breathe 31s ease-in-out infinite alternate",
        }}
      />

      {/* ---- Rising ambient particles (bubbles) ---- */}
      <div className="absolute inset-0">
        {bubbles.map((b) => (
          <span
            key={b.id}
            className="ambient-bubble absolute rounded-full"
            style={
              {
                bottom: "-8vmin",
                left: `${b.left}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
                background:
                  "radial-gradient(circle at 30% 28%, rgba(255,255,255,0.45), rgba(255,255,255,0.08) 30%, transparent 60%), radial-gradient(circle at 65% 70%, rgba(190,255,235,0.12), transparent 45%)",
                boxShadow: "0 0 10px rgba(180,240,255,0.12)",
                "--drift": b.drift,
                animation: `bubble-rise ${b.duration}s linear ${b.delay}s infinite`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* ---- Horizon glow band ---- */}
      <div
        className="absolute inset-x-0 top-[55%] h-[16vh]"
        style={{
          background:
            "linear-gradient(180deg, transparent, var(--nova-accent,rgba(16,185,129,0.06)) 45%, rgba(255,255,255,0.04) 55%, transparent)",
          filter: "blur(18px)",
          mixBlendMode: "screen",
          animation: "horizon-glow 18s ease-in-out infinite alternate",
        }}
      />

      {/* ---- Depth vignette ---- */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 95% at 50% 40%, transparent 0%, transparent 42%, rgba(2,4,8,0.5) 82%, rgba(0,0,0,0.75) 100%)",
        }}
      />

      {/* ---- Film grain ---- */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
