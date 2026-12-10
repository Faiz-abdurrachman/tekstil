import fs from "fs";
import { Type } from "@google/genai";
import { FIT_LABELS, MODEL_LABELS } from "@/core/cutting-engine";
import type { FitStyle, GarmentModelType, PoseAngle } from "@/core/types";
import type { SystemErrorCode } from "@/lib/error-guide";
import { isTrustedVercelBlobUrl, resolveSafePublicPath } from "@/lib/security";
import { getFabricById } from "@/lib/storage";
import {
  getGeminiClient,
  getTryOnModel,
  getVisionModelFallbackChain,
  hasGeminiApiKey,
  supportsLegacySamplingParams,
} from "./gemini-client";
import { runNeuralVton, type NeuralVtonEnginePreference } from "./vton-neural";
import { recordSpan } from "./observability";
import { estimateGeminiCostIdr, estimateGeminiImageCostIdr } from "./pricing";
import { loadTryOnGarmentPrompt } from "./prompt-fallbacks";

export type TryOnFitStyle = FitStyle;

export interface BodyPoseLandmarks {
  person_detected: boolean;
  detected_angle?: PoseAngle;
  neck_base: [number, number];
  shoulder_left: [number, number];
  shoulder_right: [number, number];
  hip_left: [number, number];
  hip_right: [number, number];
  torso_tilt_deg: number;
  ambient_tint_hex: string;
  styling_advice_id: string;
  fit_note_id: string;
}

export interface TryOnInput {
  fabric_id?: string;
  fabric_texture_base64?: string;
  model_type: GarmentModelType;
  fit_style?: FitStyle;
  pose_angle?: PoseAngle;
  preferred_engine?: NeuralVtonEnginePreference;
  sanggit_enabled?: boolean;
  combo_solid_enabled?: boolean;
  combo_color_hex?: string;
  garment_snapshot_base64?: string;
  garment_studio_base64?: string;
  buyer_photo_base64: string;
}

export interface TryOnResult {
  ok: boolean;
  mode?: "neural_vton" | "neural_image" | "vision_pose_3d_fitting";
  used_fallback?: boolean;
  model_used?: string;
  latency_ms?: number;
  result_image_data_url?: string;
  landmarks?: BodyPoseLandmarks;
  styling_advice_id?: string;
  fit_note_id?: string;
  ephemeral_notice: string;
  transparency_badge: string;
  warning_code?: SystemErrorCode;
  warning_detail?: string;
  error_code?: SystemErrorCode;
  error_message?: string;
}

const CUT_GUIDANCE: Record<GarmentModelType, string> = {
  kemeja_panjang:
    "Tailored Indonesian long-sleeve collared batik button-down shirt with crisp cuffs and clean hem over the shopper's existing trousers/skirt.",
  kemeja_pendek:
    "Tailored Indonesian short-sleeve collared batik button-down shirt ending neatly above the elbows with clean hem.",
  outer_modern:
    "Contemporary open-front Indonesian batik kimono/cardigan outer with relaxed 3/4 wide sleeves and vertical front lapel trim worn layered over the shopper's existing plain inner top.",
  tunik_dress:
    "Graceful knee-to-mid-calf A-line Indonesian batik tunic dress with mandarin stand collar and tailored 3/4 sleeves.",
};

const FIT_GUIDANCE: Record<FitStyle, string> = {
  regular: "Classic comfortable regular tailored fit",
  slim: "Clean modern slim tailored fit following the shoulders and torso neatly",
  relaxed: "Contemporary relaxed slightly oversized drape",
};

const ANGLE_GUIDANCE_ID: Record<PoseAngle, string> = {
  front: "tampak depan (fokus simetri motif dada & kancing)",
  side: "tampak samping (fokus alur motif lengan & jatuhnya siluet pinggang)",
  back: "tampak belakang (fokus keseimbangan motif punggung & bahu)",
};

