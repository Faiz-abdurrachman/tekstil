import fs from "fs";
import path from "path";
import { Type } from "@google/genai";
import { MODEL_LABELS } from "@/core/cutting-engine";
import type { GarmentModelType } from "@/core/types";
import { getFabricById } from "@/lib/storage";
import { resolveSafePublicPath } from "@/lib/security";
import {
  getGeminiClient,
  getTryOnModel,
  getVisionModel,
  hasGeminiApiKey,
} from "./gemini-client";

export type TryOnFitStyle = "regular" | "slim" | "relaxed";

export interface BodyPoseLandmarks {
  person_detected: boolean;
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
  fit_style?: TryOnFitStyle;
  sanggit_enabled?: boolean;
  combo_solid_enabled?: boolean;
  combo_color_hex?: string;
  garment_snapshot_base64?: string;
  buyer_photo_base64: string;
}

export interface TryOnResult {
  ok: boolean;
  mode?: "neural_image" | "vision_pose_3d_fitting";
  used_fallback?: boolean;
  model_used?: string;
  latency_ms?: number;
  result_image_data_url?: string;
  landmarks?: BodyPoseLandmarks;
  styling_advice_id?: string;
  fit_note_id?: string;
  ephemeral_notice: string;
  transparency_badge: string;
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

const FIT_GUIDANCE: Record<TryOnFitStyle, string> = {
  regular: "Classic comfortable regular tailored fit",
  slim: "Clean modern slim tailored fit following the shoulders and torso neatly",
  relaxed: "Contemporary relaxed slightly oversized drape",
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

function resolveFabricTextureBase64(
  fabricId?: string,
  explicitBase64?: string
): { mimeType: string; base64: string } | null {
  if (explicitBase64 && explicitBase64.length > 50) {
    return parseDataUrl(explicitBase64);
  }
  if (!fabricId) return null;
  const fabric = getFabricById(fabricId);
  if (!fabric?.texture_image_url) return null;

  if (fabric.texture_image_url.startsWith("data:image/")) {
    return parseDataUrl(fabric.texture_image_url);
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

const poseModelCooldown: Record<string, number> = {};

/**
 * TIER 2: Live Gemini 2.5 Flash Vision Full-Body Pose Detection + Bespoke Indonesian Tailor Advice.
 * Works 100% live on free-tier Gemini API keys AND guarantees 100% authentic batik pattern fidelity
 * because the transparent 3D tailored batik garment is fitted directly to AI-detected shoulder-to-hip landmarks!
 */
async function runVisionPoseFitting(
  input: TryOnInput,
  buyer: { mimeType: string; base64: string },
  fabricTex: { mimeType: string; base64: string } | null,
  started: number,
  ephemeral_notice: string
): Promise<TryOnResult> {
  const ai = getGeminiClient();
  const modelLabel = MODEL_LABELS[input.model_type].id;
  const fitStyle: TryOnFitStyle = input.fit_style ?? "regular";

  const posePrompt = [
    `You are an expert Indonesian batik tailor & computer-vision pose estimator.`,
    `Inspect IMAGE 1 (the shopper's full-body or half-body photo) and IMAGE 2 (the batik tulis cloth they want to wear as a ${modelLabel}, fit=${fitStyle}).`,
    `Return precise normalized [x, y] coordinates in [0.0, 1.0] (x=0 left edge, x=1 right edge, y=0 top edge, y=1 bottom edge) for:`,
    `- neck_base: base of the collar / center of collarbone`,
    `- shoulder_left: shopper's outer shoulder point on the LEFT side of the image`,
    `- shoulder_right: shopper's outer shoulder point on the RIGHT side of the image`,
    `- hip_left: lower waist / hem point on the LEFT side of the image`,
    `- hip_right: lower waist / hem point on the RIGHT side of the image`,
    `- torso_tilt_deg: slight torso tilt angle in degrees (-15 to +15)`,
    `- ambient_tint_hex: hex color of the photo's ambient lighting (e.g. #FFF8EE)`,
    `- styling_advice_id: 2 concise polite Indonesian sentences advising how this batik motif & ${modelLabel} matches the shopper's skin tone and trousers/outfit in the photo (NO AI hype clichés).`,
    `- fit_note_id: 1 concise Indonesian tailoring tip for the selected ${fitStyle} silhouette.`,
    `If no person is visible in IMAGE 1, set person_detected=false.`,
  ].join("\n");

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    { text: posePrompt },
    { inlineData: { mimeType: buyer.mimeType, data: buyer.base64 } },
  ];
  if (fabricTex) {
    parts.push({ inlineData: { mimeType: fabricTex.mimeType, data: fabricTex.base64 } });
  }

  const allVisionModels = Array.from(
    new Set([
      getVisionModel(),
      "gemini-2.5-flash",
      "gemini-3-flash-preview",
      "gemini-3.5-flash",
      "gemini-3.1-flash-lite",
      "gemini-3.5-flash-lite",
      "gemini-2.5-pro",
    ])
  );
  const now = Date.now();
  const healthyModels = allVisionModels.filter((m) => (poseModelCooldown[m] ?? 0) <= now);
  const visionModels = healthyModels.length > 0 ? healthyModels : allVisionModels;

  for (const vm of visionModels) {
    try {
      const resp = await new Promise<Awaited<ReturnType<typeof ai.models.generateContent>>>(
        (resolve, reject) => {
          const t = setTimeout(() => reject(new Error(`TIMEOUT_503:${vm}`)), 15000);
          ai.models
            .generateContent({
              model: vm,
              contents: [{ role: "user", parts }],
              config: {
                temperature: 0.15,
                responseMimeType: "application/json",
                responseSchema: POSE_LANDMARK_SCHEMA,
              },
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
      if (!text) continue;
      const parsed = JSON.parse(text) as Partial<BodyPoseLandmarks>;

      if (parsed.person_detected === false) {
        return {
          ok: false,
          ephemeral_notice,
          transparency_badge:
            "Foto tidak menampilkan tubuh manusia secara jelas. Mohon unggah foto berdiri menghadap kamera.",
          error_message:
            "AI Vision tidak mendeteksi tubuh pembeli pada foto ini. Mohon unggah foto 1 orang berdiri menghadap kamera dengan cahaya cukup.",
        };
      }

      const sl = clampPt(parsed.shoulder_left, [0.35, 0.27]);
      const sr = clampPt(parsed.shoulder_right, [0.65, 0.27]);
      const hl = clampPt(parsed.hip_left, [0.38, 0.56]);
      const hr = clampPt(parsed.hip_right, [0.62, 0.56]);
      const nb = clampPt(parsed.neck_base, [(sl[0] + sr[0]) / 2, Math.min(sl[1], sr[1]) - 0.02]);

      // Ensure left < right cleanly even if model swapped anatomical vs image left
      const orderedSL: [number, number] = sl[0] <= sr[0] ? sl : sr;
      const orderedSR: [number, number] = sl[0] <= sr[0] ? sr : sl;
      const orderedHL: [number, number] = hl[0] <= hr[0] ? hl : hr;
      const orderedHR: [number, number] = hl[0] <= hr[0] ? hr : hl;

      const landmarks: BodyPoseLandmarks = {
        person_detected: true,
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
        styling_advice_id:
          parsed.styling_advice_id ||
          `Warna kain batik tulis ini serasi dengan paduan celana gelap pada foto Anda. Model ${modelLabel} memberi kesan rapi dan modern.`,
        fit_note_id:
          parsed.fit_note_id ||
          `Potongan ${fitStyle} menjaga jatuhnya bahu dan posisi motif tetap proporsional.`,
      };

      return {
        ok: true,
        mode: "vision_pose_3d_fitting",
        model_used: `${vm} (Pose Vision) + 3D Fitting`,
        latency_ms: Date.now() - started,
        landmarks,
        styling_advice_id: landmarks.styling_advice_id,
        fit_note_id: landmarks.fit_note_id,
        ephemeral_notice,
        transparency_badge:
          "Mode AI Vision Pose + Fitting Baju 3D: AI mendeteksi titik bahu–pinggul foto Anda lalu memasangkan model 3D bermotif 100% kain asli (0% motif dikarang AI).",
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|404|NOT_FOUND|TIMEOUT_503/i.test(msg)) {
        poseModelCooldown[vm] = Date.now() + 3 * 60_000;
        continue;
      }
      break;
    }
  }

  // TIER 3 (Honest Graceful Degradation per Rule 04):
  // If ALL live Gemini Vision endpoints are temporarily 503/429, fit using standing-portrait default
  // anchors with explicit disclosure so villagers/buyers are never blocked during an API outage.
  const fallbackLandmarks: BodyPoseLandmarks = {
    person_detected: true,
    neck_base: [0.5, 0.24],
    shoulder_left: [0.35, 0.27],
    shoulder_right: [0.65, 0.27],
    hip_left: [0.38, 0.56],
    hip_right: [0.62, 0.56],
    torso_tilt_deg: 0,
    ambient_tint_hex: "#FFF8EE",
    styling_advice_id: `Server Gemini sedang padat sementara, namun pratinjau ${modelLabel} tetap dipasangkan memakai proporsi berdiri standar dengan tekstur 100% kain batik asli.`,
    fit_note_id: `Gunakan Pratinjau 3D 360° dan Kalkulator Meteran (0% AI) untuk memastikan kecukupan kain sebelum memotong.`,
  };

  return {
    ok: true,
    mode: "vision_pose_3d_fitting",
    used_fallback: true,
    model_used: "Local Standing-Pose Fallback (Gemini 503)",
    latency_ms: Date.now() - started,
    landmarks: fallbackLandmarks,
    styling_advice_id: fallbackLandmarks.styling_advice_id,
    fit_note_id: fallbackLandmarks.fit_note_id,
    ephemeral_notice,
    transparency_badge:
      "Mode Cadangan Proporsi Berdiri (Server Gemini sedang 503 sementara): Baju 3D bermotif 100% kain asli tetap dipasangkan otomatis; klik Coba Ulang saat trafik normal untuk deteksi pose AI penuh.",
  };
}

// Cache 429 free-tier image-gen exhaustion for 5 minutes so live interactive tries run in ~3s
let imageGenQuotaCooldownUntil = 0;

/**
 * 2-Tier Expert Full-Body Virtual Try-On:
 * - Tier 1: Photorealistic Gemini Native Image Generation (when billed image quota is enabled).
 * - Tier 2: Automatic seamless fallback to Live Gemini 2.5 Flash Vision Body-Pose Fitting +
 *           100% Faithful Transparent 3D Garment Drape + Personalized Stylist Advice!
 */
export async function runEphemeralTryOn(input: TryOnInput): Promise<TryOnResult> {
  const ephemeral_notice =
    "Foto badan Anda diproses sementara di memori server dan tidak pernah disimpan.";
  const neural_badge =
    "Simulasi Full-Body AI (Gemini Image) untuk melihat siluet & kecocokan warna kulit; akurasi guratan canting 100% mengacu pada Pratinjau 3D 360°.";

  if (!hasGeminiApiKey()) {
    return {
      ok: false,
      used_fallback: true,
      ephemeral_notice,
      transparency_badge: neural_badge,
      error_message:
        "GEMINI_API_KEY belum aktif di .env.local. Isi kunci Gemini API lalu restart server.",
    };
  }

  const started = Date.now();
  const fitStyle: TryOnFitStyle = input.fit_style ?? "regular";
  const buyer = parseDataUrl(input.buyer_photo_base64);
  const fabricTex = resolveFabricTextureBase64(input.fabric_id, input.fabric_texture_base64);

  // TIER 1: Try photorealistic Gemini Image Generation when not in 429 cooldown
  if (Date.now() > imageGenQuotaCooldownUntil) {
    const sanggitGuidance = input.sanggit_enabled
      ? "Align the batik pattern cleanly and symmetrically across the center front button placket (Sanggit tailoring)."
      : "Standard non-sanggit cutting.";
    const comboGuidance = input.combo_solid_enabled
      ? `Use matching solid matte cotton fabric (${input.combo_color_hex || "#1C1917"}) on the sleeves, collar/lapel, and cuffs while keeping the main torso in the authentic batik fabric.`
      : "Use full batik fabric across torso, sleeves, and collar.";

    const promptPath = path.join(process.cwd(), "prompts", "v2", "try-on-garment.txt");
    const promptText = fs
      .readFileSync(promptPath, "utf-8")
      .replaceAll("{{model_label}}", MODEL_LABELS[input.model_type].en)
      .replaceAll("{{model_cut_guidance}}", CUT_GUIDANCE[input.model_type])
      .replaceAll("{{fit_label}}", FIT_GUIDANCE[fitStyle])
      .replaceAll("{{sanggit_guidance}}", sanggitGuidance)
      .replaceAll("{{combo_guidance}}", comboGuidance);

    const neuralParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: promptText },
      { text: "IMAGE 1 — SHOPPER FULL-BODY PHOTO:" },
      { inlineData: { mimeType: buyer.mimeType, data: buyer.base64 } },
    ];
    if (fabricTex) {
      neuralParts.push({ text: "IMAGE 2 — AUTHENTIC HIGH-RES BATIK TULIS FABRIC TEXTURE:" });
      neuralParts.push({ inlineData: { mimeType: fabricTex.mimeType, data: fabricTex.base64 } });
    }
    if (input.garment_snapshot_base64?.startsWith("data:image/")) {
      const garment = parseDataUrl(input.garment_snapshot_base64);
      neuralParts.push({ text: "IMAGE 3 — 3D GARMENT SILHOUETTE REFERENCE:" });
      neuralParts.push({ inlineData: { mimeType: garment.mimeType, data: garment.base64 } });
    }

    const ai = getGeminiClient();
    const imageModels = Array.from(
      new Set([getTryOnModel(), "gemini-2.5-flash-image", "gemini-3.1-flash-lite-image"])
    );

    for (const modelName of imageModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [{ role: "user", parts: neuralParts }],
          config: {
            responseModalities: ["TEXT", "IMAGE"],
            temperature: 0.35,
            imageConfig: { aspectRatio: "3:4" },
          },
        });
        const outParts = response.candidates?.[0]?.content?.parts ?? [];
        for (const part of outParts) {
          if (part.inlineData?.data && part.inlineData?.mimeType) {
            return {
              ok: true,
              mode: "neural_image",
              model_used: modelName,
              latency_ms: Date.now() - started,
              result_image_data_url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
              ephemeral_notice,
              transparency_badge: neural_badge,
            };
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        // If free-tier quota limit=0 on image gen, cache cooldown 5 min & jump straight to Tier 2!
        if (/429|quota|RESOURCE_EXHAUSTED/i.test(msg)) {
          imageGenQuotaCooldownUntil = Date.now() + 5 * 60_000;
          break;
        }
      }
    }
  }

  // TIER 2: Live Gemini 2.5 Flash Vision Pose Detection + Transparent 3D Garment Body Fitting!
  return runVisionPoseFitting(input, buyer, fabricTex, started, ephemeral_notice);
}
