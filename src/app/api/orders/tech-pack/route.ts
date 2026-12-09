import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateFabricCutting } from "@/core/cutting-engine";
import { formatTailorWaMessage } from "@/core/wa-formatter";
import { SAMPLE_TAILORS } from "@/data/sample-partners";
import { FABRIC_ID_REGEX, HEX_COLOR_REGEX } from "@/lib/security";
import { getFabricById } from "@/lib/storage";

const TechPackSchema = z.object({
  fabric_id: z.string().regex(FABRIC_ID_REGEX),
  tailor_id: z.string().max(48).default("tlr_wkr_01"),
  model_type: z.enum(["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"]),
  fit_style: z.enum(["slim", "regular", "relaxed"]).optional().default("regular"),
  size_mode: z.enum(["standard", "custom"]).default("standard"),
  size_code: z.enum(["S", "M", "L", "XL", "XXL"]).default("L"),
  measurements_cm: z
    .object({
      chest_cm: z.number().min(75).max(160),
      length_cm: z.number().min(55).max(145),
      sleeve_cm: z.number().min(15).max(80),
    })
    .nullable()
    .optional(),
  uv_offset_x: z.number().min(-0.5).max(0.5).default(0),
  uv_offset_y: z.number().min(-0.5).max(0.5).default(0),
  uv_scale: z.number().min(0.5).max(2.0).default(1.1),
  sanggit_enabled: z.boolean().default(true),
  combo_solid_enabled: z.boolean().default(false),
  combo_color_hex: z.string().regex(HEX_COLOR_REGEX).default("#1C1917"),
  wa_language: z.enum(["id", "jv_krama"]).default("id"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = TechPackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message_id: "Parameter pesanan jahit tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const fabric = await getFabricById(d.fabric_id);
    if (!fabric) {
      return NextResponse.json(
        { ok: false, message_id: "Kain tidak ditemukan." },
        { status: 404 }
      );
    }

    const tailor = SAMPLE_TAILORS.find((t) => t.id === d.tailor_id) ?? SAMPLE_TAILORS[0];
    const cutting = calculateFabricCutting({
      model_type: d.model_type,
      fit_style: d.fit_style,
      fabric_length_cm: fabric.length_cm,
      fabric_width_cm: fabric.width_cm,
      size_mode: d.size_mode,
      size_code: d.size_code,
      custom_measurements: d.measurements_cm ?? null,
      sanggit_enabled: d.sanggit_enabled,
      combo_solid_enabled: d.combo_solid_enabled,
    });

    const size_label =
      d.size_mode === "custom" && d.measurements_cm
        ? `Meteran Kustom (LD ${d.measurements_cm.chest_cm}cm, PB ${d.measurements_cm.length_cm}cm, PL ${d.measurements_cm.sleeve_cm}cm → setara ${cutting.effective_size})`
        : `Standar ${d.size_code}`;

    const order_code = `ORD-WKR-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const { message, deepLink } = formatTailorWaMessage({
      order_code,
      fabric,
      tailor,
      reka: {
        model_type: d.model_type,
        fit_style: d.fit_style,
        uv_offset_x: d.uv_offset_x,
        uv_offset_y: d.uv_offset_y,
        uv_scale: d.uv_scale,
        sanggit_enabled: d.sanggit_enabled,
        combo_solid_enabled: d.combo_solid_enabled,
        combo_color_hex: d.combo_color_hex,
      },
      cutting,
      size_label,
      language: d.wa_language,
    });

    return NextResponse.json({
      ok: true,
      order_code,
      cutting,
      tailor,
      wa_message: message,
      wa_deep_link: deepLink,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message_id: "Gagal membuat Lembar Kerja Jahit." },
      { status: 500 }
    );
  }
}
