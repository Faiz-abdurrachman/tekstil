import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getPublicLinkReadiness } from "./app-url";

const KEYS = ["NEXT_PUBLIC_APP_URL", "BLOB_READ_WRITE_TOKEN", "VERCEL"] as const;

describe("getPublicLinkReadiness", () => {
  const saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of KEYS) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of KEYS) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it("is not ready when the app URL is localhost", () => {
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    process.env.BLOB_READ_WRITE_TOKEN = "blob-token-abcdefghijkl";
    const readiness = getPublicLinkReadiness();
    expect(readiness.baseUrl).toBe("http://localhost:3000");
    expect(readiness.isHttps).toBe(false);
    expect(readiness.sharedStorage).toBe(true);
    expect(readiness.ready).toBe(false);
  });

  it("is not ready when the Blob token is missing even with an https URL", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://sanggit-wukirsari.vercel.app";
    const readiness = getPublicLinkReadiness();
    expect(readiness.isHttps).toBe(true);
    expect(readiness.sharedStorage).toBe(false);
    expect(readiness.ready).toBe(false);
  });

  it("is ready when https plus a real Blob token are configured", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://sanggit-wukirsari.vercel.app";
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_abcdefghijkl";
    const readiness = getPublicLinkReadiness();
    expect(readiness.isHttps).toBe(true);
    expect(readiness.sharedStorage).toBe(true);
    expect(readiness.ready).toBe(true);
  });

  it("treats a placeholder-length Blob token as missing", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://sanggit-wukirsari.vercel.app";
    process.env.BLOB_READ_WRITE_TOKEN = "short";
    expect(getPublicLinkReadiness().sharedStorage).toBe(false);
  });
});
