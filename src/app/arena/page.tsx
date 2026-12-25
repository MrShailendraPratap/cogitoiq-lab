"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  Swords,
  XCircle,
} from "lucide-react";

interface Riddle {
  id: string;
  week: string;
  category: string;
  question: string;
  hint: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const RIDDLES: Riddle[] = [
  {
    id: "bayes-false-positive",
    week: "Week 12",
    category: "Bayes’ Theorem",
    question:
      "A rare cosmic particle occurs in 1 out of 1,000 scans. A detector is 99% accurate (1% false-positive rate, 0% false-negative rate). Your detector flashes positive. What is the approximate real probability a particle actually passed through?",
    hint: "Imagine running 1,000 scans: how many false alarms happen vs. 1 true positive?",
    options: [
      { id: "a", label: "About 99%" },
      { id: "b", label: "About 50%" },
      { id: "c", label: "About 9%" },
      { id: "d", label: "About 0.1%" },
    ],
    correctId: "c",
    explanation:
      "Out of 1,000 scans, 1 is a true positive and ~10 are false positives (1% of 999). Out of 11 total positive flags, only 1 / 11 ≈ 9.1% are genuinely real!",
  },
  {
    id: "monty-hall",
    week: "Week 11",
    category: "Conditional Probability",
    question:
      "You pick Door A out of three doors. Behind one is a telescope; two hide empty crates. The host opens Door C (empty) and offers to let you switch to Door B. What is your chance of winning if you switch?",
    hint: "Your initial pick only had a 1/3 chance. Where did the remaining 2/3 go?",
    options: [
      { id: "a", label: "33.3% (no change)" },
      { id: "b", label: "50% (two doors left)" },
      { id: "c", label: "66.7% (double the odds)" },
      { id: "d", label: "75%" },
    ],
    correctId: "c",
    explanation:
      "When you first picked Door A, the probability the prize was behind the other two doors was 2/3. Because the host knowingly eliminates an empty door, Door B inherits the entire 2/3 (66.7%) probability.",
  },
  {
    id: "birthday-paradox",
    week: "Week 10",
    category: "Combinatorics",
    question:
      "How many people do you need in a lab conference room before there is more than a 50% chance that at least two share the same birthday?",
    hint: "Count pairs of people instead of comparing everyone only to yourself.",
    options: [
      { id: "a", label: "23 people" },
      { id: "b", label: "75 people" },
      { id: "c", label: "183 people" },
      { id: "d", label: "250 people" },
    ],
    correctId: "a",
    explanation:
      "With just 23 people, there are 23 × 22 / 2 = 253 distinct pairs. Each pair has a 364/365 chance of missing, and (364/365)^253 ≈ 49.3%—leaving a 50.7% chance of a match.",
  },
];

// Simple interactive 8x8 chess board: White to move & mate in 1 (Rd8#)
const INITIAL_BOARD: Record<string, { piece: string; color: "w" | "b" }> = {
  g8: { piece: "♚", color: "b" },
  f7: { piece: "♟", color: "b" },
  g7: { piece: "♟", color: "b" },
  h7: { piece: "♟", color: "b" },
  d2: { piece: "♖", color: "w" },
  g1: { piece: "♔", color: "w" },
  f2: { piece: "♙", color: "w" },
  g2: { piece: "♙", color: "w" },
  h2: { piece: "♙", color: "w" },
};

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

export default function ArenaPage() {
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);

  // Chess tactic state
  const [board, setBoard] = useState(INITIAL_BOARD);
  const [selectedSq, setSelectedSq] = useState<string | null>(null);
  const [chessStatus, setChessStatus] = useState<
    "idle" | "solved" | "wrong"
  >("idle");

  const riddle = RIDDLES[riddleIdx];
  const isRiddleAnswered = selectedOpt !== null;
  const isRiddleCorrect = selectedOpt === riddle.correctId;