const POSE_LANDMARK_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    person_detected: { type: Type.BOOLEAN },
    neck_base: { type: Type.ARRAY, items: { type: Type.NUMBER } },
    shoulder_left: { type: Type.ARRAY, items: { type: Type.NUMBER } },
    shoulder_right: { type: Type.ARRAY, items: { type: Type.NUMBER } },
    hip_left: { type: Type.ARRAY, items: { type: Type.NUMBER } },
    hip_right: { type: Type.ARRAY, items: { type: Type.NUMBER } },
    torso_tilt_deg: { type: Type.NUMBER },
    ambient_tint_hex: { type: Type.STRING },
    styling_advice_id: { type: Type.STRING },
    fit_note_id: { type: Type.STRING },
  },
  required: [
    "person_detected",
    "neck_base",
    "shoulder_left",
    "shoulder_right",
    "hip_left",
    "hip_right",
    "torso_tilt_deg",
    "ambient_tint_hex",
    "styling_advice_id",
    "fit_note_id",
  ],
};

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) return { mimeType: match[1], base64: match[2] };
  return { mimeType: "image/jpeg", base64: dataUrl };
}

export async function resolveFabricTextureBase64(
  fabricId?: string,
  explicitBase64?: string
): Promise<{ mimeType: string; base64: string } | null> {
  if (explicitBase64 && explicitBase64.length > 50) {
    return parseDataUrl(explicitBase64);
  }
  if (!fabricId) return null;
  const fabric = await getFabricById(fabricId);
  if (!fabric?.texture_image_url) return null;

  if (fabric.texture_image_url.startsWith("data:image/")) {
    return parseDataUrl(fabric.texture_image_url);
  }

  if (isTrustedVercelBlobUrl(fabric.texture_image_url)) {
    try {
      const resp = await fetch(fabric.texture_image_url, { cache: "no-store" });
      if (resp.ok) {
        const mimeType = resp.headers.get("content-type")?.split(";")[0] || "image/jpeg";
        const buf = Buffer.from(await resp.arrayBuffer());
        return { mimeType, base64: buf.toString("base64") };
      }
    } catch {
      return null;
    }
  }

  const fullPath = resolveSafePublicPath(fabric.texture_image_url);
  if (fullPath && fs.existsSync(fullPath)) {
    const buf = fs.readFileSync(fullPath);
    const mimeType = fullPath.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
    return { mimeType, base64: buf.toString("base64") };
  }
  return null;
}

function clampPt(arr: number[] | undefined, def: [number, number]): [number, number] {
  if (!Array.isArray(arr) || arr.length < 2) return def;
  const x = Number.isFinite(arr[0]) ? Math.min(0.95, Math.max(0.05, arr[0])) : def[0];
  const y = Number.isFinite(arr[1]) ? Math.min(0.95, Math.max(0.05, arr[1])) : def[1];
  return [x, y];
}

function buildDeterministicStylistAdvice(
  modelType: GarmentModelType,
  fitStyle: FitStyle,
  poseAngle: PoseAngle,
  comboSolidEnabled: boolean
): { styling_advice_id: string; fit_note_id: string } {
  const modelLabel = MODEL_LABELS[modelType].id;
  const fitInfo = FIT_LABELS[fitStyle];
  const comboNote = comboSolidEnabled
    ? " Kombinasi lengan & kerah polos membuat fokus motif batik tulis di badan tetap menonjol sekaligus menghemat kebutuhan kain."
    : "";
  return {
    styling_advice_id: `Simulasi ${modelLabel} (${ANGLE_GUIDANCE_ID[poseAngle]}) memadukan guratan batik tulis Wukirsari dengan jatuhnya kain alami di tubuh Anda.${comboNote}`,
    fit_note_id: `Potongan ${fitInfo.id} (${fitInfo.deltaLabel} pada kalkulator penjahit) sudah diselaraskan antara bentuk 3D, Try-On, dan rumus meteran.`,
  };
}

const poseModelCooldown: Record<string, number> = {};
let imageGenQuotaCooldownUntil = 0;

