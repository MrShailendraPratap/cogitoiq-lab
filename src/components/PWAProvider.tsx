"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Check, Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

interface PWAContextValue {
  canInstall: boolean;
  isInstalled: boolean;
  promptInstall: () => Promise<void>;
}

const PWAContext = createContext<PWAContextValue>({
  canInstall: false,
  isInstalled: false,
  promptInstall: async () => undefined,
});

export function usePWA() {
  return useContext(PWAContext);
}

export function PWAProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect standalone installed mode cleanly without synchronous setState in effect
    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const updateStandalone = () => {
      const standalone =
        mediaQuery.matches ||
        // @ts-expect-error Safari iOS standalone flag
        window.navigator.standalone === true;
      setIsInstalled(standalone);
    };
    const raf = window.requestAnimationFrame(updateStandalone);
    mediaQuery.addEventListener("change", updateStandalone);

    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          // Silently ignore SW errors in unsupported dev contexts
        });
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.cancelAnimationFrame(raf);
      mediaQuery.removeEventListener("change", updateStandalone);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  }, [deferredPrompt]);

  return (
    <PWAContext.Provider
      value={{
        canInstall: Boolean(deferredPrompt),
        isInstalled,
        promptInstall,
      }}
    >
      {children}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="lab-card relative w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close install instructions"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5442]/15 text-[#FF5442]">
                {isInstalled ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <Download className="h-5 w-5" />
                )}
              </div>
              <div>
                <h2
                  id="pwa-guide-title"
                  className="text-base font-bold text-white"
                >
                  {isInstalled
                    ? "CogitoiQ Lab Is Installed"
                    : "Install CogitoiQ Lab"}
                </h2>
                <p className="text-xs text-slate-400">
                  Offline-ready Progressive Web App
                </p>
              </div>
            </div>

            {isInstalled ? (
              <p className="text-sm leading-relaxed text-slate-300">
                You are already running CogitoiQ Lab in standalone app mode. All
                interactive labs remain available directly from your home screen
                or app drawer.
              </p>
            ) : (
              <div className="space-y-3 text-sm leading-relaxed text-slate-300">
                <p>
                  To add CogitoiQ Lab to your device for full-screen standalone
                  access:
                </p>
                <ul className="space-y-2 rounded-xl border border-white/10 bg-[#0B0D12]/60 p-3.5 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 font-bold text-[#38BDF8]">
                      Android / Chrome:
                    </span>
                    <span>
                      Tap the browser menu (⋮) and choose{" "}
                      <strong className="text-white">Install app</strong> or{" "}
                      <strong className="text-white">Add to Home screen</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 flex items-center gap-1 font-bold text-[#F5A623]">
                      <Share className="h-3 w-3" /> iOS Safari:
                    </span>
                    <span>
                      Tap <strong className="text-white">Share</strong> then{" "}
                      <strong className="text-white">Add to Home Screen</strong>.
                    </span>
                  </li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#FF5442] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff6656]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </PWAContext.Provider>
  );
}
