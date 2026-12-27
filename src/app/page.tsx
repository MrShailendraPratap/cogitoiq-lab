"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  Database,
  Dice5,
  Eye,
  Orbit,
  Play,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { HeroCanvasLoader } from "@/components/HeroCanvasLoader";
import DataPulseStrip from "@/components/DataPulseStrip";

const MINI_RETENTION = [
  { sec: "0s", hook: 100, base: 100 },
  { sec: "15s", hook: 86, base: 68 },
  { sec: "30s", hook: 76, base: 46 },
  { sec: "45s", hook: 69, base: 34 },
  { sec: "60s", hook: 62, base: 26 },
];

const SHORT_PREVIEWS = [
  {
    slug: "octopus-camouflage",
    title: "Octopus Camouflage",
    tag: "Biology",
    color: "#FF5442",
    desc: "Chromatophore skin-cell simulator",
    icon: Eye,
  },
  {
    slug: "gravity-well",
    title: "Gravity Well",
    tag: "Space",
    color: "#38BDF8",
    desc: "Spacetime curvature & orbital speed",
    icon: Orbit,
  },
  {
    slug: "monte-carlo",
    title: "Monte Carlo π",
    tag: "Probability",
    color: "#F5A623",
    desc: "Estimate π with random dart throws",
    icon: Dice5,
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* Hero Section */}
      <section
        id="sandbox"
        className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left Column */}
        <motion.div
          className="space-y-6 lg:col-span-5"
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.07 } },
          }}
        >
          <motion.p
            custom={0}
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#38BDF8]"
          >
            The Interactive Curiosity Lab
          </motion.p>

          <motion.h1
            custom={1}
            variants={fadeUp}
            className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
          >
            Explore Science, Data &amp; Logic Hands-On.
          </motion.h1>

          <motion.p
            custom={2}
            variants={fadeUp}
            className="max-w-lg text-base leading-relaxed text-slate-400 sm:text-lg"
          >
            Play with physics simulations paired directly with CogitoiQ YouTube
            Shorts, crack weekly logic puzzles, and explore Python &amp; SQL
            analytics case studies by Shailendra Pratap.
          </motion.p>

          <motion.div
            custom={3}
            variants={fadeUp}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <Link
              href="/shorts/gravity-well"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF5442] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff6656]"
            >
              <Sparkles className="h-4 w-4" />
              Launch Sandbox
            </Link>
            <a
              href="https://www.youtube.com/@CogitoiQ/shorts"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#161A23]/70 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-[#38BDF8]/50 hover:text-white"
            >
              <Play className="h-4 w-4 fill-current text-[#38BDF8]" />
              Watch Latest Short ↗
            </a>
          </motion.div>

          {/* Compact Lab Metrics */}
          <motion.div
            custom={4}
            variants={fadeUp}
            className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5"
          >
            <div>
              <p className="text-xl font-bold text-white">3</p>
              <p className="text-xs text-slate-400">Shorts Labs</p>
            </div>
            <div>
              <p className="text-xl font-bold text-white">Weekly</p>
              <p className="text-xs text-slate-400">Logic Arena</p>
            </div>
            <div>
              <p className="text-xl font-bold text-white">SQL &amp; Py</p>
              <p className="text-xs text-slate-400">Data Vault</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Lazy-loaded 3D Spacetime Gravity Well */}
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.12 }}
        >
          <HeroCanvasLoader />
        </motion.div>
      </section>

      {/* Interactive ECG Telemetry Strip */}
      <motion.div
        className="mt-12 sm:mt-16"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.48 }}
      >
        <DataPulseStrip />
      </motion.div>

      {/* Featured Bento Split (3 cards) */}
      <section aria-labelledby="bento-heading" className="mt-12 sm:mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Explore the Modules
            </p>
            <h2
              id="bento-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Built for Curious Minds
            </h2>
          </div>
          <Link
            href="/data-vault"
            className="hidden items-center gap-1 text-xs font-semibold text-[#38BDF8] transition hover:text-white sm:inline-flex"
          >
            View Data Portfolio <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Card 1: Shorts Companion Apps */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45 }}
            className="lab-card flex flex-col justify-between p-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5442]/15 text-[#FF5442]">
                  <Orbit className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Companion Hub
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">
                Shorts Companion Apps
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Watched a 60-second Short? Step inside the experiment and test
                the variables yourself.
              </p>

              <div className="mt-5 space-y-2.5">
                {SHORT_PREVIEWS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.slug}
                      href={`/shorts/${item.slug}`}
                      className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#0B0D12]/60 px-3.5 py-2.5 transition hover:border-white/25 hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className="h-4 w-4 shrink-0"
                          style={{ color: item.color }}
                        />
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-400">{item.desc}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Card 2: Weekly Logic Arena */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lab-card lab-card-hover flex flex-col justify-between p-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5A623]/15 text-[#F5A623]">
                  <Brain className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-[#F5A623]/30 bg-[#F5A623]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5A623]">
                  This Week
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">
                Weekly Logic Arena
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Sharpen pattern recognition with a rotating chess tactic and
                probability data riddle every week.
              </p>

              {/* Compact Teaser Preview */}
              <div className="mt-5 rounded-xl border border-white/10 bg-[#0B0D12]/65 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Featured Challenge</span>
                  <span className="font-mono text-[#F5A623]">#W12</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">
                  Back-Rank Mate &amp; The False Positive Paradox
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  A 99%-accurate diagnostic test flags a rare 1-in-1,000 trait.
                  What&apos;s the real probability you have it?
                </p>
              </div>
            </div>

            <Link
              href="/arena"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#F5A623]/50 hover:bg-[#F5A623]/10"
            >
              Enter Logic Arena
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          {/* Card 3: The Data Vault */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="lab-card lab-card-hover flex flex-col justify-between p-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
                  <Database className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Portfolio
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">The Data Vault</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Production-minded Python, SQL, and BI analytics case studies
                with interactive Recharts breakdowns.
              </p>

              {/* Live Sample Recharts Preview */}
              <div className="mt-4 rounded-xl border border-white/10 bg-[#0B0D12]/65 p-3">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-300">
                    Shorts Retention Curve
                  </span>
                  <span className="font-mono font-semibold text-[#38BDF8]">
                    +36% lift
                  </span>
                </div>
                <div className="h-24 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={MINI_RETENTION} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                      <defs>
                        <linearGradient id="homeVaultFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.38} />
                          <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="sec"
                        tick={{ fill: "#64748B", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0B0D12",
                          borderColor: "rgba(255,255,255,0.12)",
                          borderRadius: "8px",
                          fontSize: "11px",
                          color: "#F8FAFC",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="hook"
                        name="Interactive"
                        stroke="#38BDF8"
                        strokeWidth={2}
                        fill="url(#homeVaultFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="base"
                        name="Baseline"
                        stroke="#FF5442"
                        strokeWidth={1.5}
                        strokeDasharray="3 3"
                        fill="transparent"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-mono">
                <span className="rounded-lg border border-white/10 bg-[#0B0D12]/65 px-2.5 py-1 text-[#38BDF8]">
                  SQL Cohorts
                </span>
                <span className="rounded-lg border border-white/10 bg-[#0B0D12]/65 px-2.5 py-1 text-[#FF5442]">
                  Python ML
                </span>
                <span className="rounded-lg border border-white/10 bg-[#0B0D12]/65 px-2.5 py-1 text-[#F5A623]">
                  BI Scans
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              <Link
                href="/data-vault"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#38BDF8] px-4 py-2.5 text-sm font-semibold text-[#0B0D12] transition hover:bg-[#5ecbfa]"
              >
                Open Vault
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="https://github.com/MrShailendraPratap"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:text-white"
              >
                GitHub
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
