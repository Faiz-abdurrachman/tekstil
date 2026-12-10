import { NextResponse } from "next/server";
import { z } from "zod";
import { runEphemeralTryOn } from "@/ai/try-on";
import { runInTrace } from "@/ai/observability";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { FABRIC_ID_REGEX, HEX_COLOR_REGEX, isSafeImageDataUrl } from "@/lib/security";

export const runtime = "nodejs";
export const maxDuration = 60;

const SafeRasterImage = z.string().refine(isSafeImageDataUrl, {
  message: "Format gambar harus JPEG, PNG, atau WebP (maks. ~5 MB).",
});

const TryOnSchema = z.object({
  fabric_id: z.string().regex(FABRIC_ID_REGEX).optional(),
  fabric_texture_base64: SafeRasterImage.optional(),
  model_type: z.enum(["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"]),
  fit_style: z.enum(["regular", "slim", "relaxed"]).optional().default("regular"),
  pose_angle: z.enum(["front", "side", "back"]).optional().default("front"),
  preferred_engine: z
    .enum(["auto", "fal_fashn", "leffa", "idm_vton", "ootd"])
    .optional()
    .default("auto"),
  sanggit_enabled: z.boolean().optional().default(true),
  combo_solid_enabled: z.boolean().optional().default(false),
  combo_color_hex: z.string().regex(HEX_COLOR_REGEX).optional().default("#1C1917"),
  garment_snapshot_base64: SafeRasterImage.optional(),
  garment_studio_base64: SafeRasterImage.optional(),
  buyer_photo_base64: SafeRasterImage,
});

export async function POST(req: Request) {
  const limit = checkRateLimit(req, { key: "try-on", limit: 10 });
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  try {
    const body = await req.json();
    const parsed = TryOnSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error_code: "INVALID_PAYLOAD",
          error_message:
            "Foto pembeli atau pilihan potongan baju belum valid (gunakan JPG/PNG/WebP maks. ~5 MB).",
        },
        { status: 400 }
      );
    }

    const res = await runInTrace("web", () => runEphemeralTryOn(parsed.data), {
      route: "try-on",
    });
    return NextResponse.json(res, { status: res.ok ? 200 : 422 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    const errorCode = /429|quota|exhausted/i.test(msg)
      ? "AI_QUOTA_EXCEEDED"
      : /503|timeout|unavailable/i.test(msg)
        ? "AI_OVERLOADED"
        : "UNKNOWN_ERROR";
    return NextResponse.json(
      {
        ok: false,
        error_code: errorCode,
        ephemeral_notice: "Foto Anda tidak disimpan di server.",
        transparency_badge:
          "Simulasi Full-Body AI sedang terkendala; akurasi motif tetap dapat dicek langsung di Pratinjau 3D 360°.",
        error_message:
          "Simulasi Try-On sedang tidak tersedia sementara. Silakan klik tombol solusi di bawah untuk mencoba ulang atau beralih ke 3D 360°.",
      },
      { status: errorCode === "AI_QUOTA_EXCEEDED" ? 429 : 500 }
    );
  }
}
