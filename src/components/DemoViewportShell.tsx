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
import QRCode from "qrcode";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Monitor,
  PanelRightClose,
  PanelRightOpen,
  Presentation,
  RotateCw,
  Smartphone,
} from "lucide-react";
import { BatikTumpalTrim, KawungCornerWatermark } from "@/components/ui/BatikOrnaments";
import {
  DEMO_QUICK_ROUTES,
  DEMO_VIEWPORT_STORAGE_KEY,
  describeDemoRoute,
  isDemoViewportExcludedPath,
  isSafeInternalRoute,
  matchQuickRouteId,
  resolveInitialDemoMode,
  stripDemoModeParam,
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

const PRODUCTION_FALLBACK_ORIGIN = "https://sanggit-wukirsari.vercel.app";

function getPublicShareOrigin(): string {
  if (typeof window === "undefined") return PRODUCTION_FALLBACK_ORIGIN;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0") {
    return PRODUCTION_FALLBACK_ORIGIN;
  }
  return window.location.origin;
}

export function DemoViewportShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [isDesktopWidth, setIsDesktopWidth] = useState(false);
  const [isInsideIframe, setIsInsideIframe] = useState(false);
  const [mode, setMode] = useState<DemoViewportMode>("desktop");

  // Initial URL loaded into the phone iframe when Mode HP opens
  const [initialIframeSrc, setInitialIframeSrc] = useState<string>("/");
  // Live route synced from the iframe via same-origin postMessage
  const [syncedPath, setSyncedPath] = useState<string>("/");
  const [showCompanion, setShowCompanion] = useState(true);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const isExcluded = isDemoViewportExcludedPath(pathname);

  // 1. Hydrate viewport dimensions, iframe detection, and initial demo mode cleanly (zero SSR mismatch)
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
    const cleanPath = stripDemoModeParam(pathname, search);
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
      setInitialIframeSrc(cleanPath);
      setSyncedPath(cleanPath);
      setMode("mobile");
      try {
        window.sessionStorage.setItem(DEMO_VIEWPORT_STORAGE_KEY, "mobile");
      } catch {
        // Ignore private browsing storage restrictions
      }
    } else {
      setMode("desktop");
      const params = new URLSearchParams(search);
      if (params.get("mode") === "desktop") {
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

  // 2. Inside iframe: notify parent shell on every Next.js route transition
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
        // Ignore cross-origin edge cases
      }
    };
    notifyParent();
    window.addEventListener("popstate", notifyParent);
    return () => window.removeEventListener("popstate", notifyParent);
  }, [mounted, isInsideIframe, pathname]);

  // 3. Parent shell: receive live route sync from phone iframe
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

      // If user clicks /presentasi inside the phone, automatically exit to fullscreen deck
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

  const isMobileStageActive = mounted && !isInsideIframe && isDesktopWidth && !isExcluded && mode === "mobile";
  const canToggle = mounted && !isInsideIframe && isDesktopWidth && !isExcluded;

  // 4. Generate dynamic Judge QR Code whenever syncedPath changes in Mode HP
  const publicLiveUrl = useMemo(() => {
    const origin = mounted ? getPublicShareOrigin() : PRODUCTION_FALLBACK_ORIGIN;
    return `${origin}${syncedPath}`;
  }, [mounted, syncedPath]);

  useEffect(() => {
    if (!isMobileStageActive) return;
    let active = true;
    QRCode.toDataURL(publicLiveUrl, {
      width: 340,
      margin: 1,
      color: {
        dark: "#1D1612",
        light: "#FFFDF9",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [isMobileStageActive, publicLiveUrl]);

  useEffect(() => {
    if (!iframeLoading) return;
    const timer = window.setTimeout(() => setIframeLoading(false), 3200);
    return () => window.clearTimeout(timer);
  }, [iframeLoading]);

  const openMobileMode = useCallback(() => {
    if (typeof window === "undefined") return;
    const cleanPath = stripDemoModeParam(window.location.pathname, window.location.search);
    setIframeLoading(true);
    setInitialIframeSrc(cleanPath);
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

  const navigatePhoneTo = useCallback((href: string) => {
    if (!isSafeInternalRoute(href)) return;
    setIframeLoading(true);
    setSyncedPath(href);
    try {
      const win = iframeRef.current?.contentWindow;
      if (win) {
        win.location.assign(href);
        return;
      }
    } catch {
      // Fallback to updating src prop
    }
    setInitialIframeSrc(href);
  }, []);

  const handlePhoneBack = useCallback(() => {
    try {
      iframeRef.current?.contentWindow?.history.back();
    } catch {
      // Ignore
    }
  }, []);

  const handlePhoneReload = useCallback(() => {
    setIframeLoading(true);
    try {
      iframeRef.current?.contentWindow?.location.reload();
    } catch {
      // Ignore
    }
  }, []);

  const handleCopyUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(publicLiveUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard denial
    }
  }, [publicLiveUrl]);

  const handleGoToSlides = useCallback(() => {
    setMode("desktop");
    router.push("/presentasi");
  }, [router]);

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

  const activeQuickId = matchQuickRouteId(syncedPath);
  const routeMeta = describeDemoRoute(syncedPath);

  return (
    <DemoViewportContext.Provider value={contextValue}>
      {isMobileStageActive ? (
        <div
          className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#FAF6F0] text-[#1D1612]"
          data-demo-stage="mobile"
        >
          {/* Ambient Batik Craft Backdrop */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <KawungCornerWatermark
              className="absolute -right-14 -bottom-14 h-96 w-96"
              opacity={0.14}
            />
            <KawungCornerWatermark
              className="absolute -top-16 -left-16 h-80 w-80 rotate-180"
              opacity={0.1}
            />
          </div>

          {/* Sleek Projector-Safe Top Demo Switcher Bar */}
          <header className="relative z-20 shrink-0 border-b border-[#C5A059]/35 bg-[#FCF9F4]/95 backdrop-blur-md">
            <BatikTumpalTrim height={5} />
            <div className="mx-auto flex h-12 max-w-[1380px] items-center justify-between gap-3 px-4 lg:px-6">
              {/* Brand + Active Mode Badge */}
              <div className="flex shrink-0 items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#C5A059]/45 bg-[#FFFDF9] p-0.5">
                  <img
                    src="/brand/sanggit-mark.png"
                    alt="Logo SANGGIT"
                    className="h-5 w-5 object-contain"
                  />
                </div>
                <span className="font-editorial text-lg font-bold tracking-[0.04em] text-[#1D1612]">
                  SANGGIT
                </span>
                <span className="hidden rounded-full border border-[#C5A059]/40 bg-[#F4ECE0] px-2.5 py-0.5 font-mono-num text-[10px] font-semibold text-[#8B4A1E] xl:inline-flex">
                  Mobile-First · 390px
                </span>
              </div>

              {/* Instant Demo Route Pills */}
              <nav
                aria-label="Navigasi cepat demo HP"
                className="flex items-center gap-1 overflow-x-auto rounded-full border border-[#C5A059]/30 bg-[#F3ECE1]/85 p-1"
              >
                {DEMO_QUICK_ROUTES.map((item) => {
                  const active = activeQuickId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigatePhoneTo(item.href)}
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all ${
                        active
                          ? "bg-[#1B3654] text-[#FAF6F0] shadow-xs"
                          : "text-[#5C4E44] hover:bg-[#FFFDF9] hover:text-[#1D1612]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Right Controls: Mode HP <-> Desktop Switcher + Companion Toggle + Slide */}
              <div className="flex shrink-0 items-center gap-2">
                <div
                  role="group"
                  aria-label="Pilih tampilan layar"
                  className="inline-flex items-center rounded-full border border-[#C5A059]/40 bg-[#F3ECE1] p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed="true"
                    className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#1B3654] px-3 text-[11px] font-semibold text-[#FAF6F0]"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Mode HP</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed="false"
                    onClick={openDesktopMode}
                    data-testid="switch-to-desktop-btn"
                    className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold text-[#5C4E44] transition-colors hover:text-[#1D1612]"
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>Desktop</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCompanion((v) => !v)}
                  title={showCompanion ? "Sembunyikan panel QR juri" : "Tampilkan panel QR juri"}
                  aria-label={showCompanion ? "Sembunyikan panel QR juri" : "Tampilkan panel QR juri"}
                  className="hidden h-8 w-8 items-center justify-center rounded-full border border-[#C5A059]/40 bg-[#FFFDF9] text-[#5C4E44] transition-colors hover:border-[#8B4A1E] hover:text-[#1D1612] lg:inline-flex"
                >
                  {showCompanion ? (
                    <PanelRightClose className="h-3.5 w-3.5" />
                  ) : (
                    <PanelRightOpen className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleGoToSlides}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-[11px] font-semibold text-[#8B4A1E] transition-colors hover:border-[#8B4A1E] hover:bg-[#FAF6F0]"
                >
                  <Presentation className="h-3.5 w-3.5" />
                  <span>Slide</span>
                </button>
              </div>
            </div>
          </header>

          {/* Centered Projector-Safe Stage: Live 390px Interactive Smartphone + Optional Judge QR Panel */}
          <main className="relative z-10 flex flex-1 items-center justify-center gap-7 overflow-hidden px-4 py-3 lg:gap-10">
            {/* Realistic Matte Smartphone Frame (Exact 390px Real Viewport, 1:1 Sharp Pixels, Zero Scale Blur) */}
            <div
              className="flex shrink-0 flex-col rounded-[42px] bg-[#1D1612] p-[9px] shadow-[0_30px_70px_-24px_rgba(29,22,18,0.42),0_0_0_1px_rgba(197,160,89,0.42)]"
              style={{
                width: "408px",
                height: "clamp(540px, calc(100dvh - 82px), 804px)",
              }}
            >
              <div className="flex h-full w-[390px] flex-col overflow-hidden rounded-[33px] bg-[#FAF6F0]">
                {/* Minimal Smartphone Status Bar + Dynamic Island */}
                <div className="flex h-7 shrink-0 items-center justify-between bg-[#FCF9F4] px-5 text-[10px] font-bold text-[#1D1612] select-none">
                  <span className="font-mono-num">09:41</span>
                  <div className="h-3.5 w-20 rounded-full bg-[#1D1612]" aria-hidden="true" />
                  <div className="flex items-center gap-1.5 font-mono-num text-[9.5px]">
                    <span>5G</span>
                    <span className="inline-flex h-2.5 w-4 items-center rounded-[3px] border border-[#1D1612]/60 p-[1px]">
                      <span className="h-full w-full rounded-[1px] bg-[#1E6B47]" />
                    </span>
                  </div>
                </div>

                {/* Compact In-Phone Address Strip (Back, Live Path, Reload) */}
                <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-[#C5A059]/25 bg-[#F5EFE6] px-2.5">
                  <button
                    type="button"
                    onClick={handlePhoneBack}
                    title="Kembali di layar HP"
                    aria-label="Kembali di layar HP"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#5C4E44] transition-colors hover:bg-white hover:text-[#1D1612]"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <div
                    className="min-w-0 flex-1 truncate rounded-full bg-[#FFFDF9] px-2.5 py-0.5 text-center font-mono-num text-[10px] font-medium text-[#5C4E44] ring-1 ring-[#C5A059]/25"
                    data-testid="phone-synced-path"
                  >
                    {syncedPath}
                  </div>
                  <button
                    type="button"
                    onClick={handlePhoneReload}
                    title="Muat ulang layar HP"
                    aria-label="Muat ulang layar HP"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#5C4E44] transition-colors hover:bg-white hover:text-[#1D1612]"
                  >
                    <RotateCw className="h-3 w-3" />
                  </button>
                </div>

                {/* Real Interactive 390px Mobile-First Iframe */}
                <div className="relative flex w-[390px] flex-1 overflow-hidden bg-[#FAF6F0]">
                  <iframe
                    ref={iframeRef}
                    src={initialIframeSrc}
                    onLoad={() => setIframeLoading(false)}
                    title="SANGGIT Tampilan Mobile-First"
                    className="h-full w-[390px] border-0 bg-[#FAF6F0]"
                    allow="clipboard-write"
                  />
                  {iframeLoading && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#FAF6F0]/90 backdrop-blur-[2px]">
                      <Loader2 className="h-5 w-5 animate-spin text-[#8B4A1E]" />
                      <span className="font-mono-num text-[11px] font-semibold text-[#5C4E44]">
                        Memuat tampilan HP...
                      </span>
                    </div>
                  )}
                </div>

                {/* Minimal Home Indicator */}
                <div
                  className="flex h-3.5 shrink-0 items-center justify-center bg-[#FCF9F4]"
                  aria-hidden="true"
                >
                  <span className="h-1 w-28 rounded-full bg-[#1D1612]/20" />
                </div>
              </div>
            </div>

            {/* Right Companion Card: Live Synced QR Code for Judges + Instant Demo Checklist */}
            {showCompanion && (
              <aside className="hidden w-[328px] shrink-0 flex-col gap-3.5 lg:flex">
                <div className="liquid-glass overflow-hidden p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[10px] font-bold tracking-[0.14em] uppercase text-[#8B4A1E]">
                      {routeMeta.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#1E6B47]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1E6B47]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1E6B47]" />
                      Live Sinkron
                    </span>
                  </div>

                  <h2 className="font-editorial mt-1.5 text-2xl font-semibold leading-tight text-[#1D1612]">
                    {routeMeta.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C4E44]">
                    {routeMeta.subtitle}
                  </p>

                  {/* Dynamic Judge QR Code */}
                  <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#C5A059]/35 bg-[#FFFDF9] p-3.5">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QR menuju ${publicLiveUrl}`}
                        className="h-[156px] w-[156px] rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex h-[156px] w-[156px] items-center justify-center rounded-xl bg-[#F5EFE6] text-xs text-[#847467]">
                        Menyiapkan QR...
                      </div>
                    )}
                    <p className="mt-2 text-center text-[11px] font-semibold text-[#1D1612]">
                      Scan untuk buka halaman ini di HP Anda
                    </p>
                    <p className="mt-0.5 max-w-full truncate font-mono-num text-[10px] text-[#847467]">
                      {publicLiveUrl.replace(/^https?:\/\//, "")}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="jelly-btn-glass inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[11.5px] font-semibold text-[#1D1612]"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#1E6B47]" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#8B4A1E]" />
                          <span>Salin Link</span>
                        </>
                      )}
                    </button>
                    <a
                      href={publicLiveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="jelly-btn-glass inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[11.5px] font-semibold text-[#1B3654]"
                    >
                      <span>Buka Tab</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Compact 4-Step Demo Stage Jump Card */}
                <div className="liquid-subcard p-3.5">
                  <p className="font-mono-num text-[10px] font-bold tracking-[0.14em] uppercase text-[#5C4E44]">
                    Alur Demo Cepat
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {[
                      { id: "koleksi", step: "01", label: "Koleksi", href: "/" },
                      { id: "reka", step: "02", label: "3D & Try-On", href: "/reka/kain_wkr_001" },
                      { id: "jahit", step: "03", label: "Jahit XXL", href: "/jahit/kain_wkr_001" },
                      { id: "pasar", step: "04", label: "Kit Jualan", href: "/pasar/kain_wkr_001" },
                    ].map((s) => {
                      const active = activeQuickId === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => navigatePhoneTo(s.href)}
                          className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11.5px] font-semibold transition-all ${
                            active
                              ? "border-[#1B3654] bg-[#1B3654] text-[#FAF6F0]"
                              : "border-[#C5A059]/30 bg-[#FFFDF9]/90 text-[#1D1612] hover:border-[#8B4A1E]"
                          }`}
                        >
                          <span
                            className={`font-mono-num text-[10px] ${
                              active ? "text-[#E6C98C]" : "text-[#8B4A1E]"
                            }`}
                          >
                            {s.step}
                          </span>
                          <span className="truncate">{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            )}
          </main>
        </div>
      ) : (
        children
      )}
    </DemoViewportContext.Provider>
  );
}
