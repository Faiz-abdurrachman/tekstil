import type {
  CuttingCalculationInput,
  DyeType,
  GarmentModelType,
  GarmentSizeCode,
} from "@/core/types";

export interface ParsedFabricCaption {
  length_cm: number;
  width_cm: number;
  price_idr: number;
  dye_type: DyeType;
  user_motif_hint: string;
}

function parseIndonesianPriceToken(token: string): number | null {
  const lower = token.toLowerCase().replace(/^rp\.?/, "").trim();
  const jtMatch = lower.match(/^(\d+(?:[.,]\d{1,2})?)jt$/);
  if (jtMatch) {
    return Math.round(Number(jtMatch[1].replace(",", ".")) * 1_000_000);
  }
  const rbMatch = lower.match(/^(\d+(?:[.,]\d{1,2})?)(rb|k)$/);
  if (rbMatch) {
    return Math.round(Number(rbMatch[1].replace(",", ".")) * 1_000);
  }
  const digits = lower.replace(/[.,]/g, "");
  if (/^\d{5,8}$/.test(digits)) {
    return Number(digits);
  }
  return null;
}

/**
 * 100% deterministic flexible caption parser for Telegram gallery photo uploads.
 * Examples:
 *  - "" -> 250x110, Rp 1.200.000, alam, "" (must be checked before publishing)
 *  - "250x115 850rb alam Sido Mukti"
 *  - "1.2jt sintetis 200x110 Sekar Jagad"
 */
export function parseFabricCaption(rawCaption?: string | null): ParsedFabricCaption {
  let length_cm = 250;
  let width_cm = 110;
  let price_idr = 1200000;
  let dye_type: DyeType = "alam";

  const text = (rawCaption ?? "").trim();
  if (!text) {
    return { length_cm, width_cm, price_idr, dye_type, user_motif_hint: "" };
  }

  const tokens = text.split(/\s+/);
  const leftover: string[] = [];

  for (const tok of tokens) {
    // 1. Dimensions: 250x115 or 250×115 or 250x115cm
    const dimMatch = tok.toLowerCase().match(/^(\d{3})\s*[x×]\s*(\d{2,3})(?:cm)?$/);
    if (dimMatch) {
      const l = Number(dimMatch[1]);
      const w = Number(dimMatch[2]);
      if (l >= 120 && l <= 400 && w >= 80 && w <= 160) {
        length_cm = l;
        width_cm = w;
        continue;
      }
    }

    // 2. Dye type
    if (/^(alam|alami|natural)$/i.test(tok)) {
      dye_type = "alam";
      continue;
    }
    if (/^(sintetis|sintetik|kimia)$/i.test(tok)) {
      dye_type = "sintetis";
      continue;
    }

    // 3. Price (850000, 850rb, 1.2jt, Rp750.000)
    const maybePrice = parseIndonesianPriceToken(tok);
    if (maybePrice !== null && maybePrice >= 50000 && maybePrice <= 25000000) {
      price_idr = maybePrice;
      continue;
    }

    leftover.push(tok);
  }

  const user_motif_hint = leftover.join(" ").replace(/^[-,:;]+|[-,:;]+$/g, "").trim();
  return { length_cm, width_cm, price_idr, dye_type, user_motif_hint };
}

/**
 * Parses a short edit reply like "Wahyu Tumurun Sogan, 850rb" or "Sido Mukti" or "900000".
 */
