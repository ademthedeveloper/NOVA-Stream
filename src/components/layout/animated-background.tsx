"use client";

import { useMemo } from "react";

/**
 * Metallic liquid background — a flowing, chromatic, liquid-metal aesthetic.
 * Features flowing metallic ribbons, chromatic reflections, rising particles,
 * and a depth vignette. Fully theme-reactive via --nova-accent.
 */
export function AnimatedBackground() {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => {
        const size = 4 + Math.random() * 20;
        const left = Math.random() * 100;
        const drift = `${(Math.random() - 0.5) * 60}px`;
        const duration = 16 + Math.random() * 18;
        const delay = -Math.random() * duration;
        return { id: i, size, left, drift, duration, delay };
      }),
    []
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#060608] pointer-events-none" aria-hidden>
      {/* Base metallic wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#0d1116_0%,#080a0e_40%,#040506_75%,#000_100%)]" />

      {/* Metallic liquid ribbons (flowing, chromatic) */}
      <div
        className="ribbon-layer absolute inset-[-10%]"
        style={{
          background:
            "linear-gradient(135deg, transparent 15%, rgba(255,255,255,0.04) 25%, var(--nova-accent,rgba(16,185,129,0.12)) 40%, rgba(255,255,255,0.03) 50%, rgba(100,116,139,0.08) 65%, transparent 85%)",
          filter: "blur(50px)",
          mixBlendMode: "screen",
          animation: "ribbon-drift 30s ease-in-out infinite alternate",
        }}
      />
      <div
        className="ribbon-layer absolute inset-[-10%]"
        style={{
          background:
            "linear-gradient(45deg, transparent 25%, var(--nova-accent,rgba(16,185,129,0.08)) 45%, rgba(148,163,184,0.06) 60%, transparent 80%)",
          filter: "blur(40px)",
          mixBlendMode: "screen",
          animation: "ribbon-drift-2 36s ease-in-out infinite alternate",
        }}
      />
      {/* Chrome reflection sweep */}
      <div
        className="ribbon-layer absolute inset-[-10%]"
        style={{
          background:
            "linear-gradient(160deg, transparent 30%, rgba(255,255,255,0.025) 45%, transparent 60%)",
          filter: "blur(30px)",
          mixBlendMode: "overlay",
          animation: "ribbon-drift 42s ease-in-out infinite alternate-reverse",
        }}
      />

      {/* Chromatic glow orbs */}
      <div
        className="glow-orb absolute -right-[12%] -top-[15%] h-[50vmax] w-[50vmax] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--nova-accent,rgba(16,185,129,0.15)) 0%, rgba(71,85,105,0.04) 25%, transparent 55%)",
          filter: "blur(20px)",
          mixBlendMode: "screen",
          animation: "breathe 24s ease-in-out infinite alternate",
        }}
      />
      <div
        className="glow-orb absolute -bottom-[15%] -left-[10%] h-[40vmax] w-[40vmax] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(100,116,139,0.08) 0%, transparent 60%)",
          filter: "blur(24px)",
          mixBlendMode: "screen",
          animation: "breathe 30s ease-in-out infinite alternate-reverse",
        }}
      />

      {/* Rising ambient particles */}
      <div className="absolute inset-0">
        {bubbles.map((b) => (
          <span
            key={b.id}
            className="ambient-bubble absolute rounded-full"
            style={
              {
                bottom: "-6vmin",
                left: `${b.left}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
                background:
                  "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(255,255,255,0.05) 35%, transparent 60%)",
                boxShadow: "0 0 8px rgba(200,210,220,0.08)",
                "--drift": b.drift,
                animation: `bubble-rise ${b.duration}s linear ${b.delay}s infinite`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Depth vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 95% at 50% 40%, transparent 0%, transparent 40%, rgba(4,5,8,0.45) 80%, rgba(0,0,0,0.7) 100%)",
        }}
      />

      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
