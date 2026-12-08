import { FIT_LABELS, MODEL_LABELS } from "./cutting-engine";
import type {
  CuttingCalculationResult,
  FabricItem,
  RekaConfig,
  TailorPartner,
  WaLanguage,
} from "./types";

export interface WaOrderPayload {
  order_code: string;
  fabric: FabricItem;
  tailor: TailorPartner;
  reka: RekaConfig;
  cutting: CuttingCalculationResult;
  size_label: string;
  language: WaLanguage;
}

/**
 * 100% deterministic polite WhatsApp formatter.
 * Guarantees 0% harsh Javanese Ngoko; supports Bahasa Indonesia santun & Bahasa Jawa Krama Madya/Alus.
 */
export function formatTailorWaMessage(payload: WaOrderPayload): {
  message: string;
  deepLink: string;
} {
  const { order_code, fabric, tailor, reka, cutting, size_label, language } = payload;
  const modelName = MODEL_LABELS[reka.model_type].id;
  const fitLabel = FIT_LABELS[reka.fit_style ?? "regular"].id;
  const offsetX = `${Math.round(reka.uv_offset_x * 100)}%`;
  const offsetY = `${Math.round(reka.uv_offset_y * 100)}%`;
  const scalePct = `${Math.round(reka.uv_scale * 100)}%`;

  const sanggitTextId = reka.sanggit_enabled
    ? "Ya — Pola Sanggit (simetri kancing depan)"
    : "Tidak — Potong standar";
  const comboTextId = reka.combo_solid_enabled
    ? `Ya — Kombinasi kain polos (${reka.combo_color_hex})`
    : "Tidak — Full kain batik";

  const statusEmoji =
    cutting.status === "cukup"
      ? "CUKUP AMAN"
      : cutting.status === "pas"
      ? "PAS / PERLU CEK PENJAHIT"
      : "PERLU PENYESUAIAN / 2 LEMBAR";

  let message = "";

  if (language === "jv_krama") {
    const sanggitJv = reka.sanggit_enabled
      ? "Inggih, pola sanggit (motif ngajeng gathuk)"
      : "Mboten, potongan standar";
    const comboJv = reka.combo_solid_enabled
      ? `Inggih, kombinasi kain polos (${reka.combo_color_hex})`
      : "Mboten, full kain batik";

    message = [
      `Sugeng rawuh Bapak/Ibu ${tailor.display_name} lan Pengurus Galeri ${fabric.group_name} (${fabric.dusun}).`,
      ``,
      `Kula badhe konsultasi pesen kain saha jahit lumantar REKA KAIN:`,
      `- Kode Pesanan: ${order_code}`,
      `- Kain: ${fabric.motif_name} (${fabric.code})`,
      `- Ukuran Kain: ${fabric.length_cm} x ${fabric.width_cm} cm (Pewarna ${fabric.dye_type})`,
      `- Model Baju: ${modelName} (${fitLabel})`,
      `- Ukuran Badan: ${size_label}`,
      `- Pola Sanggit: ${sanggitJv}`,
      `- Kombinasi Polos: ${comboJv}`,
      `- Posisi Motif 3D: Geser X ${offsetX}, Y ${offsetY}, Skala ${scalePct}`,
      `- Status Kain: ${statusEmoji} (Butuh ${cutting.required_cm} cm / Kain ${cutting.available_cm} cm)`,
      ``,
      `Menapa kain punika tasih sumadya lan saged dipunjahitaken? Matur nuwun sanget.`,
    ].join("\n");
  } else {
    message = [
      `Halo Bapak/Ibu ${tailor.display_name} & Pengurus Galeri ${fabric.group_name} (${fabric.dusun}).`,
      ``,
      `Saya tertarik memesan kain batik tulis sekaligus konsultasi jahit melalui REKA KAIN:`,
      `- Kode Pesanan: ${order_code}`,
      `- Kain: ${fabric.motif_name} (${fabric.code})`,
      `- Ukuran Kain: ${fabric.length_cm} x ${fabric.width_cm} cm (Pewarna ${fabric.dye_type})`,
      `- Model Baju: ${modelName} (${fitLabel})`,
      `- Ukuran Badan: ${size_label}`,
      `- Pola Sanggit: ${sanggitTextId}`,
      `- Kombinasi Polos: ${comboTextId}`,
      `- Posisi Motif 3D: Geser X ${offsetX}, Y ${offsetY}, Skala ${scalePct}`,
      `- Status Kain: ${statusEmoji} (Butuh ${cutting.required_cm} cm / Kain ${cutting.available_cm} cm)`,
      ``,
      `Apakah kain ini masih tersedia dan bisa sekalian dijahitkan di Wukirsari? Terima kasih.`,
    ].join("\n");
  }

  const cleanPhone = tailor.wa_demo_phone.replace(/[^0-9]/g, "") || "6280000000000";
  const deepLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  return { message, deepLink };
}

const HARSH_NGOKO_PATTERNS = [
  /\bkowe\b/i,
  /\bloe\b/i,
  /\blu\b/i,
  /\bgw\b/i,
  /\bgak usah\b/i,
  /\bbodoh\b/i,
  /\bngawur\b/i,
  /\bra sah\b/i,
  /\bsampeyan ora\b/i,
];

export function hasHarshNgoko(text: string): boolean {
  return HARSH_NGOKO_PATTERNS.some((re) => re.test(text));
}
