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
import { Loader2, Monitor } from "lucide-react";
import {
  DEMO_VIEWPORT_STORAGE_KEY,
  isDemoViewportExcludedPath,
  isSafeInternalRoute,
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

export function DemoViewportShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [isDesktopWidth, setIsDesktopWidth] = useState(false);
  const [isInsideIframe, setIsInsideIframe] = useState(false);
  const [mode, setMode] = useState<DemoViewportMode>("desktop");

  const [initialIframeSrc, setInitialIframeSrc] = useState<string>("/");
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
        // Ignore storage restrictions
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

  // 3. Parent: receive live route sync from portrait mobile viewport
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

  return (
    <DemoViewportContext.Provider value={contextValue}>
      {isMobileStageActive ? (
        <div
          className="relative flex h-[100dvh] w-full justify-center overflow-hidden bg-[#F1EAE0]"
          data-demo-stage="mobile"
        >
          {/* Full-Height Edge-to-Edge Portrait Mobile-First Viewport (No Phone Bezel, No Extra Chrome) */}
          <div className="relative h-[100dvh] w-[min(100vw,480px)] overflow-hidden border-x border-[#C5A059]/30 bg-[#FAF6F0] shadow-[0_0_64px_-22px_rgba(29,22,18,0.18)]">
            <iframe
              ref={iframeRef}
              src={initialIframeSrc}
              onLoad={() => setIframeLoading(false)}
              title="SANGGIT Tampilan Mobile-First"
              className="h-full w-full border-0 bg-[#FAF6F0]"
              allow="clipboard-write"
            />
            {iframeLoading && (
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#FAF6F0]/92">
                <Loader2 className="h-5 w-5 animate-spin text-[#8B4A1E]" />
                <span className="font-mono-num text-[11px] font-semibold text-[#5C4E44]">
                  Memuat SANGGIT...
                </span>
              </div>
            )}
          </div>

          {/* Single Quiet Outside Toggle Button to Switch Back to Desktop UI */}
          <button
            type="button"
            onClick={openDesktopMode}
            data-testid="switch-to-desktop-btn"
            title="Pindah ke tampilan Desktop UI"
            className="fixed top-4 right-5 z-50 inline-flex h-9 items-center gap-2 rounded-full border border-[#C5A059]/45 bg-[#FFFDF9]/92 px-3.5 text-xs font-semibold text-[#1D1612] shadow-[0_8px_24px_-10px_rgba(29,22,18,0.2)] backdrop-blur-md transition-all hover:border-[#8B4A1E] hover:bg-white hover:text-[#1B3654]"
          >
            <Monitor className="h-3.5 w-3.5 text-[#8B4A1E]" />
            <span>Desktop UI</span>
          </button>
        </div>
      ) : (
        children
      )}
    </DemoViewportContext.Provider>
  );
}