  const handleSelectOption = (optId: string) => {
    if (isRiddleAnswered) return;
    setSelectedOpt(optId);
    if (optId === riddle.correctId) {
      setSolvedCount((c) => c + 1);
    }
  };

  const switchRiddle = (idx: number) => {
    setRiddleIdx(idx);
    setSelectedOpt(null);
    setShowHint(false);
  };

  const handleSquareClick = (sq: string) => {
    if (chessStatus === "solved") return;
    const occupant = board[sq];

    if (!selectedSq) {
      if (occupant && occupant.color === "w") {
        setSelectedSq(sq);
        setChessStatus("idle");
      }
      return;
    }

    if (sq === selectedSq) {
      setSelectedSq(null);
      return;
    }

    // Winning tactic: Rook from d2 to d8 (Back-rank checkmate!)
    if (selectedSq === "d2" && sq === "d8") {
      setBoard((prev) => {
        const next = { ...prev };
        delete next.d2;
        next.d8 = { piece: "♖", color: "w" };
        return next;
      });
      setSelectedSq(null);
      setChessStatus("solved");
      setSolvedCount((c) => c + 1);
      return;
    }

    if (occupant && occupant.color === "w") {
      setSelectedSq(sq);
      setChessStatus("idle");
      return;
    }

    setSelectedSq(null);
    setChessStatus("wrong");
  };

  const resetChess = () => {
    setBoard(INITIAL_BOARD);
    setSelectedSq(null);
    setChessStatus("idle");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Lab
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Weekly Logic Arena
          </h1>
          <p className="max-w-xl text-sm text-slate-400">
            Train sharp intuition with a playable chess tactic and rotating
            probability data riddles.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#F5A623]/30 bg-[#F5A623]/10 px-4 py-2 text-xs font-semibold text-[#F5A623]">
          <Flame className="h-4 w-4" />
          Session Wins: {solvedCount}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chess Tactic Module */}
        <section className="lab-card flex flex-col p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4 text-[#FF5442]" />
              <h2 className="text-lg font-bold text-white">
                Chess Tactic #W12
              </h2>
            </div>
            <button
              type="button"
              onClick={resetChess}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
          <p className="mb-4 text-xs text-slate-400">
            White to move: find the forcing <strong className="text-white">mate in 1</strong>.
            Click your Rook on <span className="font-mono text-[#38BDF8]">d2</span> and move it to the winning square.
          </p>

