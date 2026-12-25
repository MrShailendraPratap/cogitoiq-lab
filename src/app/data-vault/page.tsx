"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowLeft, ArrowUpRight, Code2, Database, Layers } from "lucide-react";

const RETENTION_DATA = [
  { sec: "0s", science: 100, baseline: 100 },
  { sec: "10s", science: 89, baseline: 76 },
  { sec: "20s", science: 81, baseline: 59 },
  { sec: "30s", science: 76, baseline: 46 },
  { sec: "40s", science: 71, baseline: 38 },
  { sec: "50s", science: 67, baseline: 31 },
  { sec: "60s", science: 62, baseline: 26 },
];

const CHURN_DATA = [
  { cohort: "M1", risk: 14.2, retained: 85.8 },
  { cohort: "M2", risk: 11.4, retained: 88.6 },
  { cohort: "M3", risk: 8.6, retained: 91.4 },
  { cohort: "M4", risk: 6.2, retained: 93.8 },
  { cohort: "M5", risk: 5.1, retained: 94.9 },
  { cohort: "M6", risk: 4.3, retained: 95.7 },
];

const ANOMALY_DATA = [
  { wk: "W1", delay: 2.1, sla: 3.0 },
  { wk: "W2", delay: 2.4, sla: 3.0 },
  { wk: "W3", delay: 2.2, sla: 3.0 },
  { wk: "W4", delay: 4.8, sla: 3.0 },
  { wk: "W5", delay: 3.9, sla: 3.0 },
  { wk: "W6", delay: 2.0, sla: 3.0 },
  { wk: "W7", delay: 1.8, sla: 3.0 },
];

type CategoryFilter = "All" | "SQL" | "Python" | "BI";

const CASE_STUDIES = [
  {
    id: "shorts-retention",
    title: "YouTube Shorts Retention Curves",
    stack: "SQL" as const,
    accent: "#38BDF8",
    metric: "+36% APV",
    metricLabel: "Average view lift vs. baseline",
    summary:
      "Window-function cohort analysis comparing visual hook pacing across CogitoiQ science explainers to isolate where viewers rewatch or swipe.",
    snippet: `SELECT second_mark,
       AVG(retention_pct) AS avg_hold,
       LAG(AVG(retention_pct)) OVER (ORDER BY second_mark) AS prev_hold
FROM shorts_telemetry
WHERE topic = 'Physics'
GROUP BY second_mark;`,
  },
  {
    id: "saas-churn",
    title: "SaaS Churn Risk Forecasting",
    stack: "Python" as const,
    accent: "#FF5442",
    metric: "0.91 AUC",
    metricLabel: "Gradient-boosted classifier score",
    summary:
      "Feature engineering pipeline tracking weekly login velocity, ticket sentiment, and API quota usage to flag at-risk accounts 30 days early.",
    snippet: `from sklearn.ensemble import HistGradientBoostingClassifier

model = HistGradientBoostingClassifier(max_depth=5, learning_rate=0.06)
model.fit(X_train[FEATURES], y_churn)
risk_scores = model.predict_proba(X_test[FEATURES])[:, 1]`,
  },
  {
    id: "supply-anomaly",
    title: "Supply Chain Lead-Time Anomaly Scan",
    stack: "BI" as const,
    accent: "#F5A623",
    metric: "-18% Delays",
    metricLabel: "Route SLA breach reduction",
    summary:
      "Automated z-score alert layer surfacing port congestion spikes (Week 4–5) ahead of SLA breach thresholds for regional fulfillment hubs.",
    snippet: `lead_z = (delay_days - rolling_mean_8w) / rolling_std_8w
alert_flag = lead_z > 2.0  # Escalates routing buffer`,
  },
];

const FILTERS: CategoryFilter[] = ["All", "SQL", "Python", "BI"];

const tooltipStyle = {
  backgroundColor: "#0B0D12",
  borderColor: "rgba(255,255,255,0.12)",
  borderRadius: "10px",
  fontSize: "12px",
  color: "#F8FAFC",
};

export default function DataVaultPage() {
  const [filter, setFilter] = useState<CategoryFilter>("All");

  const visibleStudies =
    filter === "All"
      ? CASE_STUDIES
      : CASE_STUDIES.filter((s) => s.stack === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Lab
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            The Data Vault
          </h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Selected Python, SQL, and analytics engineering case studies by
            Shailendra Pratap — illustrated with clean interactive Recharts
            sample datasets.
          </p>
        </div>

        <a
          href="https://github.com/MrShailendraPratap"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#0B0D12] transition hover:bg-[#5ecbfa]"
        >
          Browse GitHub Repos
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-white/25 bg-[#161A23] text-white"
                    : "border-white/10 text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-slate-500">
          Showing {visibleStudies.length} of {CASE_STUDIES.length} case studies
          (sample telemetry)
        </span>
      </div>

      {/* Case Study Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {visibleStudies.map((study) => (
          <article
            key={study.id}
            className="lab-card flex flex-col justify-between p-5"
          >
            <div>
              {/* Card Top */}
              <div className="mb-4 flex items-start justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold"
                  style={{
                    borderColor: `${study.accent}45`,
                    backgroundColor: `${study.accent}18`,
                    color: study.accent,
                  }}
                >
                  {study.stack === "SQL" && <Database className="h-3 w-3" />}
                  {study.stack === "Python" && <Code2 className="h-3 w-3" />}
                  {study.stack === "BI" && <Layers className="h-3 w-3" />}
                  {study.stack}
                </span>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-white">
                    {study.metric}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {study.metricLabel}
                  </p>
                </div>
              </div>

              <h2 className="text-lg font-bold text-white">{study.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {study.summary}
              </p>

              {/* Recharts Visualization */}
              <div className="mt-5 h-48 w-full rounded-xl border border-white/10 bg-[#0B0D12]/70 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  {study.id === "shorts-retention" ? (
                    <AreaChart data={RETENTION_DATA}>
                      <defs>
                        <linearGradient id="cyanFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.06)"
                      />
                      <XAxis
                        dataKey="sec"
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        unit="%"
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Area
                        type="monotone"
                        dataKey="science"
                        name="Interactive Hook"
                        stroke="#38BDF8"
                        strokeWidth={2}
                        fill="url(#cyanFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="baseline"
                        name="Baseline"
                        stroke="#64748B"
                        strokeWidth={1.5}
                        fill="transparent"
                        strokeDasharray="4 4"
                      />
                    </AreaChart>
                  ) : study.id === "saas-churn" ? (
                    <BarChart data={CHURN_DATA}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.06)"
                      />
                      <XAxis
                        dataKey="cohort"
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        unit="%"
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar
                        dataKey="risk"
                        name="Churn Risk %"
                        fill="#FF5442"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  ) : (
                    <LineChart data={ANOMALY_DATA}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.06)"
                      />
                      <XAxis
                        dataKey="wk"
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        unit="d"
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Line
                        type="monotone"
                        dataKey="delay"
                        name="Avg Lead Time"
                        stroke="#F5A623"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: "#F5A623" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="sla"
                        name="SLA Target"
                        stroke="#FF5442"
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        dot={false}
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Code Snippet */}
              <pre className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-[#0B0D12]/90 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                <code>{study.snippet}</code>
              </pre>
            </div>

            <a
              href="https://github.com/MrShailendraPratap"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:text-white"
            >
              View Code on GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
