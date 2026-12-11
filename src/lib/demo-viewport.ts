export type DemoViewportMode = "desktop" | "mobile";

export const DEMO_VIEWPORT_STORAGE_KEY = "sanggit_demo_viewport_mode";

export function isDemoViewportExcludedPath(pathname: string): boolean {
  if (!pathname) return false;
  return (
    pathname === "/presentasi" ||
    pathname.startsWith("/presentasi/") ||
    pathname.startsWith("/api/")
  );
}

export function isSafeInternalRoute(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  if (!raw.startsWith("/") || raw.startsWith("//")) return false;
  if (raw.length > 512) return false;
  return !/[\r\n\0]/.test(raw);
}

export function stripDemoModeParam(pathname: string, search = ""): string {
  const safePath = isSafeInternalRoute(pathname) ? pathname : "/";
  const rawQuery = search.startsWith("?") ? search.slice(1) : search;
  if (!rawQuery) return safePath;

  const params = new URLSearchParams(rawQuery);
  params.delete("mode");
  const nextQuery = params.toString();
  return nextQuery ? `${safePath}?${nextQuery}` : safePath;
}

export function resolveInitialDemoMode(input: {
  pathname: string;
  search: string;
  savedMode: string | null;
  isDesktopWidth: boolean;
  isInsideIframe: boolean;
}): DemoViewportMode {
  if (
    input.isInsideIframe ||
    !input.isDesktopWidth ||
    isDemoViewportExcludedPath(input.pathname)
  ) {
    return "desktop";
  }

  const rawQuery = input.search.startsWith("?") ? input.search.slice(1) : input.search;
  const modeParam = new URLSearchParams(rawQuery).get("mode");
  if (modeParam === "mobile") return "mobile";
  if (modeParam === "desktop") return "desktop";

  if (input.savedMode === "desktop") return "desktop";
  // Default on laptop is clean full-height portrait mobile-first view
  return "mobile";
}
