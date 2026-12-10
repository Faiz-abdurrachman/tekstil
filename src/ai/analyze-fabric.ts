import { Type } from "@google/genai";
import type { DyeType, FabricAnalysisResponse } from "@/core/types";
import {
  getGeminiClient,
  getVisionModelFallbackChain,
  hasGeminiApiKey,
  supportsLegacySamplingParams,
} from "./gemini-client";
import { applyFabricGuardrails, type RawGeminiFabricPayload } from "./guardrails";
import { recordSpan } from "./observability";
import { estimateGeminiCostIdr } from "./pricing";
import { loadFabricPrompt } from "./prompt-fallbacks";

export interface AnalyzeFabricInput {
  image_base64: string;
  length_cm: number;
  width_cm: number;
  price_idr: number;
  dye_type: DyeType;
  user_motif_hint?: string;
  prompt_version?: "v1" | "v2";
}

function loadPromptTemplate(version: "v1" | "v2"): string {
  return loadFabricPrompt(version);
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1], base64: match[2] };
  }
  return { mimeType: "image/jpeg", base64: dataUrl };
}

const FABRIC_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    is_fabric: { type: Type.BOOLEAN },
    is_acceptable: { type: Type.BOOLEAN },
    error_code: { type: Type.STRING, nullable: true },
    blur_score: { type: Type.NUMBER },
    lighting_status: { type: Type.STRING },
    warning_id: { type: Type.STRING, nullable: true },
    corners_norm: {
      type: Type.ARRAY,
      items: {
        type: Type.ARRAY,
        items: { type: Type.NUMBER },
      },
    },
    recommended_tile_scale: { type: Type.NUMBER },
    detected_style: { type: Type.STRING },
    suggested_motif_name: { type: Type.STRING, nullable: true },
    motif_confidence: { type: Type.NUMBER },
    motif_status: { type: Type.STRING },
    palette_hex: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    recommended_models: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    story_id: { type: Type.STRING },
    story_en: { type: Type.STRING },
  },
  required: [
    "is_fabric",
    "is_acceptable",
    "blur_score",
    "lighting_status",
    "corners_norm",
    "motif_confidence",
    "motif_status",
    "palette_hex",
    "recommended_models",
    "story_id",
    "story_en",
  ],
};

function buildLocalFallback(input: AnalyzeFabricInput): FabricAnalysisResponse {
  const version = input.prompt_version ?? "v2";
  const hint = (input.user_motif_hint ?? "").trim();
  const dyeId = input.dye_type === "alam" ? "pewarna alam" : "pewarna sintetis";
  const dyeEn = input.dye_type === "alam" ? "natural dye" : "synthetic dye";

  const raw: RawGeminiFabricPayload = {
    is_fabric: true,
    is_acceptable: true,
    blur_score: 0.14,
    lighting_status: "good",
    corners_norm: [
      [0.06, 0.06],
      [0.94, 0.06],
      [0.94, 0.94],
      [0.06, 0.94],
    ],
    recommended_tile_scale: 1.15,
    detected_style: "batik_tulis_tradisional",
    suggested_motif_name: hint || null,
    motif_confidence: hint ? 0.95 : 0.58,
    motif_status: hint ? "confirmed" : "needs_artisan_confirmation",
    palette_hex: ["#4A2E1B", "#D9C3A3", "#1E3A5F", "#8C4A27"],
    recommended_models: ["kemeja_panjang", "outer_modern"],
    story_id: `Kain batik tulis tangan berukuran ${input.length_cm}×${input.width_cm} cm dengan ${dyeId}. Setiap lembar memiliki karakter goresan malam manual yang unik, siap dilihat wujud bajunya dalam 3D sebelum dipotong.`,
    story_en: `Hand-drawn batik tulis measuring ${input.length_cm}×${input.width_cm} cm using ${dyeEn}. Preview how the authentic hand-waxed motif drapes onto 3D garment silhouettes before cutting.`,
  };

  return {
    ...applyFabricGuardrails(raw, {
      length_cm: input.length_cm,
      width_cm: input.width_cm,
      dye_type: input.dye_type,
      user_motif_hint: input.user_motif_hint,
      prompt_version: version,
    }),
    used_fallback: true,
  };
}

