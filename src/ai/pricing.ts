/**
 * Paid-tier cost simulation for AI calls, in Indonesian Rupiah (Rp).
 * References verified against ai.google.dev/gemini-api/docs/pricing & fal.ai (Dec 2026).
 * Note: On Google AI Studio Free Tier & HuggingFace public spaces, actual billed cost is Rp 0;
 * these estimates represent projected paid-tier unit economics for observability & pitch Q&A.
 */

const USD_TO_IDR = 16_500;

// Official Gemini 3.5 Flash-Lite Paid Tier (USD per 1M tokens: $0.30 input / $2.50 output).
const GEMINI_VISION_RATES: Record<string, { inPer1M: number; outPer1M: number }> = {
  "gemini-3.5-flash-lite": { inPer1M: 0.3, outPer1M: 2.5 },
  "gemini-3.1-flash-lite": { inPer1M: 0.25, outPer1M: 1.5 },
  "gemini-3.6-flash": { inPer1M: 1.35, outPer1M: 6.75 },
  "gemini-3.8-flash": { inPer1M: 1.35, outPer1M: 6.75 },
};
const DEFAULT_GEMINI_VISION_RATE = GEMINI_VISION_RATES["gemini-3.5-flash-lite"];

// Official Gemini 3.1 Image Paid Tier:
// - gemini-3.1-flash-lite-image: $0.25/1M in, $30/1M image out (~$0.0336 per 1K 1120-token image)
// - gemini-3.1-flash-image:      $0.50/1M in, $60/1M image out (~$0.0672 per 1K 1120-token image)
const DEFAULT_1K_IMAGE_TOKENS = 1_120;

// Official fal.ai flat per-image generation pricing:
// - fal-ai/fashn/tryon/v1.6:                $0.075 / image (~Rp 1.238)
// - fal-ai/kling/v1-5/kolors-virtual-try-on: $0.070 / image (~Rp 1.155)
export const FAL_CALL_COST_IDR = Math.round(0.075 * USD_TO_IDR);
export const FAL_KOLORS_COST_IDR = Math.round(0.07 * USD_TO_IDR);

export function estimateGeminiCostIdr(
  inTokens: number,
  outTokens: number,
  model?: string
): number {
  const safeIn = Number.isFinite(inTokens) && inTokens > 0 ? inTokens : 0;
  const safeOut = Number.isFinite(outTokens) && outTokens > 0 ? outTokens : 0;
  const rate = (model && GEMINI_VISION_RATES[model]) || DEFAULT_GEMINI_VISION_RATE;
  const usd = (safeIn / 1_000_000) * rate.inPer1M + (safeOut / 1_000_000) * rate.outPer1M;
  return Math.round(usd * USD_TO_IDR * 100) / 100;
}

export function estimateGeminiImageCostIdr(
  inTokens: number,
  outTokens: number,
  model?: string
): number {
  const safeIn = Number.isFinite(inTokens) && inTokens > 0 ? inTokens : 0;
  const safeOut = Number.isFinite(outTokens) && outTokens > 0 ? outTokens : DEFAULT_1K_IMAGE_TOKENS;
  const isProFlash = model === "gemini-3.1-flash-image";
  const inPer1M = isProFlash ? 0.5 : 0.25;
  const imgOutPer1M = isProFlash ? 60 : 30;
  const usd = (safeIn / 1_000_000) * inPer1M + (safeOut / 1_000_000) * imgOutPer1M;
  return Math.round(usd * USD_TO_IDR * 100) / 100;
}

export function estimateFalCostIdr(engine: string): number {
  if (engine === "fal_kolors") return FAL_KOLORS_COST_IDR;
  return engine.startsWith("fal_") ? FAL_CALL_COST_IDR : 0;
}
