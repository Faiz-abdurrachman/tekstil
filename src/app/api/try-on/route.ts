import { NextResponse } from "next/server";
import { z } from "zod";
import { runEphemeralTryOn } from "@/ai/try-on";

const TryOnSchema = z.object({
  model_type: z.enum(["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"]),
  garment_snapshot_base64: z.string().min(50),
  buyer_photo_base64: z.string().min(50),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = TryOnSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error_message: "Foto pembeli atau pratinjau baju belum lengkap." },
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
          "Simulasi AI untuk kecocokan gaya; akurasi motif mengacu pada Pratinjau 3D.",
        error_message:
          "Simulasi Try-On sedang tidak tersedia. Gunakan Pratinjau 3D 360° yang berjalan langsung di browser.",
      },
      { status: 500 }
    );
  }
}
