/**
 * Rough cost estimates for AI calls, in Indonesian Rupiah.
 * These are ballpark figures for demo/observability only -- verify current
 * provider pricing before quoting exact numbers publicly.
 */

const USD_TO_IDR = 16_500;

// Gemini Flash-Lite class token pricing (USD per 1M tokens, estimate).
const GEMINI_IN_USD_PER_1M = 0.1;
const GEMINI_OUT_USD_PER_1M = 0.4;

// fal.ai try-on inference, flat per call (estimate ~USD 0.05).
export const FAL_CALL_COST_IDR = 825;

export function estimateGeminiCostIdr(inTokens: number, outTokens: number): number {
  const safeIn = Number.isFinite(inTokens) && inTokens > 0 ? inTokens : 0;
  const safeOut = Number.isFinite(outTokens) && outTokens > 0 ? outTokens : 0;
  const usd = (safeIn / 1_000_000) * GEMINI_IN_USD_PER_1M + (safeOut / 1_000_000) * GEMINI_OUT_USD_PER_1M;
  return Math.round(usd * USD_TO_IDR * 100) / 100;
}

export function estimateFalCostIdr(engine: string): number {
  return engine.startsWith("fal_") ? FAL_CALL_COST_IDR : 0;
}
