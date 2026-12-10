import { describe, expect, it } from "vitest";
import {
  estimateFalCostIdr,
  estimateGeminiCostIdr,
  estimateGeminiImageCostIdr,
  FAL_CALL_COST_IDR,
  FAL_KOLORS_COST_IDR,
} from "./pricing";

describe("AI cost estimates (Rp, Paid-Tier simulation)", () => {
  it("scales Gemini vision/text cost with token usage", () => {
    const small = estimateGeminiCostIdr(1_000, 500, "gemini-3.5-flash-lite");
    const large = estimateGeminiCostIdr(100_000, 50_000, "gemini-3.5-flash-lite");
    expect(small).toBeGreaterThan(0);
    expect(large).toBeGreaterThan(small);
  });

  it("is safe on invalid token counts", () => {
    expect(estimateGeminiCostIdr(Number.NaN, -5)).toBe(0);
  });

  it("prices Gemini image output at image token rates ($30/$60 per 1M)", () => {
    const liteImg = estimateGeminiImageCostIdr(1_000, 1_120, "gemini-3.1-flash-lite-image");
    const flashImg = estimateGeminiImageCostIdr(1_000, 1_120, "gemini-3.1-flash-image");
    // ~$0.03385 * 16500 ~= Rp 559; flash ~$0.0677 * 16500 ~= Rp 1117
    expect(liteImg).toBeGreaterThan(500);
    expect(flashImg).toBeGreaterThan(liteImg);
  });

  it("charges fal engines only (FASHN $0.075, Kolors $0.070, HF free = 0)", () => {
    expect(estimateFalCostIdr("fal_fashn")).toBe(FAL_CALL_COST_IDR);
    expect(estimateFalCostIdr("fal_kolors")).toBe(FAL_KOLORS_COST_IDR);
    expect(FAL_CALL_COST_IDR).toBeGreaterThan(FAL_KOLORS_COST_IDR);
    expect(estimateFalCostIdr("idm_vton")).toBe(0);
  });
});
