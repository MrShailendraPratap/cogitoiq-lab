"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Download, Menu, X, Check } from "lucide-react";
import { usePWA } from "./PWAProvider";

const NAV_LINKS = [
  { href: "/#sandbox", label: "Lab Sandbox", match: "/" },
  { href: "/shorts/gravity-well", label: "Shorts Apps", match: "/shorts" },
  { href: "/arena", label: "Logic Arena", match: "/arena" },
  { href: "/data-vault", label: "Data Vault", match: "/data-vault" },
];

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { isInstalled, promptInstall } = usePWA();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (match: string) => {
    if (match === "/") return pathname === "/";
    return pathname.startsWith(match);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0B0D12]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + Chibi Mascot Badge */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="CogitoiQ Lab Home"
        >
          <span className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#FF5442]/40 bg-[#161A23] transition group-hover:border-[#FF5442]">
            <Image
              src="/icons/mascot.png"
              alt="CogitoiQ chibi scientist mascot with red-framed glasses"
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
            />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight text-white sm:text-base">
              CogitoiQ <span className="text-[#FF5442]">Lab</span>
            </span>
            <span className="hidden text-[10px] font-medium tracking-wider text-slate-400 uppercase sm:block">
              Curiosity Hub
            </span>
          </div>
        </Link>

        {/* Center: Desktop Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#161A23]/60 p-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.match);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition lg:text-sm ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Socials + Install App */}
        <div className="flex items-center gap-2">
          <a
            href="https://www.youtube.com/@CogitoiQ"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CogitoiQ on YouTube"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#161A23]/70 text-slate-300 transition hover:border-[#FF5442]/50 hover:text-[#FF5442] sm:flex"
          >
            <YouTubeIcon className="h-4 w-4" />
          </a>

          <a
            href="https://github.com/MrShailendraPratap"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Shailendra Pratap on GitHub"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#161A23]/70 text-slate-300 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8] sm:flex"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <button
            id="navbar-install-pwa"
            type="button"
            onClick={promptInstall}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FF5442] px-3 text-xs font-semibold text-white transition hover:bg-[#ff6555] sm:px-3.5"
          >
            {isInstalled ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Installed</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                <span>Install App</span>
              </>
            )}
          </button>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#161A23]/70 text-slate-200 transition hover:bg-white/10 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#0B0D12]/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.match);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    active
                      ? "border border-white/10 bg-[#161A23] text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
            <a
              href="https://www.youtube.com/@CogitoiQ"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#161A23] px-3 py-2 text-xs font-medium text-slate-200"
            >
              <YouTubeIcon className="h-4 w-4 text-[#FF5442]" />
              YouTube
            </a>
            <a
              href="https://github.com/MrShailendraPratap"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#161A23] px-3 py-2 text-xs font-medium text-slate-200"
            >
              <GitHubIcon className="h-4 w-4 text-[#38BDF8]" />
              GitHub
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
