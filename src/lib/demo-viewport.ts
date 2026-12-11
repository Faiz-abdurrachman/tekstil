export type DemoViewportMode = "desktop" | "mobile";

export const DEMO_VIEWPORT_STORAGE_KEY = "sanggit_demo_viewport_mode";

export interface DemoQuickRoute {
  id: string;
  label: string;
  href: string;
  matchPrefix: string;
}

export const DEMO_QUICK_ROUTES: DemoQuickRoute[] = [
  { id: "koleksi", label: "Koleksi", href: "/", matchPrefix: "/" },
  { id: "reka", label: "Studio 3D", href: "/reka/kain_wkr_001", matchPrefix: "/reka" },
  { id: "jahit", label: "Cek Jahit", href: "/jahit/kain_wkr_001", matchPrefix: "/jahit" },
  { id: "pasar", label: "Kit Jualan", href: "/pasar/kain_wkr_001", matchPrefix: "/pasar" },
  { id: "unggah", label: "Unggah", href: "/unggah", matchPrefix: "/unggah" },
  { id: "studi", label: "Warisan", href: "/studi-kasus", matchPrefix: "/studi-kasus" },
];

export function isDemoViewportExcludedPath(pathname: string): boolean {
  if (!pathname) return false;
  return pathname === "/presentasi" || pathname.startsWith("/presentasi/") || pathname.startsWith("/api/");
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
  if (input.isInsideIframe || !input.isDesktopWidth || isDemoViewportExcludedPath(input.pathname)) {
    return "desktop";
  }

  const rawQuery = input.search.startsWith("?") ? input.search.slice(1) : input.search;
  const modeParam = new URLSearchParams(rawQuery).get("mode");
  if (modeParam === "mobile") return "mobile";
  if (modeParam === "desktop") return "desktop";

  if (input.savedMode === "mobile") return "mobile";
  return "desktop";
}

export function matchQuickRouteId(path: string): string {
  const pathname = path.split("?")[0] || "/";
  if (pathname === "/") return "koleksi";
  for (const item of DEMO_QUICK_ROUTES) {
    if (item.matchPrefix !== "/" && pathname.startsWith(item.matchPrefix)) {
      return item.id;
    }
  }
  return "koleksi";
}

export function describeDemoRoute(path: string): {
  badge: string;
  title: string;
  subtitle: string;
} {
  const pathname = path.split("?")[0] || "/";

  if (pathname.startsWith("/reka")) {
    return {
      badge: "LANGKAH 2 · PEMBELI",
      title: "Studio 3D 360° & Try-On",
      subtitle: "Putar kemeja 3D bermotif 100% asli lalu coba di foto badan langsung dari HP.",
    };
  }
  if (pathname.startsWith("/jahit")) {
    return {
      badge: "LANGKAH 3 · PENJAHIT DESA",
      title: "Kalkulator Potong & WA",
      subtitle: "Rumus 0% AI cek kecukupan kain hingga XXL dan kirim spesifikasi ke penjahit desa.",
    };
  }
  if (pathname.startsWith("/pasar")) {
    return {
      badge: "LANGKAH 4 · PENJUAL",
      title: "Kit Jualan Siap Posting",
      subtitle: "4 kartu komposit + QR dan caption IG, WA, Shopee 0% AI langsung siap pakai.",
    };
  }
  if (pathname.startsWith("/unggah")) {
    return {
      badge: "JALUR WEB · PENJUAL",
      title: "Unggah Foto Kain Baru",
      subtitle: "Ambil 1 foto kain untuk langsung terbit katalog 3D, QR galeri, dan Kit Jualan.",
    };
  }
  if (pathname.startsWith("/studi-kasus")) {
    return {
      badge: "VALIDASI LAPANGAN",
      title: "Warisan & Data Giriloyo",
      subtitle: "Dokumentasi asli kunjungan 10 Desember 2026 bersama pengurus Paguyuban Giriloyo.",
    };
  }
  return {
    badge: "LANGKAH 1 · KATALOG",
    title: "Koleksi Batik Tulis Giriloyo",
    subtitle: "Ketuk salah satu kain untuk masuk ke Studio 3D 360° tanpa install aplikasi.",
  };
}
