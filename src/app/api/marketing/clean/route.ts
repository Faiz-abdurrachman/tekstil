import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getGeminiClient,
  getTryOnModel,
  hasGeminiApiKey,
  supportsLegacySamplingParams,
} from "@/ai/gemini-client";
import { recordSpan, runInTrace } from "@/ai/observability";
import { estimateGeminiImageCostIdr } from "@/ai/pricing";
import { loadCleanScenePrompt } from "@/ai/prompt-fallbacks";
import { resolveFabricTextureBase64 } from "@/ai/try-on";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { FABRIC_ID_REGEX } from "@/lib/security";

export const runtime = "nodejs";
export const maxDuration = 60;

const SCENE_GUIDANCE: Record<string, string> = {
  meja_kayu:
    "The cloth lies flat on a warm teak wooden table, soft daylight from a nearby window, subtle natural shadows, a few dried leaves at the edge.",
  flatlay:
    "A clean, bright flat-lay on a neutral off-white paper background with soft even studio lighting and gentle shadows.",
  model_polos:
    "The cloth is draped over a plain matte mannequin torso wearing a solid cream shirt underneath; only the cloth pattern is visible and unchanged.",
};

const CleanSchema = z.object({
  fabric_id: z.string().regex(FABRIC_ID_REGEX),
  scene: z.enum(["meja_kayu", "flatlay", "model_polos"]).default("flatlay"),
});

type GenResponse = Awaited<ReturnType<ReturnType<typeof getGeminiClient>["models"]["generateContent"]>>;

function withTimeout(promise: Promise<GenResponse>, ms: number): Promise<GenResponse> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("TIMEOUT_IMAGE_GEN")), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

export async function POST(req: Request) {
  const limit = checkRateLimit(req, { key: "marketing-clean", limit: 6 });
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  if (!hasGeminiApiKey()) {
    return NextResponse.json(
      {
        ok: false,
        error_code: "API_KEY_MISSING",
        message_id: "Fitur foto latar bersih memerlukan kunci API Gemini di server. Kartu komposit dan caption tetap bisa dipakai.",
      },
      { status: 503 }
    );
  }

  let parsedBody: z.infer<typeof CleanSchema>;
  try {
    parsedBody = CleanSchema.parse(await req.json());
  } catch {
    return NextResponse.json(
      { ok: false, error_code: "INVALID_PAYLOAD", message_id: "Permintaan foto latar bersih tidak valid." },
      { status: 400 }
    );
  }

  const texture = await resolveFabricTextureBase64(parsedBody.fabric_id);
  if (!texture) {
    return NextResponse.json(
      { ok: false, error_code: "FABRIC_NOT_FOUND", message_id: "Foto kain tidak ditemukan untuk kain ini." },
      { status: 404 }
    );
  }

  const started = Date.now();
  try {
    const result = await runInTrace(
      "web",
      async () => {
        const ai = getGeminiClient();
        const prompt = loadCleanScenePrompt().replaceAll(
          "{{scene_guidance}}",
          SCENE_GUIDANCE[parsedBody.scene]
        );
        const models = Array.from(new Set([getTryOnModel(), "gemini-3.1-flash-image"]));
        let lastError = "no model produced an image";

        for (const model of models) {
          if (Date.now() - started > 45_000) break;
          const attemptStartedAt = Date.now();
          try {
            const config: {
              responseModalities: string[];
              imageConfig: { aspectRatio: string };
              temperature?: number;
            } = {
              responseModalities: ["TEXT", "IMAGE"],
              imageConfig: { aspectRatio: "1:1" },
            };
            if (supportsLegacySamplingParams(model)) config.temperature = 0.2;

            const response = await withTimeout(
              ai.models.generateContent({
                model,
                contents: [
                  {
                    role: "user",
                    parts: [
                      { text: prompt },
                      { inlineData: { mimeType: texture.mimeType, data: texture.base64 } },
                    ],
                  },
                ],
                config,
              }),
              35_000
            );

            const parts = response.candidates?.[0]?.content?.parts ?? [];
            const imagePart = parts.find((p) => p.inlineData?.data && p.inlineData?.mimeType);
            if (!imagePart?.inlineData?.data || !imagePart.inlineData.mimeType) {
              throw new Error("NO_IMAGE_PART");
            }

            const tokensIn = response.usageMetadata?.promptTokenCount ?? 0;
            const tokensOut = response.usageMetadata?.candidatesTokenCount ?? 0;
            recordSpan("gemini.clean_image", attemptStartedAt, "ok", {
              model,
              scene: parsedBody.scene,
              tokens_in: tokensIn,
              tokens_out: tokensOut,
              est_cost_idr: estimateGeminiImageCostIdr(tokensIn, tokensOut, model),
            });

            return {
              image_data_url: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`,
              model_used: model,
              latency_ms: Date.now() - started,
            };
          } catch (err) {
            lastError = err instanceof Error ? err.message : String(err);
            recordSpan("gemini.clean_image", attemptStartedAt, "error", { model, scene: parsedBody.scene }, lastError.slice(0, 200));
            if (/429|quota|RESOURCE_EXHAUSTED/i.test(lastError)) break;
          }
        }

        throw new Error(lastError);
      },
      { route: "marketing/clean", scene: parsedBody.scene }
    );

    return NextResponse.json({
      ok: true,
      scene: parsedBody.scene,
      ...result,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return NextResponse.json(
      {
        ok: false,
        error_code: /429|quota/i.test(msg) ? "AI_QUOTA_EXCEEDED" : "AI_OVERLOADED",
        message_id:
          "Foto latar bersih sedang tidak tersedia. Kartu komposit dan caption tetap bisa dipakai. Coba lagi nanti.",
      },
      { status: 502 }
    );
  }
}
