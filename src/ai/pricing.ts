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

// ---------------------------------------------------------------------------
// OpenRouter image edit/generation rates (indicative; per 1M tokens unless a
// per-image cost is reported). Real cost comes from the provider response
// `usage.cost`; this is the fallback estimate when it is absent.
// ---------------------------------------------------------------------------
const OPENROUTER_IMAGE_RATES: Record<string, { inPer1M: number; outPer1M: number }> = {
  "google/gemini-2.5-flash-image": { inPer1M: 0.3, outPer1M: 30 },
  "google/gemini-3.1-flash-lite-image": { inPer1M: 0.25, outPer1M: 30 },
  "google/gemini-3.1-flash-image": { inPer1M: 0.5, outPer1M: 60 },
  "google/gemini-3-pro-image": { inPer1M: 2, outPer1M: 120 },
  "openai/gpt-5-image": { inPer1M: 10, outPer1M: 40 },
};

const DEFAULT_OPENROUTER_IMAGE_RATE = OPENROUTER_IMAGE_RATES["google/gemini-2.5-flash-image"];

export function getOpenRouterImageRate(model?: string): { inPer1M: number; outPer1M: number } {
  if (!model) return DEFAULT_OPENROUTER_IMAGE_RATE;
  const key = model.trim().toLowerCase();
  if (OPENROUTER_IMAGE_RATES[key]) return OPENROUTER_IMAGE_RATES[key];
  const hit = Object.entries(OPENROUTER_IMAGE_RATES).find(([k]) => key.startsWith(k));
  return hit ? hit[1] : DEFAULT_OPENROUTER_IMAGE_RATE;
}

export function estimateOpenRouterImageCostIdr(
  inTokens: number,
  outTokens: number,
  model?: string
): number {
  const safeIn = Number.isFinite(inTokens) && inTokens > 0 ? inTokens : 0;
  const safeOut = Number.isFinite(outTokens) && outTokens > 0 ? outTokens : DEFAULT_1K_IMAGE_TOKENS;
  const rate = getOpenRouterImageRate(model);
  const usd = (safeIn / 1_000_000) * rate.inPer1M + (safeOut / 1_000_000) * rate.outPer1M;
  return Math.round(usd * USD_TO_IDR * 100) / 100;
}

// ---------------------------------------------------------------------------
// LLM rates (indicative, USD per 1M tokens). Prices change often; verify with
// the provider before quoting. Used only for cost observability of the
// Telegram marketing agent. Both Mux (OpenAI-compatible gateway) and OpenRouter
// expose models of these families; rates are looked up by model name.
// ---------------------------------------------------------------------------
export interface LlmRate {
  inPer1M: number;
  outPer1M: number;
}

const LLM_TEXT_RATES: Record<string, LlmRate> = {
  "deepseek-v4.1-flash": { inPer1M: 0.27, outPer1M: 1.1 },
  "deepseek-v4-flash-0731": { inPer1M: 0.27, outPer1M: 1.1 },
  "deepseek/deepseek-chat": { inPer1M: 0.27, outPer1M: 1.1 },
  "deepseek/deepseek-chat-v3": { inPer1M: 0.27, outPer1M: 1.1 },
  "openai/gpt-4o-mini": { inPer1M: 0.15, outPer1M: 0.6 },
  "google/gemini-2.5-flash": { inPer1M: 0.3, outPer1M: 2.5 },
  "anthropic/claude-3.5-haiku": { inPer1M: 0.8, outPer1M: 4.0 },
  "meta-llama/llama-3.3-70b-instruct": { inPer1M: 0.12, outPer1M: 0.3 },
};

const DEFAULT_LLM_RATE: LlmRate = { inPer1M: 0.27, outPer1M: 1.1 };

export function getLlmRate(model?: string): LlmRate {
  if (!model) return DEFAULT_LLM_RATE;
  const key = model.trim().toLowerCase();
  if (LLM_TEXT_RATES[key]) return LLM_TEXT_RATES[key];
  // Match by provider/family prefix when a dated suffix is appended.
  const hit = Object.entries(LLM_TEXT_RATES).find(([k]) => key.startsWith(k));
  return hit ? hit[1] : DEFAULT_LLM_RATE;
}

export function estimateLlmCostIdr(inTokens: number, outTokens: number, model?: string): number {
  const safeIn = Number.isFinite(inTokens) && inTokens > 0 ? inTokens : 0;
  const safeOut = Number.isFinite(outTokens) && outTokens > 0 ? outTokens : 0;
  const rate = getLlmRate(model);
  const usd = (safeIn / 1_000_000) * rate.inPer1M + (safeOut / 1_000_000) * rate.outPer1M;
  return Math.round(usd * USD_TO_IDR * 100) / 100;
}

// Backwards-compatible aliases (previous OpenRouter-only naming).
export const getOpenRouterRate = getLlmRate;
export const estimateOpenRouterCostIdr = estimateLlmCostIdr;
