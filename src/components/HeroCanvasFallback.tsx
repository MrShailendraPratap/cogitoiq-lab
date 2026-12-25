"use client";

import React from "react";

export function HeroCanvasFallback({ note }: { note?: string }) {
  return (
    <div className="relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0d111a] sm:h-[500px]">
      {/* Subtle radial glow behind orbital fallback */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(56,189,248,0.16), transparent 55%), radial-gradient(circle at 50% 48%, rgba(245,166,35,0.12), transparent 32%)",
        }}
      />

      {/* Lightweight CSS/SVG spacetime funnel preview */}
      <svg
        viewBox="0 0 360 280"
        className="h-64 w-64 opacity-80 sm:h-72 sm:w-72"
        fill="none"
        aria-hidden="true"
      >
        <ellipse
          cx="180"
          cy="115"
          rx="150"
          ry="42"
          stroke="rgba(56,189,248,0.28)"
          strokeWidth="1"
        />
        <ellipse
          cx="180"
          cy="132"
          rx="116"
          ry="33"
          stroke="rgba(56,189,248,0.34)"
          strokeWidth="1"
        />
        <ellipse
          cx="180"
          cy="154"
          rx="80"
          ry="24"
          stroke="rgba(245,166,35,0.35)"
          strokeWidth="1.2"
        />
        <ellipse
          cx="180"
          cy="182"
          rx="48"
          ry="15"
          stroke="rgba(255,84,66,0.42)"
          strokeWidth="1.2"
        />
        <ellipse
          cx="180"
          cy="214"
          rx="22"
          ry="8"
          stroke="rgba(255,84,66,0.5)"
          strokeWidth="1.2"
        />
        <circle cx="180" cy="148" r="18" fill="rgba(245,166,35,0.9)" />
        <circle cx="180" cy="148" r="28" fill="rgba(245,166,35,0.18)" />
      </svg>

      {/* Spinning rings */}
      <div className="pointer-events-none absolute h-44 w-44 rounded-full border border-dashed border-[#38BDF8]/30 animate-orbit-slow" />
      <div className="pointer-events-none absolute h-28 w-28 rounded-full border border-[#F5A623]/30 animate-orbit-reverse" />

      <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#161A23]/80 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#38BDF8]" />
          <span className="text-xs font-medium text-slate-200">
            {note || "Initializing 3D Spacetime Grid..."}
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-400">WebGL</span>
      </div>
    </div>
  );
}
