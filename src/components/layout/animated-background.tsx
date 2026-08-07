"use client";

import { motion } from "framer-motion";

/**
 * Fixed, full-screen atmospheric background with animated emerald blobs.
 * Content scrolls seamlessly over this canvas.
 */
export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black">
      {/* Base radial wash */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#0a1a10_0%,#060807_50%,#000_100%)]" />

      {/* Blob 1: Top-right, large emerald */}
      <motion.div
        animate={{
          x: [0, 60, 0],
          y: [0, -40, 0],
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-32 -top-20 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,var(--nova-accent,rgba(16,185,129,0.25))_0%,transparent_65%)] blur-[120px]"
      />

      {/* Blob 2: Bottom-left, teal */}
      <motion.div
        animate={{
          x: [0, -50, 0],
          y: [0, 60, 0],
          scale: [1.05, 0.95, 1.05],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 34, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-32 -left-20 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.15)_0%,transparent_60%)] blur-[100px]"
      />

      {/* Blob 3: Center-left, faint accent */}
      <motion.div
        animate={{
          x: [0, 30, 0],
          y: [0, 20, 0],
          opacity: [0.1, 0.25, 0.1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-1/4 top-1/3 h-72 w-72 rounded-full bg-[radial-gradient(circle,var(--nova-accent,rgba(16,185,129,0.15))_0%,transparent_60%)] blur-[90px]"
      />

      {/* Subtle grain for texture */}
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