export function parseEditReply(rawText: string): {
  motif_name?: string;
  price_idr?: number;
  length_cm?: number;
  width_cm?: number;
  dye_type?: DyeType;
} {
  const parts = rawText
    .split(/[,|\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let price_idr: number | undefined;
  let length_cm: number | undefined;
  let width_cm: number | undefined;
  let dye_type: DyeType | undefined;
  const nameParts: string[] = [];

  for (const part of parts) {
    const dimensions = part.match(/^(\d{3})[x×](\d{2,3})(?:cm)?$/i);
    if (dimensions && Number(dimensions[1]) >= 120 && Number(dimensions[1]) <= 400 && Number(dimensions[2]) >= 80 && Number(dimensions[2]) <= 160) {
      length_cm = Number(dimensions[1]);
      width_cm = Number(dimensions[2]);
      continue;
    }
    if (/^(alam|alami|natural)$/i.test(part)) { dye_type = "alam"; continue; }
    if (/^(sintetis|sintetik|kimia)$/i.test(part)) { dye_type = "sintetis"; continue; }
    const directPrice = parseIndonesianPriceToken(part.replace(/\s+/g, ""));
    if (directPrice !== null && directPrice >= 50000 && directPrice <= 25000000) {
      price_idr = directPrice;
    } else {
      // Check trailing price inside same phrase
      const tokens = part.split(/\s+/);
      const last = tokens[tokens.length - 1];
      const trailingPrice = tokens.length > 1 ? parseIndonesianPriceToken(last) : null;
      if (trailingPrice !== null && trailingPrice >= 50000 && trailingPrice <= 25000000) {
        price_idr = trailingPrice;
        nameParts.push(tokens.slice(0, -1).join(" "));
      } else {
        nameParts.push(part);
      }
    }
  }

  const motif_name = nameParts.join(" ").trim() || undefined;
  return { motif_name, price_idr, length_cm, width_cm, dye_type };
}

/**
 * Deterministic parser for quick tailor `/cek` command:
 * Example: "/cek panjang XL 225 sanggit" or "/cek outer L 200x105 sanggit polos"
 */
export function parseCekCommand(rawText: string): {
  ok: boolean;
  input?: CuttingCalculationInput;
  usage_hint?: string;
} {
  const usage_hint =
    "Format cepat: /cek <panjang|pendek|outer|tunik> <S|M|L|XL|XXL> <panjang_cm> [sanggit] [polos]\nContoh: /cek panjang XL 225 sanggit";

  const body = rawText.replace(/^\/cek(@\w+)?\s*/i, "").trim();
  if (!body) return { ok: false, usage_hint };

  const tokens = body.split(/\s+/);
  let model_type: GarmentModelType | null = null;
  let size_code: GarmentSizeCode | null = null;
  let fabric_length_cm = 225;
  let fabric_width_cm = 115;
  let sanggit_enabled = false;
  let combo_solid_enabled = false;

  for (const rawTok of tokens) {
    const t = rawTok.toLowerCase();
    if (/^(panjang|pjg|kemeja_panjang|long)$/.test(t)) {
      model_type = "kemeja_panjang";
    } else if (/^(pendek|pdk|kemeja_pendek|short)$/.test(t)) {
      model_type = "kemeja_pendek";
    } else if (/^(outer|kimono|outer_modern)$/.test(t)) {
      model_type = "outer_modern";
    } else if (/^(tunik|dress|tunik_dress)$/.test(t)) {
      model_type = "tunik_dress";
    } else if (/^(s|m|l|xl|xxl)$/i.test(rawTok)) {
      size_code = rawTok.toUpperCase() as GarmentSizeCode;
    } else if (/^(sanggit|simetri|simetris)$/.test(t)) {
      sanggit_enabled = true;
    } else if (/^(polos|kombinasi|combo)$/.test(t)) {
      combo_solid_enabled = true;
    } else {
      const dim = t.match(/^(\d{3})[x×](\d{2,3})(?:cm)?$/);
      if (dim) {
        fabric_length_cm = Number(dim[1]);
        fabric_width_cm = Number(dim[2]);
      } else if (/^\d{3}(?:cm)?$/.test(t)) {
        fabric_length_cm = Number(t.replace("cm", ""));
      }
    }
  }

  if (!model_type || !size_code) {
    return { ok: false, usage_hint };
  }

  return {
    ok: true,
    input: {
      model_type,
      fabric_length_cm,
      fabric_width_cm,
      size_mode: "standard",
      size_code,
      sanggit_enabled,
      combo_solid_enabled,
    },
  };
}
