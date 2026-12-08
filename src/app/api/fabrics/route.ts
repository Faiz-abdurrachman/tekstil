import { NextResponse } from "next/server";
import { z } from "zod";
import { SAMPLE_ARTISAN_GROUPS } from "@/data/sample-partners";
import { listAllFabrics, saveFabric } from "@/lib/storage";
import type { FabricItem } from "@/core/types";

const CreateFabricSchema = z.object({
  group_id: z.string().default("grp_karang_kulon_a"),
  motif_name: z.string().min(2).max(120),
  motif_status: z.enum(["confirmed", "needs_artisan_confirmation"]).default("confirmed"),
  ai_motif_confidence: z.number().min(0).max(1).default(0.75),
  length_cm: z.number().min(120).max(400),
  width_cm: z.number().min(80).max(160),
  price_idr: z.number().min(50000).max(25000000),
  dye_type: z.enum(["alam", "sintetis"]),
  original_image_data_url: z.string().min(20),
  texture_image_data_url: z.string().min(20),
  corners_norm: z
    .tuple([
      z.tuple([z.number(), z.number()]),
      z.tuple([z.number(), z.number()]),
      z.tuple([z.number(), z.number()]),
      z.tuple([z.number(), z.number()]),
    ])
    .default([
      [0.05, 0.05],
      [0.95, 0.05],
      [0.95, 0.95],
      [0.05, 0.95],
    ]),
  palette_hex: z.array(z.string()).default(["#4A2E1B", "#D9C3A3", "#1E3A5F"]),
  story_id: z.string().min(10),
  story_en: z.string().min(10),
  recommended_models: z
    .array(z.enum(["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"]))
    .default(["kemeja_panjang", "outer_modern"]),
});

export async function GET() {
  const fabrics = listAllFabrics();
  return NextResponse.json({ ok: true, fabrics });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateFabricSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message_id: "Isian kain belum lengkap.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const grp =
      SAMPLE_ARTISAN_GROUPS.find((g) => g.id === d.group_id) ?? SAMPLE_ARTISAN_GROUPS[0];
    const rand = Math.random().toString(36).slice(2, 6);
    const id = `kain_wkr_${rand}`;
    const count = listAllFabrics().length + 1;
    const code = `WKR-2026-${String(count).padStart(3, "0")}`;
    const now = new Date().toISOString();

    const item: FabricItem = {
      id,
      code,
      group_id: grp.id,
      group_name: grp.display_name,
      dusun: grp.dusun,
      motif_name: d.motif_name.trim(),
      motif_status: d.motif_status,
      ai_motif_confidence: d.ai_motif_confidence,
      length_cm: d.length_cm,
      width_cm: d.width_cm,
      price_idr: d.price_idr,
      dye_type: d.dye_type,
      process_label:
        d.dye_type === "alam"
          ? "Batik tulis tangan (pewarna alam)"
          : "Batik tulis tangan (pewarna sintetis)",
      original_image_url: d.original_image_data_url,
      texture_image_url: d.texture_image_data_url,
      corners_norm: d.corners_norm,
      palette_hex: d.palette_hex,
      story_id: d.story_id,
      story_en: d.story_en,
      recommended_models: d.recommended_models,
      publish_status: "published",
      scan_count: 1,
      created_at: now,
      approved_at: now,
    };

    saveFabric(item);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.json(
      {
        ok: true,
        fabric: item,
        share_url: `${baseUrl}/reka/${id}`,
        qr_payload: `${baseUrl}/reka/${id}?src=qr_gallery`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message_id: "Gagal menyimpan data kain." },
      { status: 500 }
    );
  }
}
