import { describe, expect, it } from "vitest";
import { estimateOpenRouterCostIdr, getOpenRouterRate } from "./pricing";

describe("OpenRouter cost estimates (indicative, Rp)", () => {
  it("scales with token usage", () => {
    const small = estimateOpenRouterCostIdr(1_000, 200, "deepseek/deepseek-chat");
    const large = estimateOpenRouterCostIdr(100_000, 20_000, "deepseek/deepseek-chat");
    expect(small).toBeGreaterThan(0);
    expect(large).toBeGreaterThan(small);
  });

  it("is safe on invalid token counts", () => {
    expect(estimateOpenRouterCostIdr(Number.NaN, -5)).toBe(0);
  });

  it("known cheap models cost less than premium models at equal tokens", () => {
    const llama = estimateOpenRouterCostIdr(4_000, 500, "meta-llama/llama-3.3-70b-instruct");
    const claude = estimateOpenRouterCostIdr(4_000, 500, "anthropic/claude-3.5-haiku");
    expect(claude).toBeGreaterThan(llama);
  });

  it("matches an explicit rate for a known model", () => {
    const rate = getOpenRouterRate("deepseek/deepseek-chat");
    expect(rate.inPer1M).toBeCloseTo(0.27);
    expect(rate.outPer1M).toBeCloseTo(1.1);
  });

  it("falls back to defaults for unknown models", () => {
    const unknown = getOpenRouterRate("some/unknown-model");
    expect(unknown.inPer1M).toBeGreaterThan(0);
    expect(unknown.outPer1M).toBeGreaterThan(unknown.inPer1M);
  });
});
