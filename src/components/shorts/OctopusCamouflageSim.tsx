"use client";

import React, { useEffect, useRef, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";

interface Biome {
  id: string;
  label: string;
  base: string;
  palette: [string, string, string];
  pattern: "mottle" | "stripe" | "speckle" | "wave" | "pulse";
  desc: string;
}

const BIOMES: Biome[] = [
  {
    id: "reef",
    label: "Coral Reef",
    base: "#1f1215",
    palette: ["#FF5442", "#F5A623", "#FDE68A"],
    pattern: "mottle",
    desc: "Warm mottled pigment bursts mimic sunlit coral ridges.",
  },
  {
    id: "sand",
    label: "Ocean Sand",
    base: "#262119",
    palette: ["#C8B08A", "#9E8462", "#E6D5B8"],
    pattern: "speckle",
    desc: "High-frequency low-contrast speckles blend with shifting silt.",
  },
  {
    id: "kelp",
    label: "Kelp Forest",
    base: "#0e1e1c",
    palette: ["#2DD4BF", "#0F766E", "#A7F3D0"],
    pattern: "stripe",
    desc: "Vertical banded stripes disrupt silhouette among swaying stalks.",
  },
  {
    id: "abyss",
    label: "Cyan Trench",
    base: "#0B1220",
    palette: ["#38BDF8", "#0EA5E9", "#BAE6FD"],
    pattern: "wave",
    desc: "Iridophore light-scattering creates shimmering blue ripples.",
  },
  {
    id: "basalt",
    label: "Volcanic Rock",
    base: "#13151a",
    palette: ["#64748B", "#334155", "#94A3B8"],
    pattern: "pulse",
    desc: "Dark leucophores flatten reflection against rough basalt stone.",
  },
];

interface Cell {
  x: number;
  y: number;
  phase: number;
  hueIdx: number;
  currentRadius: number;
  currentColor: [number, number, number];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function OctopusCamouflageSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [biome, setBiome] = useState<Biome>(BIOMES[0]);
  const [speed, setSpeed] = useState(1.2);
  const [contrast, setContrast] = useState(0.82);
  const [cellsVersion, setCellsVersion] = useState(0);
  const [matchScore, setMatchScore] = useState(0);

  const biomeRef = useRef(biome);
  const speedRef = useRef(speed);
  const contrastRef = useRef(contrast);

  useEffect(() => {
    biomeRef.current = biome;
  }, [biome]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    contrastRef.current = contrast;
  }, [contrast]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 760;
    const height = 380;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Generate organic grid of chromatophore cells
    const cols = 28;
    const rows = 14;
    const cells: Cell[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jx = (Math.sin(r * 12.9 + c * 78.2) * 0.5) * 8;
        const jy = (Math.cos(r * 45.1 + c * 21.7) * 0.5) * 8;
        cells.push({
          x: ((c + 0.5) / cols) * width + jx,
          y: ((r + 0.5) / rows) * height + jy,
          phase: ((r * 17 + c * 29) % 100) / 100,
          hueIdx: (r + c * 3) % 3,
          currentRadius: 6,
          currentColor: [56, 189, 248],
        });
      }
    }

    let rafId = 0;
    let time = 0;
    let lastScoreTick = 0;

    const draw = () => {
      const b = biomeRef.current;
      const spd = speedRef.current;
      const ctr = contrastRef.current;
      time += 0.016 * spd;

      ctx.fillStyle = b.base;
      ctx.fillRect(0, 0, width, height);

      // Draw subtle seabed background gradient so camouflage match is intuitive
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        20,
        width * 0.5,
        height * 0.5,
        width * 0.65
      );
      grad.addColorStop(0, "rgba(255,255,255,0.06)");
      grad.addColorStop(1, "rgba(0,0,0,0.45)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const targets = b.palette.map(hexToRgb);
      let totalTargetDiff = 0;

      for (const cell of cells) {
        const nx = cell.x / width;
        const ny = cell.y / height;
        let wave = 0.5;
        if (b.pattern === "mottle") {
          wave =
            0.5 +
            0.5 *
              Math.sin(nx * 10 + time * 1.4) *
              Math.cos(ny * 8 - time * 1.1);
        } else if (b.pattern === "stripe") {
          wave = 0.5 + 0.5 * Math.sin(nx * 18 + Math.sin(ny * 5 + time) * 0.8);
        } else if (b.pattern === "speckle") {
          wave = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(cell.phase * 40 + time));
        } else if (b.pattern === "wave") {
          wave =
            0.5 + 0.5 * Math.sin(nx * 12 - time * 2.2 + ny * 6);
        } else {
          wave =
            0.5 +
            0.5 * Math.sin(Math.hypot(nx - 0.5, ny - 0.5) * 18 - time * 2.0);
        }

        const targetR = 3.2 + wave * 11.5 * ctr;
        const lerpRate = Math.min(0.24, 0.045 * spd);
        cell.currentRadius += (targetR - cell.currentRadius) * lerpRate;

        const targetRgb = targets[cell.hueIdx];
        cell.currentColor[0] += (targetRgb[0] - cell.currentColor[0]) * lerpRate;
        cell.currentColor[1] += (targetRgb[1] - cell.currentColor[1]) * lerpRate;
        cell.currentColor[2] += (targetRgb[2] - cell.currentColor[2]) * lerpRate;

        totalTargetDiff += Math.abs(targetRgb[0] - cell.currentColor[0]);

        const r = Math.round(cell.currentColor[0]);
        const g = Math.round(cell.currentColor[1]);
        const bl = Math.round(cell.currentColor[2]);

        // Outer soft iridophore halo
        ctx.beginPath();
        ctx.arc(cell.x, cell.y, cell.currentRadius * 1.28, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${bl},0.16)`;
        ctx.fill();

        // Main chromatophore sac
        ctx.beginPath();
        ctx.arc(cell.x, cell.y, cell.currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${bl},${0.55 + wave * 0.4})`;
        ctx.fill();

        // Tiny muscle-ring center dot
        ctx.beginPath();
        ctx.arc(cell.x, cell.y, Math.max(1.2, cell.currentRadius * 0.22), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(11,13,18,0.45)";
        ctx.fill();
      }

      // Soft rounded mantle vignette
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, width - 2, height - 2);

      if (time - lastScoreTick > 0.15) {
        lastScoreTick = time;
        const avgErr = totalTargetDiff / cells.length;
        const pct = Math.max(0, Math.min(99, Math.round(100 - avgErr * 0.85)));
        setMatchScore(pct);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [cellsVersion]);

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D12]">
        <canvas
          ref={canvasRef}
          className="block h-[300px] w-full object-cover sm:h-[380px]"
          aria-label="Interactive octopus chromatophore skin simulation"
        />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0D12]/75 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#FF5442]" />
          <span>Active Biome:</span>
          <strong className="text-white">{biome.label}</strong>
        </div>
        <div className="absolute right-3.5 top-3.5 rounded-full border border-white/10 bg-[#0B0D12]/75 px-3 py-1.5 font-mono text-xs backdrop-blur-md">
          <span className="text-slate-400">Match </span>
          <span className="font-semibold text-[#38BDF8]">{matchScore}%</span>
        </div>
      </div>

      {/* Biome Selector & Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#161A23]/75 p-4 md:grid-cols-12">
        <div className="space-y-2.5 md:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Select Seabed Environment
          </p>
          <div className="flex flex-wrap gap-2">
            {BIOMES.map((b) => {
              const active = b.id === biome.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBiome(b)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-[#FF5442]/60 bg-[#FF5442]/15 text-white"
                      : "border-white/10 bg-[#0B0D12]/60 text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: b.palette[0] }}
                  />
                  {b.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400">{biome.desc}</p>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-3 md:col-span-5 md:border-l md:border-t-0 md:pl-4 md:pt-0">
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <label htmlFor="octo-speed" className="text-slate-300">
                Neural Adaptation Speed
              </label>
              <span className="font-mono text-[#38BDF8]">
                {speed.toFixed(1)}×
              </span>
            </div>
            <input
              id="octo-speed"
              type="range"
              min="0.4"
              max="3.0"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="lab-slider"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <label htmlFor="octo-contrast" className="text-slate-300">
                Chromatophore Expansion
              </label>
              <span className="font-mono text-[#FF5442]">
                {Math.round(contrast * 100)}%
              </span>
            </div>
            <input
              id="octo-contrast"
              type="range"
              min="0.35"
              max="1.15"
              step="0.05"
              value={contrast}
              onChange={(e) => setContrast(parseFloat(e.target.value))}
              className="lab-slider slider-coral"
            />
          </div>
          <button
            type="button"
            onClick={() => setCellsVersion((v) => v + 1)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Trigger Pigment Reset
          </button>
        </div>
      </div>
    </div>
  );
}