async function runVisionPoseFitting(
  input: TryOnInput,
  buyer: { mimeType: string; base64: string },
  fabricTex: { mimeType: string; base64: string } | null,
  started: number,
  ephemeral_notice: string,
  warningCode?: SystemErrorCode,
  warningDetail?: string
): Promise<TryOnResult> {
  const modelLabel = MODEL_LABELS[input.model_type].id;
  const fitStyle: FitStyle = input.fit_style ?? "regular";
  const poseAngle: PoseAngle = input.pose_angle ?? "front";
  const defaultAdvice = buildDeterministicStylistAdvice(
    input.model_type,
    fitStyle,
    poseAngle,
    Boolean(input.combo_solid_enabled)
  );

  if (hasGeminiApiKey()) {
    const ai = getGeminiClient();
    const posePrompt = [
      `You are an expert Indonesian batik tailor & computer-vision pose estimator.`,
      `Inspect IMAGE 1 (the shopper's photo, expected angle=${poseAngle}) and IMAGE 2 (the batik tulis cloth for ${modelLabel}, fit=${fitStyle}).`,
      `Return normalized [x, y] in [0.0, 1.0] for neck_base, shoulder_left, shoulder_right, hip_left, hip_right, torso_tilt_deg (-15..15), ambient_tint_hex, styling_advice_id (2 concise polite Indonesian sentences), fit_note_id (1 concise Indonesian tailoring tip).`,
      `If no person is visible in IMAGE 1, set person_detected=false.`,
    ].join("\n");

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: posePrompt },
      { inlineData: { mimeType: buyer.mimeType, data: buyer.base64 } },
    ];
    if (fabricTex) {
      parts.push({ inlineData: { mimeType: fabricTex.mimeType, data: fabricTex.base64 } });
    }

    const allVisionModels = getVisionModelFallbackChain();
    const now = Date.now();
    const healthyModels = allVisionModels.filter((m) => (poseModelCooldown[m] ?? 0) <= now);
    const visionModels = healthyModels.length > 0 ? healthyModels : allVisionModels;
    // Hand off the remaining route budget: never let pose fitting push the
    // whole request past Vercel's 60s ceiling (started = route start).
    const poseDeadline = Math.min(Date.now() + 11_000, started + 53_000);

    for (const vm of visionModels) {
      const rem = poseDeadline - Date.now();
      if (rem < 3_000) break;
      const poseStartedAt = Date.now();
      try {
        const poseConfig: {
          responseMimeType: string;
          responseSchema: typeof POSE_LANDMARK_SCHEMA;
          temperature?: number;
        } = {
          responseMimeType: "application/json",
          responseSchema: POSE_LANDMARK_SCHEMA,
        };
        if (supportsLegacySamplingParams(vm)) {
          poseConfig.temperature = 0.15;
        }

        const resp = await new Promise<Awaited<ReturnType<typeof ai.models.generateContent>>>(
          (resolve, reject) => {
            const t = setTimeout(
              () => reject(new Error(`TIMEOUT_503:${vm}`)),
              Math.min(8_500, rem)
            );
            ai.models
              .generateContent({
                model: vm,
                contents: [{ role: "user", parts }],
                config: poseConfig,
              })
              .then(
                (v) => {
                  clearTimeout(t);
                  resolve(v);
                },
                (e) => {
                  clearTimeout(t);
                  reject(e);
                }
              );
          }
        );

        const text = resp.text;
        if (!text) {
          recordSpan("gemini.pose_fit", poseStartedAt, "error", { model: vm }, "EMPTY_RESPONSE");
          continue;
        }
        const parsed = JSON.parse(text) as Partial<BodyPoseLandmarks>;

        if (parsed.person_detected === false) {
          return {
            ok: false,
            error_code: "NO_PERSON_DETECTED",
            ephemeral_notice,
            transparency_badge:
              "Foto tidak menampilkan tubuh manusia secara jelas. Mohon unggah foto berdiri menghadap kamera.",
            error_message:
              "AI tidak mendeteksi tubuh pembeli pada foto ini. Mohon unggah foto 1 orang berdiri dengan cahaya cukup.",
          };
        }

        const sl = clampPt(parsed.shoulder_left, [0.35, 0.27]);
        const sr = clampPt(parsed.shoulder_right, [0.65, 0.27]);
        const hl = clampPt(parsed.hip_left, [0.38, 0.56]);
        const hr = clampPt(parsed.hip_right, [0.62, 0.56]);
        const nb = clampPt(parsed.neck_base, [
          (sl[0] + sr[0]) / 2,
          Math.min(sl[1], sr[1]) - 0.02,
        ]);

        const orderedSL: [number, number] = sl[0] <= sr[0] ? sl : sr;
        const orderedSR: [number, number] = sl[0] <= sr[0] ? sr : sl;
        const orderedHL: [number, number] = hl[0] <= hr[0] ? hl : hr;
        const orderedHR: [number, number] = hl[0] <= hr[0] ? hr : hl;

        const landmarks: BodyPoseLandmarks = {
          person_detected: true,
          detected_angle: poseAngle,
          neck_base: nb,
          shoulder_left: orderedSL,
          shoulder_right: orderedSR,
          hip_left: orderedHL,
          hip_right: orderedHR,
          torso_tilt_deg:
            typeof parsed.torso_tilt_deg === "number"
              ? Math.max(-15, Math.min(15, parsed.torso_tilt_deg))
              : 0,
          ambient_tint_hex:
            parsed.ambient_tint_hex && /^#[0-9a-fA-F]{6}$/.test(parsed.ambient_tint_hex)
              ? parsed.ambient_tint_hex
              : "#FFF8EE",
          styling_advice_id: parsed.styling_advice_id || defaultAdvice.styling_advice_id,
          fit_note_id: parsed.fit_note_id || defaultAdvice.fit_note_id,
        };

        const poseTokensIn = resp.usageMetadata?.promptTokenCount ?? 0;
        const poseTokensOut = resp.usageMetadata?.candidatesTokenCount ?? 0;
        recordSpan("gemini.pose_fit", poseStartedAt, "ok", {
          model: vm,
          tokens_in: poseTokensIn,
          tokens_out: poseTokensOut,
          est_cost_idr: estimateGeminiCostIdr(poseTokensIn, poseTokensOut, vm),
        });

        return {
          ok: true,
          mode: "vision_pose_3d_fitting",
          used_fallback: true,
          model_used: `${vm} (Pose Vision Cadangan) + 3D Overlay`,
          latency_ms: Date.now() - started,
          landmarks,
          styling_advice_id: landmarks.styling_advice_id,
          fit_note_id: landmarks.fit_note_id,
          ephemeral_notice,
          warning_code: warningCode ?? "VTON_GPU_BUSY",
          warning_detail: warningDetail,
          transparency_badge:
            "Mode Cadangan Overlay 3D (Server GPU Neural VTON sedang padat): Menampilkan proyeksi cepat baju 3D bermotif 100% kain asli. Klik 'Coba Engine VTON Lain' untuk hasil fotorealistik penuh.",
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        recordSpan("gemini.pose_fit", poseStartedAt, "error", { model: vm }, msg.slice(0, 200));
        if (/503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|404|NOT_FOUND|TIMEOUT_503/i.test(msg)) {
          poseModelCooldown[vm] = Date.now() + 3 * 60_000;
          continue;
        }
        break;
      }
    }
  }

  // Final deterministic fallback when BOTH Neural VTON and Gemini Vision are unreachable
  const fallbackLandmarks: BodyPoseLandmarks = {
    person_detected: true,
    detected_angle: poseAngle,
    neck_base: [0.5, 0.24],
    shoulder_left: [0.35, 0.27],
    shoulder_right: [0.65, 0.27],
    hip_left: [0.38, 0.56],
    hip_right: [0.62, 0.56],
    torso_tilt_deg: 0,
    ambient_tint_hex: "#FFF8EE",
    styling_advice_id: defaultAdvice.styling_advice_id,
    fit_note_id: defaultAdvice.fit_note_id,
  };

  return {
    ok: true,
    mode: "vision_pose_3d_fitting",
    used_fallback: true,
    model_used: `Overlay Cadangan (${modelLabel})`,
    latency_ms: Date.now() - started,
    landmarks: fallbackLandmarks,
    styling_advice_id: fallbackLandmarks.styling_advice_id,
    fit_note_id: fallbackLandmarks.fit_note_id,
    ephemeral_notice,
    warning_code: !hasGeminiApiKey() ? "API_KEY_MISSING" : (warningCode ?? "VTON_GPU_BUSY"),
    warning_detail: warningDetail,
    transparency_badge:
      "Mode Cadangan Lokal (GPU Neural VTON & Gemini sedang padat sementara): Baju 3D tetap dipasangkan otomatis; gunakan tombol solusi di atas untuk mencoba ulang atau membuka Pratinjau 3D 360°.",
  };
}

