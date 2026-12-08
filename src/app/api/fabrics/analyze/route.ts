import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeFabricWithGemini } from "@/ai/analyze-fabric";
import { isSafeImageDataUrl } from "@/lib/security";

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

    const result = await analyzeFabricWithGemini(parsed.data);
    if (!result.ok) {
      return NextResponse.json(result, { status: 422 });
    }
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memproses foto kain.";
    const isRateLimit = /429|quota|exhausted|rate/i.test(msg);
    return NextResponse.json(
      {
        ok: false,
        error_code: isRateLimit ? "AI_RATE_LIMITED" : "INVALID_PAYLOAD",
        message_id: isRateLimit
          ? "Batas akses AI sementara tercapai. Silakan coba beberapa saat lagi atau gunakan kain sampel galeri."
          : "Terjadi kendala saat menganalisis foto. Mohon ulangi unggah foto kain.",
      },
      { status: isRateLimit ? 429 : 500 }
    );
  }
}
