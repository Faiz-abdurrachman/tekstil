import { afterEach, describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import {
  addImageSpend,
  getImageBudgetRemainingIdr,
  hashImage,
  makeCacheKey,
  readCachedImage,
  writeCachedImage,
} from "./catalog-cache";

describe("catalog cache", () => {
  it("builds a stable key from fabric, image, presentation and model", () => {
    const base = { fabricId: "kain_1", imageHash: hashImage("abc"), presentation: "kain" as const, model: "m" };
    const k1 = makeCacheKey(base);
    const k2 = makeCacheKey(base);
    expect(k1).toBe(k2);
    expect(makeCacheKey({ ...base, presentation: "kemeja_panjang" })).not.toBe(k1);
    expect(makeCacheKey({ ...base, imageHash: hashImage("abd") })).not.toBe(k1);
    expect(makeCacheKey({ ...base, presentation: "outer_modern" })).not.toBe(k1);
    // Only the updated outer prompt invalidates its paid image; the other cuts keep their keys.
    expect(makeCacheKey({ ...base, presentation: "kemeja_panjang" })).toBe(
      crypto.createHash("sha1").update(`v2-five-slide|kain_1|${base.imageHash}|kemeja_panjang|m`).digest("hex")
    );
  });

  it("writes and reads an image back", () => {
    const key = makeCacheKey({
      fabricId: "cachetest_" + Date.now(),
      imageHash: "abc",
      presentation: "kain",
      model: "m",
    });
    const buffer = Buffer.from("fake-png-bytes-1234");
    writeCachedImage(key, { buffer, mimeType: "image/png" });
    const out = readCachedImage(key);
    expect(out?.buffer.equals(buffer)).toBe(true);
    expect(out?.mimeType).toBe("image/png");
    // cleanup
    try {
      const dir = path.join(process.cwd(), "data", "catalog-cache");
      fs.unlinkSync(path.join(dir, `${key}.bin`));
      fs.unlinkSync(path.join(dir, `${key}.json`));
    } catch {
      /* ignore */
    }
  });

  it("returns null for a missing key", () => {
    expect(readCachedImage("does-not-exist-key")).toBeNull();
  });
});

describe("per-chat image budget", () => {
  const saved = process.env.IMAGE_DAILY_BUDGET_IDR;
  afterEach(() => {
    if (saved === undefined) delete process.env.IMAGE_DAILY_BUDGET_IDR;
    else process.env.IMAGE_DAILY_BUDGET_IDR = saved;
  });

  it("is unlimited when budget is 0/unset", () => {
    delete process.env.IMAGE_DAILY_BUDGET_IDR;
    expect(getImageBudgetRemainingIdr(999)).toBe(Number.POSITIVE_INFINITY);
  });

  it("decreases as spend is added and floors at 0", () => {
    process.env.IMAGE_DAILY_BUDGET_IDR = "1000";
    const chat = Math.floor(Math.random() * 1e9);
    expect(getImageBudgetRemainingIdr(chat)).toBe(1000);
    addImageSpend(chat, 400);
    expect(getImageBudgetRemainingIdr(chat)).toBe(600);
    addImageSpend(chat, 900);
    expect(getImageBudgetRemainingIdr(chat)).toBe(0);
  });
});
