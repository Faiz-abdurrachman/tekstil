import { describe, expect, it } from "vitest";
import { estimateFalCostIdr, estimateGeminiCostIdr, FAL_CALL_COST_IDR } from "./pricing";

describe("AI cost estimates (Rp)", () => {
  it("scales Gemini cost with token usage", () => {
    const small = estimateGeminiCostIdr(1_000, 500);
    const large = estimateGeminiCostIdr(100_000, 50_000);
    expect(small).toBeGreaterThan(0);
    expect(large).toBeGreaterThan(small);
  });

  it("is safe on invalid token counts", () => {
    expect(estimateGeminiCostIdr(Number.NaN, -5)).toBe(0);
  });

  it("charges fal engines only", () => {
    expect(estimateFalCostIdr("fal_fashn")).toBe(FAL_CALL_COST_IDR);
    expect(estimateFalCostIdr("idm_vton")).toBe(0);
  });
});
