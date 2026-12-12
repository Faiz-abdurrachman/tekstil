"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { Home, Loader2, Monitor, Rotate3d, Ruler, Store } from "lucide-react";
import { DemoPhoneFrame } from "@/components/DemoPhoneFrame";
import { KawungCornerWatermark } from "@/components/ui/BatikOrnaments";
import {
  DEFAULT_DEMO_STAGE_VARIANT,
  DEMO_DOCK_ROUTES,
  DEMO_VIEWPORT_STORAGE_KEY,
  isDemoViewportExcludedPath,
  isSafeInternalRoute,
  resolveDemoRouteMeta,
  resolveInitialDemoMode,
  resolveStageVariant,
  stripDemoModeParam,
  stripStageParam,
  type DemoRouteId,
  type DemoStageVariant,
  type DemoViewportMode,
} from "@/lib/demo-viewport";

interface DemoViewportContextValue {
  mode: DemoViewportMode;
  canToggle: boolean;
  isInsideIframe: boolean;
  openMobileMode: () => void;
  openDesktopMode: () => void;
}

const DemoViewportContext = createContext<DemoViewportContextValue>({
  mode: "desktop",
  canToggle: false,
  isInsideIframe: false,
  openMobileMode: () => {},
  openDesktopMode: () => {},
});

export function useDemoViewport(): DemoViewportContextValue {
  return useContext(DemoViewportContext);
}

const STAGE_BACKGROUND: Record<DemoStageVariant, string> = {
  mori: "bg-[#F7F2EA]",
  galeri: "bg-[#F5EFE6]",
  atelier: "bg-[#F6F0E6]",
  arsip: "bg-[#F4EEE4]",
  studio: "bg-[#EFE7DB]",
};

const DOCK_ICONS: Record<DemoRouteId, React.ComponentType<{ className?: string }>> = {
  koleksi: Home,
  reka: Rotate3d,
  jahit: Ruler,
  pasar: Store,
  unggah: Store,
  studi: Store,
};

const STAGE_STYLE = {
  "--phone-w": "clamp(360px, 31vw, 390px)",
  "--phone-h": "min(calc(clamp(360px, 31vw, 390px) / 0.48), calc(100dvh - 134px))",
} as React.CSSProperties;

function StageDecor({ variant, step }: { variant: DemoStageVariant; step: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_12%,rgba(255,253,249,0.9),transparent_70%),radial-gradient(50%_45%_at_50%_100%,rgba(197,160,89,0.16),transparent_72%)]" />

      {variant === "galeri" && (
        <>
          <div className="absolute top-[78px] right-8 left-8 h-px bg-[#C5A059]/25" />
          <div className="absolute right-8 bottom-[78px] left-8 h-px bg-[#C5A059]/25" />
          <div className="absolute top-[66px] left-8 h-[26px] w-[26px] rounded-tl-lg border-t border-l border-[#C5A059]/45" />
          <div className="absolute top-[66px] right-8 h-[26px] w-[26px] rounded-tr-lg border-t border-r border-[#C5A059]/45" />
          <div className="absolute bottom-[66px] left-8 h-[26px] w-[26px] rounded-bl-lg border-b border-l border-[#C5A059]/45" />
          <div className="absolute right-8 bottom-[66px] h-[26px] w-[26px] rounded-br-lg border-b border-r border-[#C5A059]/45" />
        </>
      )}

      {variant === "atelier" && (
        <>
          <KawungCornerWatermark
            className="absolute top-12 -left-24 h-[26rem] w-[26rem]"
            opacity={0.16}
          />
          <KawungCornerWatermark
            className="absolute -right-24 bottom-10 h-[26rem] w-[26rem] rotate-180"
            opacity={0.14}
          />
        </>
      )}

      {variant === "arsip" && (
        <span className="font-editorial absolute top-1/2 left-6 -translate-y-1/2 text-[11rem] leading-none font-semibold text-[#C5A059]/15 select-none">
          {step}
        </span>
      )}

      {variant === "studio" && (
        <>
          <div className="absolute top-1/2 left-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,253,249,0.98),rgba(240,232,220,0.55)_55%,transparent_76%)] blur-2xl" />
          <div className="absolute bottom-[13%] left-1/2 h-10 w-[min(70vw,460px)] -translate-x-1/2 rounded-[50%] bg-[#8B4A1E]/12 blur-2xl" />
        </>
      )}
    </div>
  );
}

