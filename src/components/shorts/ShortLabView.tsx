"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Play, Sparkles } from "lucide-react";
import { HeroCanvasLoader } from "@/components/HeroCanvasLoader";
import { OctopusCamouflageSim } from "./OctopusCamouflageSim";
import { MonteCarloSim } from "./MonteCarloSim";

import { SHORT_LAB_LIST, type ShortLabMeta } from "@/lib/shortsData";

export function ShortLabView({ meta }: { meta: ShortLabMeta }) {
  const allSlugs = SHORT_LAB_LIST;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      {/* Compact Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Lab
            </Link>
            <span className="text-slate-600">/</span>
            <span
              className="font-semibold uppercase tracking-wider"
              style={{ color: meta.accent }}
            >
              {meta.category}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {meta.title}
          </h1>
          <p className="max-w-2xl text-sm text-slate-400">{meta.subtitle}</p>
        </div>

        <a
          href={meta.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#FF5442]/40 bg-[#FF5442]/15 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#FF5442]"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          {meta.shortLabel}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Switcher Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {allSlugs.map((item) => {
          const active = item.slug === meta.slug;
          return (
            <Link
              key={item.slug}
              href={`/shorts/${item.slug}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-white/25 bg-[#161A23] text-white"
                  : "border-white/10 bg-transparent text-slate-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {item.title.split("&")[0].trim()}
            </Link>
          );
        })}
      </div>

      {/* Interactive Canvas Centered on Screen */}
      <div className="lab-card p-3 sm:p-5">
        {meta.slug === "gravity-well" && <HeroCanvasLoader compact />}
        {meta.slug === "octopus-camouflage" && <OctopusCamouflageSim />}
        {meta.slug === "monte-carlo" && <MonteCarloSim />}
      </div>

      {/* 3-Bullet "Why This Happens" Summary Card */}
      <section className="lab-card mt-6 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: meta.accent }} />
          <h2 className="text-lg font-bold text-white">Why This Happens</h2>
        </div>

        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {meta.whyBullets.map((bullet, idx) => (
            <li
              key={bullet.heading}
              className="rounded-xl border border-white/10 bg-[#0B0D12]/60 p-4"
            >
              <span
                className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg font-mono text-xs font-bold"
                style={{
                  backgroundColor: `${meta.accent}22`,
                  color: meta.accent,
                }}
              >
                0{idx + 1}
              </span>
              <h3 className="text-sm font-bold text-white">{bullet.heading}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {bullet.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
