import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeFabricWithGemini } from "@/ai/analyze-fabric";
import { runInTrace } from "@/ai/observability";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { isSafeImageDataUrl } from "@/lib/security";

export const runtime = "nodejs";
export const maxDuration = 60;

const AnalyzeSchema = z.object({
  image_base64: z.string().refine(isSafeImageDataUrl, {
    message: "Foto harus berformat JPEG, PNG, atau WebP (maks. ~5 MB).",
  }),
  length_cm: z.number().min(120).max(400).default(225),
  width_cm: z.number().min(80).max(160).default(115),
  price_idr: z.number().min(50000).max(25000000).default(750000),
  dye_type: z.enum(["alam", "sintetis"]).default("alam"),
  user_motif_hint: z.string().max(100).optional().default(""),
  prompt_version: z.enum(["v1", "v2"]).optional().default("v2"),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(req, { key: "analyze", limit: 10 });
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  try {
    const body = await req.json();
    const parsed = AnalyzeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error_code: "INVALID_PAYLOAD",
          message_id: "Data foto atau ukuran kain belum lengkap.",
        },
        { status: 400 }
      );
    }

    const result = await runInTrace(
      "web",
      () => analyzeFabricWithGemini(parsed.data),
      { route: "fabrics/analyze" }
    );
    if (!result.ok) {
      return NextResponse.json(result, { status: 422 });
    }
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memproses foto kain.";
    const isApiKeyMissing = /GEMINI_API_KEY|API_KEY_INVALID|API key/i.test(msg);
    const isRateLimit = /429|quota|exhausted|rate/i.test(msg);
    const isOverloaded = /503|UNAVAILABLE|TIMEOUT|overloaded/i.test(msg);
    const errorCode = isApiKeyMissing
      ? "API_KEY_MISSING"
      : isRateLimit
        ? "AI_QUOTA_EXCEEDED"
        : isOverloaded
          ? "AI_OVERLOADED"
          : "BACKEND_UNREACHABLE";
    const status = isRateLimit ? 429 : isOverloaded ? 503 : 500;
    return NextResponse.json(
      {
        ok: false,
        error_code: errorCode,
        message_id: isApiKeyMissing
          ? "GEMINI_API_KEY belum terpasang atau tidak valid di server (.env.local)."
          : isRateLimit
            ? "Kuota harian API AI sementara tercapai (429). Tunggu sebentar, ganti API key di .env.local, atau gunakan kain sampel galeri."
            : isOverloaded
              ? "Server Gemini Vision sedang padat sementara (503). Klik Coba Lagi untuk otomatis berpindah ke model cadangan."
              : "Terjadi kendala pada server AI saat menganalisis foto. Anda tetap bisa melanjutkan dengan tombol \"Lanjutkan Foto Ini (Tanpa AI)\" atau mengulangi unggah.",
      },
      { status }
    );
  }
}
