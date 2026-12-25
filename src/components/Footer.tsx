"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Download, Check, ExternalLink, MessageSquare } from "lucide-react";
import { usePWA } from "./PWAProvider";

export function Footer() {
  const { isInstalled, promptInstall } = usePWA();

  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0B0D12]/90">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="space-y-4 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#FF5442]/40 bg-[#161A23]">
                <Image
                  src="/icons/mascot.png"
                  alt="CogitoiQ Lab mascot"
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="text-base font-bold tracking-tight text-white">
                CogitoiQ <span className="text-[#FF5442]">Lab</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              An interactive curiosity playground turning CogitoiQ YouTube
              Shorts into playable physics, biology, probability, and data
              analytics experiments.
            </p>
            <button
              id="footer-install-pwa"
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#161A23] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#38BDF8]/50 hover:bg-[#1e2431]"
            >
              {isInstalled ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#38BDF8]" />
                  Lab App Installed
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5 text-[#FF5442]" />
                  Install Lab App (PWA)
                </>
              )}
            </button>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#sandbox"
                  className="text-slate-300 transition hover:text-[#38BDF8]"
                >
                  Lab Sandbox
                </Link>
              </li>
              <li>
                <Link
                  href="/shorts/gravity-well"
                  className="text-slate-300 transition hover:text-[#38BDF8]"
                >
                  Gravity Well Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/shorts/octopus-camouflage"
                  className="text-slate-300 transition hover:text-[#38BDF8]"
                >
                  Octopus Camouflage
                </Link>
              </li>
              <li>
                <Link
                  href="/shorts/monte-carlo"
                  className="text-slate-300 transition hover:text-[#38BDF8]"
                >
                  Monte Carlo Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/arena"
                  className="text-slate-300 transition hover:text-[#38BDF8]"
                >
                  Weekly Logic Arena
                </Link>
              </li>
              <li>
                <Link
                  href="/data-vault"
                  className="text-slate-300 transition hover:text-[#38BDF8]"
                >
                  The Data Vault
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Links */}
          <div className="md:col-span-3">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Connect
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://www.youtube.com/@CogitoiQ"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-slate-300 transition hover:text-[#FF5442]"
                >
                  YouTube <span className="text-slate-500">@CogitoiQ</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/MrShailendraPratap"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-slate-300 transition hover:text-[#38BDF8]"
                >
                  GitHub{" "}
                  <span className="text-slate-500">MrShailendraPratap</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <MessageSquare className="h-3.5 w-3.5 text-[#F5A623]" />
                  Discord <span className="text-slate-500">pratapiq</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © 2026 CogitoiQ Lab • Built by Shailendra Pratap | Deployed on Vercel
          </p>
          <p className="text-slate-500">Science • Space • Tech • Data</p>
        </div>
      </div>
    </footer>
  );
}
