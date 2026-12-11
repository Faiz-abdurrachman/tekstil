import { describe, expect, it } from "vitest";
import {
  describeDemoRoute,
  isDemoViewportExcludedPath,
  isSafeInternalRoute,
  matchQuickRouteId,
  resolveInitialDemoMode,
  stripDemoModeParam,
} from "./demo-viewport";

describe("demo-viewport helpers", () => {
  it("excludes /presentasi and /api routes from phone frame interception", () => {
    expect(isDemoViewportExcludedPath("/presentasi")).toBe(true);
    expect(isDemoViewportExcludedPath("/presentasi/overview")).toBe(true);
    expect(isDemoViewportExcludedPath("/api/traces")).toBe(true);
    expect(isDemoViewportExcludedPath("/")).toBe(false);
    expect(isDemoViewportExcludedPath("/reka/kain_wkr_001")).toBe(false);
    expect(isDemoViewportExcludedPath("/jahit/kain_wkr_001")).toBe(false);
    expect(isDemoViewportExcludedPath("/pasar/kain_wkr_001")).toBe(false);
    expect(isDemoViewportExcludedPath("/unggah")).toBe(false);
    expect(isDemoViewportExcludedPath("/studi-kasus")).toBe(false);
  });

  it("blocks protocol-relative, external, or malformed internal routes", () => {
    expect(isSafeInternalRoute("/reka/kain_wkr_001")).toBe(true);
    expect(isSafeInternalRoute("/jahit/kain_wkr_001?model=outer&fit=slim")).toBe(true);
    expect(isSafeInternalRoute("//evil.example/phish")).toBe(false);
    expect(isSafeInternalRoute("https://evil.example")).toBe(false);
    expect(isSafeInternalRoute("javascript:alert(1)")).toBe(false);
    expect(isSafeInternalRoute("/ok\r\nInjected: 1")).toBe(false);
    expect(isSafeInternalRoute(null)).toBe(false);
  });

  it("strips only the demo mode param while preserving real route query params", () => {
    expect(stripDemoModeParam("/reka/kain_wkr_001", "?mode=mobile")).toBe("/reka/kain_wkr_001");
    expect(
      stripDemoModeParam("/jahit/kain_wkr_001", "?mode=mobile&model=outer&fit=relaxed")
    ).toBe("/jahit/kain_wkr_001?model=outer&fit=relaxed");
    expect(stripDemoModeParam("//evil.com", "?mode=mobile")).toBe("/");
  });

  it("prevents nested phone frame inside iframe or on real mobile phones or /presentasi", () => {
    expect(
      resolveInitialDemoMode({
        pathname: "/reka/kain_wkr_001",
        search: "?mode=mobile",
        savedMode: "mobile",
        isDesktopWidth: true,
        isInsideIframe: true,
      })
    ).toBe("desktop");

    expect(
      resolveInitialDemoMode({
        pathname: "/reka/kain_wkr_001",
        search: "?mode=mobile",
        savedMode: "mobile",
        isDesktopWidth: false,
        isInsideIframe: false,
      })
    ).toBe("desktop");

    expect(
      resolveInitialDemoMode({
        pathname: "/presentasi",
        search: "?mode=mobile",
        savedMode: "mobile",
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("desktop");
  });

  it("respects explicit ?mode=mobile / ?mode=desktop overrides and saved session preference", () => {
    expect(
      resolveInitialDemoMode({
        pathname: "/reka/kain_wkr_001",
        search: "?mode=mobile",
        savedMode: "desktop",
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("mobile");

    expect(
      resolveInitialDemoMode({
        pathname: "/reka/kain_wkr_001",
        search: "?mode=desktop",
        savedMode: "mobile",
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("desktop");

    expect(
      resolveInitialDemoMode({
        pathname: "/",
        search: "",
        savedMode: "mobile",
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("mobile");

    expect(
      resolveInitialDemoMode({
        pathname: "/",
        search: "",
        savedMode: null,
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("desktop");
  });

  it("maps quick route pills and companion metadata accurately", () => {
    expect(matchQuickRouteId("/")).toBe("koleksi");
    expect(matchQuickRouteId("/reka/kain_wkr_001")).toBe("reka");
    expect(matchQuickRouteId("/jahit/kain_wkr_001?model=tunik_dress")).toBe("jahit");
    expect(matchQuickRouteId("/pasar/kain_wkr_001")).toBe("pasar");
    expect(matchQuickRouteId("/unggah")).toBe("unggah");
    expect(matchQuickRouteId("/studi-kasus")).toBe("studi");

    expect(describeDemoRoute("/reka/kain_wkr_001").title).toContain("Studio 3D");
    expect(describeDemoRoute("/jahit/kain_wkr_001").title).toContain("Kalkulator");
    expect(describeDemoRoute("/pasar/kain_wkr_001").title).toContain("Kit Jualan");
  });
});
