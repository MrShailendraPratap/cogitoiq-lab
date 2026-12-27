"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Pause, Sparkles } from "lucide-react";

const VIEWBOX_W = 1000;
const VIEWBOX_H = 180;

const FILTERS = ["All", "SQL", "Python", "YouTube"];

const MILESTONES = [
  {
    id: "sql-bigquery",
    title: "SQL & BigQuery",
    tag: "BigQuery • SQL",
    metric: "Google Cloud Sandbox",
    insight: "Practiced joins, aggregations, and cloud dataset queries.",
    categories: ["SQL"],
    x: 160,
    y: 36,
    desktopAlign: "left",
  },
  {
    id: "cogitoiq-analytics",
    title: "CogitoiQ Analytics",
    tag: "YouTube • Sheets",
    metric: "Shorts Optimization",
    insight:
      "Analyzed hook drop-offs, SRT pacing, and USA audience retention.",
    categories: ["YouTube"],
    x: 385,
    y: 26,
    desktopAlign: "center",
  },
  {
    id: "data-driven-cases",
    title: "Data-Driven Cases",
    tag: "Excel • SMART",
    metric: "Coursera Portfolio",
    insight:
      "Applied Scope of Work, file-naming standards, and structured cleaning pipelines.",
    categories: [],
    x: 615,
    y: 44,
    desktopAlign: "center",
  },
  {
    id: "iitm-bs-foundations",
    title: "IITM BS Foundations",
    tag: "Python • Stats",
    metric: "Active Degree",
    insight:
      "Data Science & Applications coursework bridging biology and computation.",
    categories: ["Python"],
    x: 840,
    y: 30,
    desktopAlign: "right",
  },
];

// Continuous ECG heartbeat SVG path passing cleanly through each milestone peak (x, y)
const ECG_PATH = [
  "M 0 112",
  "L 92 112",
  // Beat 1: SQL & BigQuery -> peak (160, 36)
  "L 106 102 L 118 112 L 132 112 L 143 128 L 160 36 L 177 140 L 190 112 L 210 112 L 228 96 L 246 112",
  "L 317 112",
  // Beat 2: CogitoiQ Analytics -> peak (385, 26)
  "L 331 101 L 343 112 L 357 112 L 368 132 L 385 26 L 402 144 L 415 112 L 435 112 L 453 94 L 471 112",
  "L 547 112",
  // Beat 3: Data-Driven Cases -> peak (615, 44)
  "L 561 103 L 573 112 L 587 112 L 598 126 L 615 44 L 632 136 L 645 112 L 665 112 L 683 98 L 701 112",
  "L 772 112",
  // Beat 4: IITM BS Foundations -> peak (840, 30)
  "L 786 101 L 798 112 L 812 112 L 823 130 L 840 30 L 857 142 L 870 112 L 890 112 L 908 95 L 926 112",
  "L 1000 112",
].join(" ");

function isMilestoneMatch(milestone, filter) {
  if (filter === "All") return true;
  return milestone.categories.includes(filter);
}

function getDesktopTooltipPosition(align) {
  if (align === "left") return "left-0 translate-x-0";
  if (align === "right") return "right-0 left-auto translate-x-0";
  return "left-1/2 -translate-x-1/2";
}

function TooltipContent({ milestone }) {
  return (
    <div className="space-y-2 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
          {milestone.tag}
        </span>
        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-200">
          {milestone.metric}
        </span>
      </div>
      <h3 className="text-sm font-bold leading-snug text-white">
        {milestone.title}
      </h3>
      <p className="text-xs leading-relaxed text-slate-300">
        {milestone.insight}
      </p>
    </div>
  );
}

