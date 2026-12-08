import fs from "fs";
import path from "path";
import { MODEL_LABELS } from "@/core/cutting-engine";
import type { GarmentModelType } from "@/core/types";
import { getGeminiClient, getTryOnModel, hasGeminiApiKey } from "./gemini-client";

export interface TryOnInput {
  model_type: GarmentModelType;
  garment_snapshot_base64: string;
  buyer_photo_base64: string;
}

export interface TryOnResult {
  ok: boolean;
  used_fallback?: boolean;
  result_image_data_url?: string;
  ephemeral_notice: string;
  transparency_badge: string;
  error_message?: string;
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) return { mimeType: match[1], base64: match[2] };
  return { mimeType: "image/jpeg", base64: dataUrl };
}

/**
 * Ephemeral Virtual Try-On (NEVER writes buyer photo to disk/DB!).
 */
export async function runEphemeralTryOn(input: TryOnInput): Promise<TryOnResult> {
  const ephemeral_notice =
    "Foto Anda diproses sementara di memori server dan tidak pernah disimpan.";
  const transparency_badge =
    "Simulasi AI untuk kecocokan gaya & warna kulit; akurasi detail motif batik tulis mengacu pada Pratinjau 3D.";

  if (!hasGeminiApiKey()) {
    return {
      ok: false,
      used_fallback: true,
      ephemeral_notice,
      transparency_badge,
      error_message:
        "Mode Simulasi Try-On membutuhkan GEMINI_API_KEY aktif di server (.env.local). Gunakan Tab Pratinjau 3D 360° yang berjalan 100% langsung di browser tanpa API.",
    };
  }

  const promptPath = path.join(process.cwd(), "prompts", "v2", "try-on-garment.txt");
  const promptText = fs
    .readFileSync(promptPath, "utf-8")
    .replaceAll("{{model_label}}", MODEL_LABELS[input.model_type].en);

  const buyer = parseDataUrl(input.buyer_photo_base64);
  const garment = parseDataUrl(input.garment_snapshot_base64);

  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: getTryOnModel(),
    contents: [
      {
        role: "user",
        parts: [
          { text: promptText },
          { inlineData: { mimeType: buyer.mimeType, data: buyer.base64 } },
          { inlineData: { mimeType: garment.mimeType, data: garment.base64 } },
        ],
      },
    ],
    config: {
      responseModalities: ["IMAGE", "TEXT"],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part.inlineData?.data && part.inlineData?.mimeType) {
      return {
        ok: true,
        result_image_data_url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
        ephemeral_notice,
        transparency_badge,
      };
    }
  }

  return {
    ok: false,
    ephemeral_notice,
    transparency_badge,
    error_message:
      "Model gambar Gemini tidak mengembalikan pratinjau foto untuk input ini. Silakan gunakan Pratinjau 3D 360° untuk akurasi motif 100%.",
  };
}
