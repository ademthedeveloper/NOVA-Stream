"use client";

/**
 * Metallic liquid glass background — strong, visible moving gradient
 * with metallic noise texture. Theme-reactive via --nova-accent but
 * the gradient is always visible.
 */
export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden>
      {/* Base dark */}
      <div className="absolute inset-0 bg-[#060708]" />

      {/* Strong metallic moving gradient layer 1 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, var(--nova-accent,rgba(16,185,129,0.12)) 0%, rgba(71,85,105,0.06) 30%, var(--nova-accent,rgba(16,185,129,0.08)) 50%, rgba(100,116,139,0.05) 70%, transparent 100%)",
          backgroundSize: "300% 300%",
          animation: "liquid-shift 18s ease-in-out infinite",
        }}
      />

      {/* Metallic sheen layer 2 — chrome reflection */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(45deg, rgba(255,255,255,0.04) 0%, transparent 25%, var(--nova-accent,rgba(16,185,129,0.06)) 40%, rgba(255,255,255,0.03) 55%, transparent 75%, rgba(148,163,184,0.04) 90%)",
          backgroundSize: "350% 350%",
          animation: "liquid-shift 24s ease-in-out infinite reverse",
          mixBlendMode: "overlay",
        }}
      />

      {/* Strong glow that drifts */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 30% 25%, var(--nova-accent,rgba(16,185,129,0.15)), transparent 60%)",
          animation: "glow-drift 28s ease-in-out infinite alternate",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 45% 40% at 75% 75%, rgba(100,116,139,0.08), transparent 60%)",
          animation: "glow-drift 32s ease-in-out infinite alternate-reverse",
        }}
      />

      {/* Metallic noise — much stronger for that liquid metal texture */}
      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Secondary metallic scratches/specks */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-screen"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n2'%3E%3CfeTurbulence type='turbulence' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n2)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
