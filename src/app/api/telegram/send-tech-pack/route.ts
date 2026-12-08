import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateFabricCutting } from "@/core/cutting-engine";
import { formatTailorWaMessage } from "@/core/wa-formatter";
import { SAMPLE_TAILORS } from "@/data/sample-partners";
import { FABRIC_ID_REGEX, HEX_COLOR_REGEX, isSafeImageDataUrl } from "@/lib/security";
import { getFabricById } from "@/lib/storage";
import {
  getTelegramTailorChatId,
  isTelegramConfigured,
  tgSendMessage,
  tgSendPhotoBuffer,
} from "@/telegram/telegram-api";

const SendTechPackSchema = z.object({
  fabric_id: z.string().regex(FABRIC_ID_REGEX),
  tailor_id: z.string().max(48).default("tlr_wkr_01"),
  model_type: z.enum(["kemeja_panjang", "kemeja_pendek", "outer_modern", "tunik_dress"]),
  fit_style: z.enum(["slim", "regular", "relaxed"]).optional().default("regular"),
  order_sheets: z.union([z.literal(1), z.literal(2)]).default(1),
  size_mode: z.enum(["standard", "custom"]).default("standard"),
  size_code: z.enum(["S", "M", "L", "XL", "XXL"]).default("XL"),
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
  uv_scale: z.number().min(0.5).max(2.0).default(1.15),
  sanggit_enabled: z.boolean().default(true),
  combo_solid_enabled: z.boolean().default(false),
  combo_color_hex: z.string().regex(HEX_COLOR_REGEX).default("#1C1917"),
  wa_language: z.enum(["id", "jv_krama"]).default("id"),
  garment_front_snapshot_base64: z.string().refine(isSafeImageDataUrl).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SendTechPackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message_id: "Parameter Tech Pack Telegram tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const fabric = getFabricById(d.fabric_id);
    if (!fabric) {
      return NextResponse.json({ ok: false, message_id: "Kain tidak ditemukan." }, { status: 404 });
    }

    const tailor = SAMPLE_TAILORS.find((t) => t.id === d.tailor_id) ?? SAMPLE_TAILORS[0];
    const cutting = calculateFabricCutting({
      model_type: d.model_type,
      fit_style: d.fit_style,
      fabric_length_cm: fabric.length_cm * d.order_sheets,
      fabric_width_cm: fabric.width_cm,
      size_mode: d.size_mode,
      size_code: d.size_code,
      custom_measurements: d.measurements_cm ?? null,
      sanggit_enabled: d.sanggit_enabled,
      combo_solid_enabled: d.combo_solid_enabled,
    });

    const sizeLabel =
      d.size_mode === "custom" && d.measurements_cm
        ? `Meteran Kustom (LD ${d.measurements_cm.chest_cm}cm, PB ${d.measurements_cm.length_cm}cm, PL ${d.measurements_cm.sleeve_cm}cm → ${cutting.effective_size})`
        : `Standar ${d.size_code}`;

    const orderCode = `ORD-${fabric.code.replace("WKR-", "")}-${String(Math.floor(10 + Math.random() * 89))}`;
    const { message } = formatTailorWaMessage({
      order_code: orderCode,
      fabric: { ...fabric, length_cm: fabric.length_cm * d.order_sheets },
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
      size_label: `${sizeLabel}${d.order_sheets === 2 ? " (2 Lembar Kain)" : ""}`,
      language: d.wa_language,
    });

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000").replace(
      /\/$/,
      ""
    );
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(
      `${appUrl}/reka/${fabric.id}`
    )}&text=${encodeURIComponent(message)}`;

    const tailorChatId = getTelegramTailorChatId();
    if (!isTelegramConfigured() || !tailorChatId) {
      return NextResponse.json({
        ok: true,
        mode: "share_link",
        order_code: orderCode,
        telegram_share_url: shareUrl,
        message_id:
          "TELEGRAM_BOT_TOKEN / TELEGRAM_TAILOR_CHAT_ID belum diset — membuka Telegram Share Link.",
      });
    }

    const inlineKeyboard = [
      [
        { text: "Sanggup Jahit (Konfirmasi)", callback_data: `order_ok:${orderCode}` },
        { text: "Perlu Cek Kain Fisik", callback_data: `order_check:${orderCode}` },
      ],
    ];

    let tgResp: { ok: boolean; message_id?: number; description?: string };
    const snap = d.garment_front_snapshot_base64;
    const match = snap?.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);

    if (match) {
      const buf = Buffer.from(match[2], "base64");
      tgResp = await tgSendPhotoBuffer(
        tailorChatId,
        buf,
        `TechPack-${orderCode}.png`,
        message,
        inlineKeyboard
      );
    } else {
      tgResp = await tgSendMessage(tailorChatId, message, inlineKeyboard);
    }

    if (!tgResp.ok) {
      return NextResponse.json({
        ok: true,
        mode: "share_link",
        order_code: orderCode,
        telegram_share_url: shareUrl,
        message_id: `Fallback share link (${tgResp.description ?? "Telegram API unavailable"}).`,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "bot_sent",
      order_code: orderCode,
      telegram_message_id: tgResp.message_id,
      message_id: `Tech Pack & foto 3D berhasil dikirim ke Telegram penjahit (${orderCode}).`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message_id: "Gagal mengirim Tech Pack ke Telegram." },
      { status: 500 }
    );
  }
}