export function DataPulseStrip() {
  const containerRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [hoveredId, setHoveredId] = useState(null);
  const [pinnedId, setPinnedId] = useState(null);

  const activeId = pinnedId ?? hoveredId;
  const activeMilestone =
    MILESTONES.find((item) => item.id === activeId) ?? null;
  const isPaused = activeMilestone !== null;

  // Clicking outside the strip or pressing Escape resumes the heartbeat pulse
  useEffect(() => {
    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleFilterClick = (filter) => {
    setActiveFilter(filter);
    if (
      activeMilestone &&
      !isMilestoneMatch(activeMilestone, filter)
    ) {
      setPinnedId(null);
      setHoveredId(null);
    }
  };

  const handleNodeToggle = (id) => {
    setPinnedId((prev) => (prev === id ? null : id));
  };

  const handleNodeHoverStart = (event, id) => {
    // Only trigger hover on fine pointer (mouse/trackpad) so mobile tap stays clean
    if (event.pointerType && event.pointerType !== "mouse") return;
    setHoveredId(id);
  };

  const handleNodeHoverEnd = (event, id) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    setHoveredId((prev) => (prev === id ? null : prev));
  };

  return (
    <section
      ref={containerRef}
      aria-label="Data Pulse Telemetry Timeline"
      className="relative w-full overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#0B0F19]/95 p-4 shadow-[0_0_40px_-18px_rgba(34,211,238,0.28)] backdrop-blur-xl sm:p-6"
    >
      {/* Subtle sci-fi scanline & bioluminescent ambient radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(520px circle at 18% 0%, rgba(34,211,238,0.09), transparent 60%), radial-gradient(480px circle at 84% 100%, rgba(56,189,248,0.08), transparent 60%)",
        }}
      />

      {/* Top Bar: Telemetry Label + Filter Tabs */}
      <div className="relative z-10 mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-[#22D3EE]">
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-white sm:text-base">
                DataPulse Telemetry
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                  isPaused
                    ? "border-amber-400/35 bg-amber-400/10 text-amber-300"
                    : "border-cyan-500/30 bg-cyan-500/10 text-[#22D3EE]"
                }`}
              >
                {isPaused ? (
                  <>
                    <Pause className="h-2.5 w-2.5" />
                    Paused
                  </>
                ) : (
                  <>
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22D3EE]" />
                    Live
                  </>
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Hover or tap any pulse peak to inspect milestone signals
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter telemetry milestones"
          className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-[#070A12]/80 p-1 self-start sm:self-auto"
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterClick(filter)}
                className={`relative rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  active ? "text-[#0B0F19]" : "text-slate-400 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="data-pulse-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#22D3EE] shadow-[0_0_16px_rgba(34,211,238,0.45)]"
                  />
                )}
                <span className="relative z-10">{filter}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive ECG Waveform Stage */}
      <div className="relative z-10 pt-2 sm:pt-3">
        <div className="relative h-[160px] w-full sm:h-[188px]">
          {/* Faint telemetry baseline ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl border border-cyan-500/10 bg-[#070A12]/70"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.04) 1px, transparent 1px)",
              backgroundSize: "48px 36px",
            }}
          />

          {/* Continuous ECG SVG Waveform */}
          <svg
            viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="datapulse-sweep-grad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#22D3EE" stopOpacity="1" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.9" />
              </linearGradient>
              <filter
                id="datapulse-glow"
                x="-15%"
                y="-40%"
                width="130%"
                height="180%"
              >
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Static dim ECG track */}
            <path
              d={ECG_PATH}
              fill="none"
              stroke="rgba(34, 211, 238, 0.22)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />

            {/* Sweeping glowing heartbeat pulse (pauses cleanly on hover/tap) */}
            <path
              d={ECG_PATH}
              fill="none"
              stroke="url(#datapulse-sweep-grad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              filter="url(#datapulse-glow)"
              pathLength="100"
              strokeDasharray="24 76"
              className="datapulse-sweep-path"
              style={{
                animationPlayState: isPaused ? "paused" : "running",
              }}
            />

            {/* Secondary faint trailing echo */}
            <path
              d={ECG_PATH}
              fill="none"
              stroke="#22D3EE"
              strokeOpacity="0.4"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              pathLength="100"
              strokeDasharray="9 91"
              className="datapulse-sweep-path-trail"
              style={{
                animationPlayState: isPaused ? "paused" : "running",
              }}
            />
          </svg>

          {/* Interactive Peak Node Buttons */}
          {MILESTONES.map((milestone) => {
            const matched = isMilestoneMatch(milestone, activeFilter);
            const isActive = activeMilestone?.id === milestone.id;
            const leftPct = `${(milestone.x / VIEWBOX_W) * 100}%`;
            const topPct = `${(milestone.y / VIEWBOX_H) * 100}%`;

            return (
              <div
                key={milestone.id}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                style={{ left: leftPct, top: topPct }}
                onPointerEnter={(e) => handleNodeHoverStart(e, milestone.id)}
                onPointerLeave={(e) => handleNodeHoverEnd(e, milestone.id)}
              >
                <motion.button
                  type="button"
                  onClick={() => handleNodeToggle(milestone.id)}
                  onFocus={() => setHoveredId(milestone.id)}
                  onBlur={() =>
                    setHoveredId((prev) => (prev === milestone.id ? null : prev))
                  }
                  aria-label={`${milestone.title} — ${milestone.tag} (${milestone.metric}): ${milestone.insight}`}
                  aria-expanded={isActive}
                  aria-controls={`datapulse-tooltip-${milestone.id}`}
                  animate={{
                    scale: isActive ? 1.38 : matched ? 1 : 0.78,
                    opacity: matched || isActive ? 1 : 0.3,
                  }}
                  whileHover={{ scale: 1.42 }}
                  whileTap={{ scale: 1.24 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className="group relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19]"
                >
                  {/* Expanding sonar ring for matched/active nodes */}
                  {(matched || isActive) && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-full border border-[#22D3EE]/60 ${
                        isActive
                          ? "scale-150 bg-[#22D3EE]/20 opacity-100"
                          : "animate-ping opacity-35"
                      }`}
                      style={{
                        animationPlayState: isPaused ? "paused" : "running",
                      }}
                    />
                  )}
                  {/* Inner glowing core */}
                  <span
                    className={`relative h-3 w-3 rounded-full border-2 border-[#0B0F19] transition-shadow ${
                      isActive
                        ? "bg-white shadow-[0_0_18px_4px_rgba(34,211,238,0.95)]"
                        : matched
                        ? "bg-[#22D3EE] shadow-[0_0_12px_2px_rgba(34,211,238,0.7)]"
                        : "bg-slate-600 shadow-none"
                    }`}
                  />
                </motion.button>

                {/* Desktop floating glassmorphism tooltip positioned directly below node */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      id={`datapulse-tooltip-${milestone.id}`}
                      role="tooltip"
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className={`pointer-events-none absolute top-9 hidden w-72 rounded-xl border border-cyan-500/30 bg-[#0B0F19]/92 p-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.6),0_0_24px_-8px_rgba(34,211,238,0.35)] backdrop-blur-xl sm:block ${getDesktopTooltipPosition(
                        milestone.desktopAlign
                      )}`}
                    >
                      <TooltipContent milestone={milestone} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Compact Milestone Legend Row */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MILESTONES.map((milestone) => {
            const matched = isMilestoneMatch(milestone, activeFilter);
            const isActive = activeMilestone?.id === milestone.id;
            return (
              <button
                key={`legend-${milestone.id}`}
                type="button"
                onClick={() => handleNodeToggle(milestone.id)}
                onPointerEnter={(e) => handleNodeHoverStart(e, milestone.id)}
                onPointerLeave={(e) => handleNodeHoverEnd(e, milestone.id)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? "border-[#22D3EE]/60 bg-cyan-500/12 text-white"
                    : matched
                    ? "border-white/10 bg-[#070A12]/60 text-slate-200 hover:border-cyan-500/35"
                    : "border-white/5 bg-[#070A12]/35 text-slate-500 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-[11px] font-semibold">
                    {milestone.title}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      isActive || matched ? "bg-[#22D3EE]" : "bg-slate-600"
                    }`}
                  />
                </div>
                <p className="mt-0.5 truncate font-mono text-[10px] text-cyan-300/80">
                  {milestone.tag}
                </p>
              </button>
            );
          })}
        </div>

        {/* Mobile Tooltip Card (never clips off left/right edges on narrow screens) */}
        <AnimatePresence mode="wait">
          {activeMilestone ? (
            <motion.div
              key={activeMilestone.id}
              id={`datapulse-mobile-tooltip-${activeMilestone.id}`}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="mt-3 rounded-xl border border-cyan-500/35 bg-[#101727]/95 p-3.5 shadow-[0_0_24px_-10px_rgba(34,211,238,0.45)] backdrop-blur-xl sm:hidden"
            >
              <TooltipContent milestone={activeMilestone} />
            </motion.div>
          ) : (
            <motion.div
              key="idle-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 sm:hidden"
            >
              <Sparkles className="h-3 w-3 text-[#22D3EE]" />
              <span>Tap any glowing peak or card above to inspect</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Smooth 60fps CSS stroke-dashoffset sweep so pausing freezes mid-beat cleanly */}
      <style>{`
        @keyframes dataPulseSweep {
          0% {
            stroke-dashoffset: 100;
          }
          100% {
            stroke-dashoffset: -100;
          }
        }
        .datapulse-sweep-path {
          animation: dataPulseSweep 5.2s linear infinite;
        }
        .datapulse-sweep-path-trail {
          animation: dataPulseSweep 5.2s linear infinite;
          animation-delay: -0.45s;
        }
        @media (prefers-reduced-motion: reduce) {
          .datapulse-sweep-path,
          .datapulse-sweep-path-trail {
            animation: none;
            stroke-dasharray: none;
          }
        }
      `}</style>
    </section>
  );
}

export default DataPulseStrip;
