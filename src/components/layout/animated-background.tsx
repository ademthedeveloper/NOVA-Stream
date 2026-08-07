"use client";

/**
 * Liquid glass moving gradient background.
 * Smooth, flowing gradient that shifts like liquid glass — no particles.
 * Theme-reactive via --nova-accent.
 */
export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#060608] pointer-events-none" aria-hidden>
      {/* Base dark gradient */}
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#080a0e_0%,#0a0d12_50%,#060709_100%)]" />

      {/* Liquid glass moving gradient layer 1 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, transparent 0%, var(--nova-accent,rgba(16,185,129,0.06)) 25%, transparent 50%, rgba(100,116,139,0.04) 75%, transparent 100%)",
          backgroundSize: "300% 300%",
          animation: "liquid-shift 20s ease-in-out infinite",
        }}
      />

      {/* Liquid glass moving gradient layer 2 (opposite direction) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(45deg, transparent 20%, var(--nova-accent,rgba(16,185,129,0.04)) 40%, rgba(255,255,255,0.02) 55%, transparent 80%)",
          backgroundSize: "300% 300%",
          animation: "liquid-shift 28s ease-in-out infinite reverse",
        }}
      />

      {/* Liquid glass moving gradient layer 3 (vertical) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, transparent 10%, var(--nova-accent,rgba(16,185,129,0.03)) 40%, transparent 70%, rgba(71,85,105,0.03) 90%)",
          backgroundSize: "200% 200%",
          animation: "liquid-shift 35s ease-in-out infinite",
        }}
      />

      {/* Large soft glow that shifts position */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at var(--glow-x,30%) var(--glow-y,30%), var(--nova-accent,rgba(16,185,129,0.08)), transparent 65%)",
          animation: "glow-drift 30s ease-in-out infinite alternate",
        }}
      />

      {/* Subtle grain */}
      <div
        className="absolute inset-0 opacity-[0.02] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