/**
 * 3-Tier Expert Multi-Angle Virtual Try-On Pipeline:
 * - Tier 1A (Primary Photorealistic): HuggingFace Neural VTON (Leffa -> IDM-VTON) using the exact
 *   studio-rendered 3D batik garment at matching angle (Depan / Samping / Belakang) & Fit!
 *   Completely removes the shopper's old shirt and drapes realistic folds & shadows!
 * - Tier 1B: Gemini Native Image Generation (auto-activates when billed Gemini image quota exists).
 * - Tier 2 (Honest Fallback): Vision Pose Fitting + explicit actionable <SystemAlertCard /> warning.
 */
export async function runEphemeralTryOn(input: TryOnInput): Promise<TryOnResult> {
  const ephemeral_notice =
    "Foto badan Anda diproses sementara di memori server dan tidak pernah disimpan ke database.";

  const started = Date.now();
  const fitStyle: FitStyle = input.fit_style ?? "regular";
  const poseAngle: PoseAngle = input.pose_angle ?? "front";
  const buyer = parseDataUrl(input.buyer_photo_base64);
  const fabricTex = await resolveFabricTextureBase64(input.fabric_id, input.fabric_texture_base64);
  const garmentRefRaw = input.garment_studio_base64 || input.garment_snapshot_base64;
  const garmentRef = garmentRefRaw?.startsWith("data:image/")
    ? parseDataUrl(garmentRefRaw)
    : fabricTex;

  const stylistAdvice = buildDeterministicStylistAdvice(
    input.model_type,
    fitStyle,
    poseAngle,
    Boolean(input.combo_solid_enabled)
  );

  // TIER 1A: Real Photorealistic Neural VTON (Leffa / IDM-VTON)
  let neuralErrorCode: SystemErrorCode | undefined;
  let neuralErrorDetail: string | undefined;

  if (garmentRef) {
    const vtonRes = await runNeuralVton({
      buyerBase64: buyer.base64,
      buyerMimeType: buyer.mimeType,
      garmentBase64: garmentRef.base64,
      garmentMimeType: garmentRef.mimeType,
      modelType: input.model_type,
      fitStyle,
      poseAngle,
      sanggitEnabled: Boolean(input.sanggit_enabled),
      comboSolidEnabled: Boolean(input.combo_solid_enabled),
      preferredEngine: input.preferred_engine ?? "auto",
    });

    if (vtonRes.ok && vtonRes.imageDataUrl) {
      return {
        ok: true,
        mode: "neural_vton",
        used_fallback: false,
        model_used: vtonRes.engineUsed,
        latency_ms: vtonRes.latencyMs,
        result_image_data_url: vtonRes.imageDataUrl,
        styling_advice_id: stylistAdvice.styling_advice_id,
        fit_note_id: stylistAdvice.fit_note_id,
        ephemeral_notice,
        transparency_badge:
          "Neural Virtual Try-On Fotorealistik: Baju lama diganti penuh mengikuti bentuk bahu, lengan & cahaya foto Anda dari pola 3D kain batik asli (cek detail canting mikro di tab 3D 360°).",
      };
    }

    neuralErrorCode = vtonRes.errorCode ?? "VTON_GPU_BUSY";
    neuralErrorDetail = vtonRes.errorDetail;
  }

  // TIER 1B: Gemini Native Image Generation (when billed API key has image quota and >= 18s budget remains)
  if (
    hasGeminiApiKey() &&
    Date.now() > imageGenQuotaCooldownUntil &&
    Date.now() - started < 38_000
  ) {
    const sanggitGuidance = input.sanggit_enabled
      ? "Align the batik pattern cleanly and symmetrically across the center front button placket (Sanggit tailoring)."
      : "Standard non-sanggit cutting.";
    const comboGuidance = input.combo_solid_enabled
      ? `Use matching solid matte cotton fabric (${input.combo_color_hex || "#1C1917"}) on the sleeves, collar/lapel, and cuffs while keeping the main torso in the authentic batik fabric.`
      : "Use full batik fabric across torso, sleeves, and collar.";

    const promptText = loadTryOnGarmentPrompt()
      .replaceAll("{{model_label}}", `${MODEL_LABELS[input.model_type].en} (${poseAngle} view)`)
      .replaceAll("{{model_cut_guidance}}", CUT_GUIDANCE[input.model_type])
      .replaceAll("{{fit_label}}", FIT_GUIDANCE[fitStyle])
      .replaceAll("{{sanggit_guidance}}", sanggitGuidance)
      .replaceAll("{{combo_guidance}}", comboGuidance);

    const neuralParts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [
      { text: promptText },
      { text: "IMAGE 1 — SHOPPER PHOTO:" },
      { inlineData: { mimeType: buyer.mimeType, data: buyer.base64 } },
    ];
    if (fabricTex) {
      neuralParts.push({ text: "IMAGE 2 — AUTHENTIC BATIK TULIS FABRIC TEXTURE:" });
      neuralParts.push({ inlineData: { mimeType: fabricTex.mimeType, data: fabricTex.base64 } });
    }
    if (garmentRef) {
      neuralParts.push({ text: "IMAGE 3 — 3D GARMENT SILHOUETTE REFERENCE:" });
      neuralParts.push({ inlineData: { mimeType: garmentRef.mimeType, data: garmentRef.base64 } });
    }

    const ai = getGeminiClient();
    const imageModels = Array.from(new Set([getTryOnModel(), "gemini-3.1-flash-image"]));

    for (const modelName of imageModels) {
      if (Date.now() - started > 40_000) break;
      const imgStartedAt = Date.now();
      const imgAttrs = { model: modelName, tier: "1b_gemini_image" };
      try {
        const imgConfig: {
          responseModalities: string[];
          imageConfig: { aspectRatio: string };
          temperature?: number;
        } = {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: { aspectRatio: "3:4" },
        };
        if (supportsLegacySamplingParams(modelName)) {
          imgConfig.temperature = 0.35;
        }

        const response = await new Promise<Awaited<ReturnType<typeof ai.models.generateContent>>>(
          (resolve, reject) => {
            const t = setTimeout(() => reject(new Error("TIMEOUT_IMAGE_GEN")), 11_000);
            ai.models
              .generateContent({
                model: modelName,
                contents: [{ role: "user", parts: neuralParts }],
                config: imgConfig,
              })
              .then(
                (v) => {
                  clearTimeout(t);
                  resolve(v);
                },
                (e) => {
                  clearTimeout(t);
                  reject(e);
                }
              );
          }
        );
        const outParts = response.candidates?.[0]?.content?.parts ?? [];
        for (const part of outParts) {
          if (part.inlineData?.data && part.inlineData?.mimeType) {
            const imgTokensIn = response.usageMetadata?.promptTokenCount ?? 0;
            const imgTokensOut = response.usageMetadata?.candidatesTokenCount ?? 0;
            recordSpan("gemini.image_gen", imgStartedAt, "ok", {
              ...imgAttrs,
              tokens_in: imgTokensIn,
              tokens_out: imgTokensOut,
              est_cost_idr: estimateGeminiImageCostIdr(imgTokensIn, imgTokensOut, modelName),
            });
            return {
              ok: true,
              mode: "neural_image",
              used_fallback: false,
              model_used: modelName,
              latency_ms: Date.now() - started,
              result_image_data_url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
              styling_advice_id: stylistAdvice.styling_advice_id,
              fit_note_id: stylistAdvice.fit_note_id,
              ephemeral_notice,
              transparency_badge:
                "Simulasi Full-Body AI (Gemini Image) untuk melihat siluet & kecocokan warna kulit; akurasi guratan canting 100% mengacu pada Pratinjau 3D 360°.",
            };
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        recordSpan("gemini.image_gen", imgStartedAt, "error", imgAttrs, msg.slice(0, 200));
        if (/429|quota|RESOURCE_EXHAUSTED/i.test(msg)) {
          imageGenQuotaCooldownUntil = Date.now() + 5 * 60_000;
          break;
        }
      }
    }
  }

  // TIER 2: Honest Graceful Fallback with Explicit Actionable Warning Code!
  return runVisionPoseFitting(
    input,
    buyer,
    fabricTex,
    started,
    ephemeral_notice,
    neuralErrorCode ?? "VTON_GPU_BUSY",
    neuralErrorDetail
  );
}
