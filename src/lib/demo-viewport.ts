export type DemoViewportMode = "desktop" | "mobile";

export const DEMO_VIEWPORT_STORAGE_KEY = "sanggit_demo_viewport_mode";

export type DemoStageVariant = "mori" | "galeri" | "atelier" | "arsip" | "studio";

export const DEMO_STAGE_VARIANTS: readonly DemoStageVariant[] = [
  "mori",
  "galeri",
  "atelier",
  "arsip",
  "studio",
];

export const DEFAULT_DEMO_STAGE_VARIANT: DemoStageVariant = "galeri";

export function stripStageParam(path: string): string {
  const safePath = isSafeInternalRoute(path) ? path : "/";
  const rawQuery = safePath.includes("?") ? safePath.split("?").slice(1).join("?") : "";
  const pathname = safePath.split("?")[0] || "/";
  if (!rawQuery) return pathname;

  const params = new URLSearchParams(rawQuery);
  params.delete("stage");
  const nextQuery = params.toString();
  return nextQuery ? `${pathname}?${nextQuery}` : pathname;
}

export function resolveStageVariant(raw: string | null | undefined): DemoStageVariant {
  if (!raw) return DEFAULT_DEMO_STAGE_VARIANT;
  return (DEMO_STAGE_VARIANTS as readonly string[]).includes(raw)
    ? (raw as DemoStageVariant)
    : DEFAULT_DEMO_STAGE_VARIANT;
}

export type DemoRouteId = "koleksi" | "reka" | "jahit" | "pasar" | "unggah" | "studi";

export interface DemoRouteMeta {
  id: DemoRouteId;
  step: string;
  label: string;
  title: string;
}

export const DEMO_DOCK_ROUTES: ReadonlyArray<{
  id: DemoRouteId;
  label: string;
  href: string;
}> = [
  { id: "koleksi", label: "Koleksi", href: "/" },
  { id: "reka", label: "Studio 3D", href: "/reka/kain_wkr_001" },
  { id: "jahit", label: "Cek ukuran", href: "/jahit/kain_wkr_001" },
  { id: "pasar", label: "Kit jualan", href: "/pasar/kain_wkr_001" },
];

export function resolveDemoRouteMeta(path: string): DemoRouteMeta {
  const pathname = path.split("?")[0] || "/";

  if (pathname.startsWith("/reka")) {
    return { id: "reka", step: "02", label: "Studio 3D", title: "Lihat 3D dan try-on" };
  }
  if (pathname.startsWith("/jahit")) {
    return { id: "jahit", step: "03", label: "Cek ukuran", title: "Hitung kebutuhan kain" };
  }
  if (pathname.startsWith("/pasar")) {
    return { id: "pasar", step: "04", label: "Kit jualan", title: "Kartu dan caption siap posting" };
  }
  if (pathname.startsWith("/unggah")) {
    return { id: "unggah", step: "05", label: "Unggah", title: "Unggah kain baru" };
  }
  if (pathname.startsWith("/studi-kasus")) {
    return { id: "studi", step: "06", label: "Warisan", title: "Warisan & data Giriloyo" };
  }
  return { id: "koleksi", step: "01", label: "Koleksi", title: "Katalog batik tulis" };
}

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