export function DemoViewportShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [isDesktopWidth, setIsDesktopWidth] = useState(false);
  const [isInsideIframe, setIsInsideIframe] = useState(false);
  const [mode, setMode] = useState<DemoViewportMode>("desktop");
  const [stageVariant, setStageVariant] = useState<DemoStageVariant>(DEFAULT_DEMO_STAGE_VARIANT);

  // URL loaded into the phone iframe, kept in sync with the dock navigation
  const [iframeSrc, setIframeSrc] = useState<string>("/");
  // Live route synced from the iframe via same-origin postMessage
  const [syncedPath, setSyncedPath] = useState<string>("/");
  const [iframeLoading, setIframeLoading] = useState(true);

  const isExcluded = isDemoViewportExcludedPath(pathname);

  // 1. Hydrate viewport dimensions, iframe guard, and initial mode safely (0 hydration mismatch)
  useEffect(() => {
    const inside = window.self !== window.top;
    const desktopNow = window.innerWidth >= 768;
    setIsInsideIframe(inside);
    setIsDesktopWidth(desktopNow);
    setMounted(true);

    if (inside) {
      document.documentElement.classList.add("sanggit-mobile-frame");
      return () => {
        document.documentElement.classList.remove("sanggit-mobile-frame");
      };
    }

    const search = window.location.search || "";
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    setStageVariant(resolveStageVariant(params.get("stage")));

    const cleanPath = stripStageParam(stripDemoModeParam(pathname, search));
    let savedMode: string | null = null;
    try {
      savedMode = window.sessionStorage.getItem(DEMO_VIEWPORT_STORAGE_KEY);
    } catch {
      savedMode = null;
    }

    const nextMode = resolveInitialDemoMode({
      pathname,
      search,
      savedMode,
      isDesktopWidth: desktopNow,
      isInsideIframe: inside,
    });

    if (nextMode === "mobile") {
      setIframeLoading(true);
      setIframeSrc(cleanPath);
      setSyncedPath(cleanPath);
      setMode("mobile");
      try {
        window.sessionStorage.setItem(DEMO_VIEWPORT_STORAGE_KEY, "mobile");
      } catch {
        // Ignore storage restrictions
      }
    } else {
      setMode("desktop");
      const modeParam = params.get("mode");
      if (modeParam === "desktop") {
        try {
          window.sessionStorage.setItem(DEMO_VIEWPORT_STORAGE_KEY, "desktop");
        } catch {
          // Ignore
        }
      }
    }

    const onResize = () => {
      setIsDesktopWidth(window.innerWidth >= 768);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [pathname]);

  // 2. Inside iframe: report route transitions back to parent so Desktop switch preserves current page
  useEffect(() => {
    if (!mounted || !isInsideIframe) return;
    const notifyParent = () => {
      try {
        const current = stripDemoModeParam(window.location.pathname, window.location.search);
        window.parent.postMessage(
          { type: "sanggit:route", path: current },
          window.location.origin
        );
      } catch {
        // Ignore
      }
    };
    notifyParent();
    window.addEventListener("popstate", notifyParent);
    return () => window.removeEventListener("popstate", notifyParent);
  }, [mounted, isInsideIframe, pathname]);

  // 3. Parent: receive live route sync from the portrait mobile viewport
  useEffect(() => {
    if (!mounted || isInsideIframe || mode !== "mobile") return;

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; path?: unknown } | null;
      if (!data || data.type !== "sanggit:route") return;
      if (!isSafeInternalRoute(data.path)) return;

      const clean = stripDemoModeParam(
        data.path.split("?")[0] || "/",
        data.path.includes("?") ? `?${data.path.split("?").slice(1).join("?")}` : ""
      );

      // Always exit portrait wrapper if navigating to fullscreen keynote /presentasi
      if (isDemoViewportExcludedPath(clean)) {
        setMode("desktop");
        router.push(clean);
        return;
      }

      setSyncedPath(clean);
      setIframeLoading(false);
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mounted, isInsideIframe, mode, router]);

  useEffect(() => {
    if (!iframeLoading) return;
    const timer = window.setTimeout(() => setIframeLoading(false), 3000);
    return () => window.clearTimeout(timer);
  }, [iframeLoading]);

  const isMobileStageActive =
    mounted && !isInsideIframe && isDesktopWidth && !isExcluded && mode === "mobile";
  const canToggle = mounted && !isInsideIframe && isDesktopWidth && !isExcluded;

  const openMobileMode = useCallback(() => {
    if (typeof window === "undefined") return;
    const cleanPath = stripStageParam(stripDemoModeParam(window.location.pathname, window.location.search));
    setIframeLoading(true);
    setIframeSrc(cleanPath);
    setSyncedPath(cleanPath);
    setMode("mobile");
    try {
      window.sessionStorage.setItem(DEMO_VIEWPORT_STORAGE_KEY, "mobile");
    } catch {
      // Ignore
    }
  }, []);

  const openDesktopMode = useCallback(() => {
    setMode("desktop");
    try {
      window.sessionStorage.setItem(DEMO_VIEWPORT_STORAGE_KEY, "desktop");
    } catch {
      // Ignore
    }
    if (typeof window !== "undefined") {
      const target = isSafeInternalRoute(syncedPath)
        ? syncedPath
        : stripDemoModeParam(window.location.pathname, window.location.search);
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (currentFull !== target) {
        router.replace(target);
      }
    }
  }, [router, syncedPath]);

  const navigatePhoneTo = useCallback(
    (href: string) => {
      if (!isSafeInternalRoute(href)) return;
      if (href === syncedPath && !iframeLoading) return;
      setSyncedPath(href);
      setIframeLoading(true);
      try {
        const win = iframeRef.current?.contentWindow;
        if (win) {
          win.location.assign(href);
          return;
        }
      } catch {
        // Fallback to React src prop update
      }
      setIframeSrc(href);
    },
    [syncedPath, iframeLoading]
  );

  const contextValue = useMemo<DemoViewportContextValue>(
    () => ({
      mode,
      canToggle,
      isInsideIframe,
      openMobileMode,
      openDesktopMode,
    }),
    [mode, canToggle, isInsideIframe, openMobileMode, openDesktopMode]
  );

  const routeMeta = resolveDemoRouteMeta(syncedPath);

  return (
    <DemoViewportContext.Provider value={contextValue}>
      {isMobileStageActive ? (
        <div
          className={`relative flex h-[100dvh] w-full flex-col overflow-hidden ${STAGE_BACKGROUND[stageVariant]}`}
          style={STAGE_STYLE}
          data-demo-stage="mobile"
          data-stage-variant={stageVariant}
        >
          <StageDecor variant={stageVariant} step={routeMeta.step} />

          {/* Context header above the device */}
          <header className="relative z-10 mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between gap-3 px-4 pt-2.5 pb-1 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C5A059]/45 bg-[#FFFDF9]">
                <img
                  src="/brand/sanggit-mark.png"
                  alt=""
                  className="h-5 w-5 object-contain"
                />
              </span>
              <div className="min-w-0">
                <p className="font-editorial truncate text-base leading-none font-semibold text-[#1D1612]">
                  SANGGIT
                </p>
                <p className="font-mono-num mt-1 flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#847467] uppercase">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#1E6B47]" />
                  Demo langsung
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="jelly-badge-sogan font-mono-num hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase sm:inline-flex">
                {routeMeta.step} · {routeMeta.label}
              </span>
              <button
                type="button"
                onClick={openDesktopMode}
                data-testid="switch-to-desktop-btn"
                title="Pindah ke tampilan desktop"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#C5A059]/45 bg-[#FFFDF9]/92 px-3.5 text-xs font-semibold text-[#1D1612] shadow-[0_8px_24px_-10px_rgba(29,22,18,0.2)] transition-all hover:border-[#8B4A1E] hover:bg-white hover:text-[#1B3654]"
              >
                <Monitor className="h-3.5 w-3.5 text-[#8B4A1E]" />
                <span>Tampilan desktop</span>
              </button>
            </div>
          </header>

          {/* Centered smartphone showing the real, interactive site */}
          <main className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center px-3 py-1">
            <DemoPhoneFrame>
              <iframe
                ref={iframeRef}
                src={iframeSrc}
                onLoad={() => setIframeLoading(false)}
                title="SANGGIT tampilan HP"
                className="h-full w-full border-0 bg-[#FAF6F0]"
                allow="clipboard-write"
              />
              {iframeLoading && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#FAF6F0]/92">
                  <Loader2 className="h-5 w-5 animate-spin text-[#8B4A1E]" />
                  <span className="font-mono-num text-[11px] font-semibold text-[#5C4E44]">
                    Memuat tampilan...
                  </span>
                </div>
              )}
            </DemoPhoneFrame>
          </main>

          {/* Bottom navigation dock driving the live iframe */}
          <div className="relative z-10 flex w-full shrink-0 justify-center px-3 pt-1 pb-2.5">
            <nav
              aria-label="Navigasi demo SANGGIT"
              className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#C5A059]/35 bg-[#FFFDF9]/88 p-1 shadow-[0_10px_28px_-16px_rgba(29,22,18,0.3)] backdrop-blur-md"
            >
              {DEMO_DOCK_ROUTES.map((item) => {
                const Icon = DOCK_ICONS[item.id];
                const active = routeMeta.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigatePhoneTo(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-semibold transition-colors ${
                      active
                        ? "bg-[#1B3654] text-[#FAF6F0] shadow-[0_6px_16px_-8px_rgba(27,54,84,0.7)]"
                        : "text-[#5C4E44] hover:bg-[#F3ECE2] hover:text-[#1D1612]"
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? "text-[#E6C98C]" : "text-[#8B4A1E]"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      ) : (
        children
      )}
    </DemoViewportContext.Provider>
  );
}
