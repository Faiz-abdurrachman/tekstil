import { NextResponse } from "next/server";
import { z } from "zod";
import { runEphemeralTryOn } from "@/ai/try-on";
import { FABRIC_ID_REGEX, HEX_COLOR_REGEX, isSafeImageDataUrl } from "@/lib/security";

const SafeRasterImage = z.string().refine(isSafeImageDataUrl, {
  message: "Format gambar harus JPEG, PNG, atau WebP (maks. ~5 MB).",
});

const TryOnSchema = z.object({
  fabric_id: z.string().regex(FABRIC_ID_REGEX).optional(),
  fabric_texture_base64: SafeRasterImage.optional(),
  model_type: z.enum(["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"]),
  fit_style: z.enum(["regular", "slim", "relaxed"]).optional().default("regular"),
  sanggit_enabled: z.boolean().optional().default(true),
  combo_solid_enabled: z.boolean().optional().default(false),
  combo_color_hex: z.string().regex(HEX_COLOR_REGEX).optional().default("#1C1917"),
  garment_snapshot_base64: SafeRasterImage.optional(),
  buyer_photo_base64: SafeRasterImage,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = TryOnSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error_message: "Foto pembeli atau pilihan model baju belum lengkap." },
        { status: 400 }
      );
    }

    const res = await runEphemeralTryOn(parsed.data);
    return NextResponse.json(res, { status: res.ok ? 200 : 422 });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        ephemeral_notice: "Foto Anda tidak disimpan di server.",
        transparency_badge:
          "Simulasi Full-Body AI untuk kecocokan gaya; akurasi motif mengacu pada Pratinjau 3D.",
        error_message:
          "Simulasi Try-On sedang tidak tersedia. Gunakan Pratinjau 3D 360° yang berjalan langsung di browser.",
      },
      { status: 500 }
    );
  }
}