          <div className="mx-auto grid w-full max-w-[340px] grid-cols-8 overflow-hidden rounded-xl border border-white/15">
            {RANKS.map((rank, rIdx) =>
              FILES.map((file, fIdx) => {
                const sq = `${file}${rank}`;
                const isDark = (rIdx + fIdx) % 2 === 1;
                const cell = board[sq];
                const isSelected = selectedSq === sq;
                const isTarget = chessStatus === "solved" && sq === "d8";
                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => handleSquareClick(sq)}
                    aria-label={`Square ${sq}${cell ? ` ${cell.piece}` : ""}`}
                    className={`relative flex aspect-square items-center justify-center text-2xl transition sm:text-[1.75rem] ${
                      isSelected
                        ? "bg-[#38BDF8]/40"
                        : isTarget
                        ? "bg-[#F5A623]/40"
                        : isDark
                        ? "bg-[#19202e]"
                        : "bg-[#263044]"
                    } hover:brightness-110`}
                  >
                    {cell && (
                      <span
                        className={
                          cell.color === "w"
                            ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                            : "text-[#0B0D12] drop-shadow-[0_0_2px_rgba(255,255,255,0.45)]"
                        }
                      >
                        {cell.piece}
                      </span>
                    )}
                    {fIdx === 0 && (
                      <span className="pointer-events-none absolute left-0.5 top-0.5 text-[8px] font-mono text-slate-400/70">
                        {rank}
                      </span>
                    )}
                    {rIdx === 7 && (
                      <span className="pointer-events-none absolute bottom-0 right-1 text-[8px] font-mono text-slate-400/70">
                        {file}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#0B0D12]/65 p-3 text-xs">
            {chessStatus === "solved" && (
              <p className="flex items-start gap-2 text-[#38BDF8]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong className="text-white">Rd8# — Checkmate!</strong> Black’s
                  king is trapped behind its own pawns on f7, g7, and h7.
                </span>
              </p>
            )}
            {chessStatus === "wrong" && (
              <p className="flex items-start gap-2 text-[#FF5442]">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Not quite mate! Look up the open d-file at Black’s back rank.
                </span>
              </p>
            )}
            {chessStatus === "idle" && (
              <p className="text-slate-400">
                {selectedSq
                  ? `Selected ${selectedSq} — tap your destination square.`
                  : "Tip: Black’s king has zero escape squares on the 7th rank."}
              </p>
            )}
          </div>
        </section>

        {/* Data Riddle Module */}
        <section className="lab-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#F5A623]" />
                <h2 className="text-lg font-bold text-white">
                  Data &amp; Probability Riddles
                </h2>
              </div>

              <div className="flex gap-1.5">
                {RIDDLES.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => switchRiddle(i)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      i === riddleIdx
                        ? "border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]"
                        : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                    }`}
                  >
                    {r.week}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3 flex items-center gap-2 text-xs">
              <span className="font-mono text-[#F5A623]">{riddle.week}</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">{riddle.category}</span>
            </div>

            <p className="text-base font-medium leading-relaxed text-white sm:text-lg">
              {riddle.question}
            </p>

            {/* Options */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {riddle.options.map((opt) => {
                const chosen = selectedOpt === opt.id;
                const correct = opt.id === riddle.correctId;
                let styleClass =
                  "border-white/10 bg-[#0B0D12]/65 text-slate-200 hover:border-[#38BDF8]/40 hover:bg-white/5";

                if (isRiddleAnswered) {
                  if (correct) {
                    styleClass =
                      "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-white";
                  } else if (chosen) {
                    styleClass =
                      "border-[#FF5442]/60 bg-[#FF5442]/15 text-white";
                  } else {
                    styleClass =
                      "border-white/5 bg-[#0B0D12]/40 text-slate-500";
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${styleClass}`}
                  >
                    <span>
                      <span className="mr-2 font-mono uppercase text-slate-400">
                        {opt.id}.
                      </span>
                      {opt.label}
                    </span>
                    {isRiddleAnswered && correct && (
                      <CheckCircle2 className="h-4 w-4 text-[#38BDF8]" />
                    )}
                    {isRiddleAnswered && chosen && !correct && (
                      <XCircle className="h-4 w-4 text-[#FF5442]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Hint / Explanation */}
            <div className="mt-5">
              {!isRiddleAnswered ? (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="text-xs font-medium text-[#F5A623] transition hover:underline"
                >
                  {showHint ? "Hide Hint" : "Need a hint?"}
                </button>
              ) : (
                <div
                  className={`rounded-xl border p-4 text-sm leading-relaxed ${
                    isRiddleCorrect
                      ? "border-[#38BDF8]/30 bg-[#38BDF8]/10 text-slate-200"
                      : "border-[#FF5442]/30 bg-[#FF5442]/10 text-slate-200"
                  }`}
                >
                  <p className="mb-1 font-bold text-white">
                    {isRiddleCorrect ? "Spot on!" : "Tricky one — here’s why:"}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {riddle.explanation}
                  </p>
                </div>
              )}

              {showHint && !isRiddleAnswered && (
                <p className="mt-2 rounded-xl border border-[#F5A623]/25 bg-[#F5A623]/10 p-3 text-xs text-slate-200">
                  {riddle.hint}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
            <span>New challenges drop every Monday on @CogitoiQ</span>
            {riddleIdx < RIDDLES.length - 1 && (
              <button
                type="button"
                onClick={() => switchRiddle(riddleIdx + 1)}
                className="font-semibold text-[#38BDF8] hover:underline"
              >
                Next Riddle →
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