// Circuit-breaker cooldown for models experiencing Google peak-hour 503/timeout spikes
const visionModelCooldown: Record<string, number> = {};

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`TIMEOUT_503:${label}`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function analyzeFabricWithGemini(
  input: AnalyzeFabricInput
): Promise<FabricAnalysisResponse> {
  const version = input.prompt_version ?? "v2";

  if (!hasGeminiApiKey()) {
    return buildLocalFallback(input);
  }

  const template = loadPromptTemplate(version);
  const promptText = template
    .replaceAll("{{length_cm}}", String(input.length_cm))
    .replaceAll("{{width_cm}}", String(input.width_cm))
    .replaceAll("{{price_idr}}", String(input.price_idr))
    .replaceAll("{{dye_type}}", input.dye_type)
    .replaceAll("{{user_motif_hint}}", (input.user_motif_hint ?? "").trim());

  const { mimeType, base64 } = parseDataUrl(input.image_base64);
  const ai = getGeminiClient();

  // Resilient multi-model fallback chain bounded well inside Vercel's 60s limit
  const allCandidates = getVisionModelFallbackChain();
  const overallDeadline = Date.now() + 38_000;
  let lastErr: unknown;

  for (let pass = 0; pass < 2; pass++) {
    const now = Date.now();
    if (now >= overallDeadline) break;
    const healthy = allCandidates.filter((m) => (visionModelCooldown[m] ?? 0) <= now);
    const modelsToTry = healthy.length > 0 ? healthy : allCandidates;

    for (const model of modelsToTry) {
      const remaining = overallDeadline - Date.now();
      if (remaining < 4_000) break;

      const attemptStartedAt = Date.now();
      try {
        const config: {
          responseMimeType: string;
          responseSchema: typeof FABRIC_RESPONSE_SCHEMA;
          temperature?: number;
        } = {
          responseMimeType: "application/json",
          responseSchema: FABRIC_RESPONSE_SCHEMA,
        };
        if (supportsLegacySamplingParams(model)) {
          config.temperature = version === "v2" ? 0.15 : 0.6;
        }

        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: [
              {
                role: "user",
                parts: [
                  { text: promptText },
                  {
                    inlineData: {
                      mimeType,
                      data: base64,
                    },
                  },
                ],
              },
            ],
            config,
          }),
          Math.min(14_000, remaining - 1_000),
          model
        );

        const text = response.text;
        if (!text) throw new Error("Empty JSON response from Gemini Vision.");

        const parsed = JSON.parse(text) as RawGeminiFabricPayload;
        const result = applyFabricGuardrails(parsed, {
          length_cm: input.length_cm,
          width_cm: input.width_cm,
          dye_type: input.dye_type,
          user_motif_hint: input.user_motif_hint,
          prompt_version: version,
        });
        const tokensIn = response.usageMetadata?.promptTokenCount ?? 0;
        const tokensOut = response.usageMetadata?.candidatesTokenCount ?? 0;
        recordSpan("gemini.analyze_fabric", attemptStartedAt, "ok", {
          model,
          attempt: pass + 1,
          tokens_in: tokensIn,
          tokens_out: tokensOut,
          est_cost_idr: estimateGeminiCostIdr(tokensIn, tokensOut, model),
        });
        return result;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        recordSpan("gemini.analyze_fabric", attemptStartedAt, "error", { model, attempt: pass + 1 }, msg.slice(0, 200));
        const retryNextModel =
          /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|404|NOT_FOUND|TIMEOUT_503|overloaded/i.test(msg);
        if (retryNextModel) {
          visionModelCooldown[model] = Date.now() + 3 * 60_000;
          continue;
        }
        break;
      }
    }

    if (pass === 0 && overallDeadline - Date.now() > 6_000) {
      await new Promise((r) => setTimeout(r, 1200));
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("Gemini Vision gagal memproses foto.");
}
