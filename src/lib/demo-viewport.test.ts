import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEMO_STAGE_VARIANT,
  DEMO_STAGE_VARIANTS,
  isDemoViewportExcludedPath,
  isSafeInternalRoute,
  resolveDemoRouteMeta,
  resolveInitialDemoMode,
  resolveStageVariant,
  stripDemoModeParam,
  stripStageParam,
} from "./demo-viewport";

describe("demo-viewport helpers", () => {
  it("excludes /presentasi and /api routes from portrait mobile wrapper", () => {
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

  it("prevents nested iframe wrapping on real mobile phones, inside iframe, and /presentasi", () => {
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
        search: "",
        savedMode: null,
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

  it("defaults to full portrait mobile on desktop and respects desktop toggle & query overrides", () => {
    expect(
      resolveInitialDemoMode({
        pathname: "/",
        search: "",
        savedMode: null,
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("mobile");

    expect(
      resolveInitialDemoMode({
        pathname: "/",
        search: "",
        savedMode: "desktop",
        isDesktopWidth: true,
        isInsideIframe: false,
      })
    ).toBe("desktop");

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
  });

  it("resolves showcase stage variants with a safe default", () => {
    expect(resolveStageVariant("galeri")).toBe("galeri");
    expect(resolveStageVariant("atelier")).toBe("atelier");
    expect(resolveStageVariant("unknown")).toBe(DEFAULT_DEMO_STAGE_VARIANT);
    expect(resolveStageVariant(null)).toBe(DEFAULT_DEMO_STAGE_VARIANT);
    expect(new Set(DEMO_STAGE_VARIANTS).size).toBe(DEMO_STAGE_VARIANTS.length);
  });

  it("strips the showcase stage param without touching real route params", () => {
    expect(stripStageParam("/?stage=atelier")).toBe("/");
    expect(stripStageParam("/reka/kain_wkr_001?stage=mori&fit=slim")).toBe(
      "/reka/kain_wkr_001?fit=slim"
    );
    expect(stripStageParam("/reka/kain_wkr_001")).toBe("/reka/kain_wkr_001");
    expect(stripStageParam("//evil.com")).toBe("/");
  });

  it("maps the live route to header badge and dock metadata", () => {
    expect(resolveDemoRouteMeta("/")).toMatchObject({ id: "koleksi", step: "01" });
    expect(resolveDemoRouteMeta("/reka/kain_wkr_001")).toMatchObject({ id: "reka", step: "02" });
    expect(resolveDemoRouteMeta("/jahit/kain_wkr_001?model=outer")).toMatchObject({
      id: "jahit",
      step: "03",
    });
    expect(resolveDemoRouteMeta("/pasar/kain_wkr_001")).toMatchObject({ id: "pasar", step: "04" });
    expect(resolveDemoRouteMeta("/unggah")).toMatchObject({ id: "unggah", step: "05" });
    expect(resolveDemoRouteMeta("/studi-kasus")).toMatchObject({ id: "studi", step: "06" });
    expect(resolveDemoRouteMeta("/tidak-ada")).toMatchObject({ id: "koleksi", step: "01" });
  });
});
