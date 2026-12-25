"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";

export function MonteCarloSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [total, setTotal] = useState(0);
  const [inside, setInside] = useState(0);
  const [running, setRunning] = useState(false);

  const countsRef = useRef({ total: 0, inside: 0 });
  const SIZE = 380;

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#0B0D12";
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Subtle square grid
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const p = (SIZE / 4) * i;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(SIZE, p);
      ctx.stroke();
    }

    // Inscribed circle
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  const dropPoints = useCallback((count: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let addedInside = 0;
    const half = SIZE / 2;
    const radius = half - 2;

    for (let i = 0; i < count; i++) {
      const x = Math.random() * 2 - 1;
      const y = Math.random() * 2 - 1;
      const isIn = x * x + y * y <= 1;
      if (isIn) addedInside++;

      const px = half + x * radius;
      const py = half + y * radius;
      ctx.fillStyle = isIn
        ? "rgba(56, 189, 248, 0.78)"
        : "rgba(255, 84, 66, 0.68)";
      ctx.fillRect(px - 1.25, py - 1.25, 2.5, 2.5);
    }

    countsRef.current.total += count;
    countsRef.current.inside += addedInside;
    setTotal(countsRef.current.total);
    setInside(countsRef.current.inside);
  }, []);

  const reset = useCallback(() => {
    setRunning(false);
    countsRef.current = { total: 0, inside: 0 };
    setTotal(0);
    setInside(0);
    initCanvas();
  }, [initCanvas]);

  useEffect(() => {
    initCanvas();
    // Seed a crisp opening burst so the viewport is immediately informative
    dropPoints(250);
  }, [initCanvas, dropPoints]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      dropPoints(45);
    }, 60);
    return () => clearInterval(id);
  }, [running, dropPoints]);

  const estimate = total > 0 ? (4 * inside) / total : 0;
  const errorPct =
    total > 0 ? Math.abs(((estimate - Math.PI) / Math.PI) * 100) : 0;

  return (
    <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
      {/* Canvas */}
      <div className="flex justify-center md:col-span-6">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D12] p-3">
          <canvas
            ref={canvasRef}
            className="block h-[290px] w-[290px] rounded-xl sm:h-[340px] sm:w-[340px]"
            aria-label="Monte Carlo Pi dartboard simulation canvas"
          />
        </div>
      </div>

      {/* Telemetry & Controls */}
      <div className="space-y-4 md:col-span-6">
        <div className="rounded-2xl border border-white/10 bg-[#0B0D12]/70 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-[#F5A623]" />
            Estimated π = 4 × (inside / total)
          </div>
          <p className="mt-2 font-mono text-4xl font-bold tracking-tight text-white">
            {estimate.toFixed(5)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            True π: <span className="font-mono text-slate-200">3.14159</span> •
            Error:{" "}
            <span className="font-mono text-[#F5A623]">
              {errorPct.toFixed(2)}%
            </span>
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
            <div className="rounded-xl bg-[#161A23] p-3">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                Inside Circle
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-[#38BDF8]">
                {inside.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-[#161A23] p-3">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="h-2 w-2 rounded-full bg-[#FF5442]" />
                Outside Circle
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-[#FF5442]">
                {(total - inside).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF5442] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff6656]"
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" /> Pause Stream
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Auto-Run
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => dropPoints(100)}
            className="rounded-xl border border-white/15 bg-[#161A23] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#38BDF8]/50 hover:text-white"
          >
            +100 Darts
          </button>
          <button
            type="button"
            onClick={() => dropPoints(1000)}
            className="rounded-xl border border-white/15 bg-[#161A23] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#F5A623]/50 hover:text-white"
          >
            +1,000 Darts
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset simulation"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-[#161A23] px-3 py-2.5 text-slate-300 transition hover:border-white/30 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Total darts thrown:{" "}
          <span className="font-mono font-semibold text-white">
            {total.toLocaleString()}
          </span>
        </p>
      </div>
    </div>
  );
}
