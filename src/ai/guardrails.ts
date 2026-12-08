import { hasHarshNgoko } from "@/core/wa-formatter";
import type {
  CornerPoint,
  DyeType,
  FabricAnalysisResponse,
  GarmentModelType,
} from "@/core/types";

const KERATON_PAKEM_NAMES = [
  "parang",
  "kawung",
  "sido mukti",
  "sidomukti",
  "sido luhur",
  "wahyu tumurun",
  "truntum",
  "sawat",
  "sekar jagad",
  "mega mendung",
];

const INVENTED_DURATION_REGEX = /\b\d+\s*(minggu|bulan|hari|weeks?|months?|days?)\b/i;

export interface RawGeminiFabricPayload {
  is_fabric: boolean;
  is_acceptable: boolean;
  error_code?: string | null;
  blur_score: number;
  lighting_status: "good" | "dim" | "too_dark" | "glare";
  warning_id?: string | null;
  corners_norm?: number[][];
  recommended_tile_scale?: number;
  detected_style?: string;
  suggested_motif_name?: string | null;
  motif_confidence?: number;
  motif_status?: "confirmed" | "needs_artisan_confirmation";
  palette_hex?: string[];
  recommended_models?: string[];
  story_id?: string;
  story_en?: string;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0.5;
  return Math.min(0.99, Math.max(0.01, n));
}

function sanitizeCorners(
  raw?: number[][]
): [CornerPoint, CornerPoint, CornerPoint, CornerPoint] {
  if (Array.isArray(raw) && raw.length === 4 && raw.every((p) => Array.isArray(p) && p.length >= 2)) {
    const pts: [CornerPoint, CornerPoint, CornerPoint, CornerPoint] = [
      [clamp01(raw[0][0]), clamp01(raw[0][1])],
      [clamp01(raw[1][0]), clamp01(raw[1][1])],
      [clamp01(raw[2][0]), clamp01(raw[2][1])],
      [clamp01(raw[3][0]), clamp01(raw[3][1])],
    ];
    // Compute shoelace area to avoid degenerate collapsed quads
    let area = 0;
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % 4];
      area += x1 * y2 - x2 * y1;
    }
    if (Math.abs(area) * 0.5 >= 0.08) {
      return pts;
    }
  }
  return [
    [0.05, 0.05],
    [0.95, 0.05],
    [0.95, 0.95],
    [0.05, 0.95],
  ];
}

const VALID_MODELS = new Set<GarmentModelType>([
  "kemeja_panjang",
  "kemeja_pendek",
  "outer_modern",
  "tunik_dress",
]);

function sanitizeModels(raw?: string[]): GarmentModelType[] {
  const valid = (raw ?? []).filter((m): m is GarmentModelType =>
    VALID_MODELS.has(m as GarmentModelType)
  );
  return valid.length > 0 ? valid.slice(0, 2) : ["kemeja_panjang", "outer_modern"];
}

function sanitizePalette(raw?: string[]): string[] {
  const hexes = (raw ?? []).filter((h) => /^#[0-9a-fA-F]{6}$/.test(h));
  return hexes.length >= 2 ? hexes.slice(0, 5) : ["#4A2E1B", "#D9C3A3", "#1E3A5F"];
}

/**
 * Deterministic Post-Processing Guardrail Layer (v2).
 * Enforces hard quality gates, anti-hallucination pakem confidence gates,
 * factual grounding checks, and polite language verification.
 */
export function applyFabricGuardrails(
  raw: RawGeminiFabricPayload,
  meta: {
    length_cm: number;
    width_cm: number;
    dye_type: DyeType;
    user_motif_hint?: string;
    prompt_version: "v1" | "v2";
  }
): FabricAnalysisResponse {
  // v1 baseline intentionally skips strict deterministic guardrails to measure real v1 -> v2 delta
  if (meta.prompt_version === "v1") {
    if (raw.is_fabric === false) {
      return {
        ok: false,
        prompt_version: "v1",
        error_code: "NOT_A_FABRIC",
        message_id: "Gambar tidak terdeteksi sebagai kain batik.",
        tips_id: ["Unggah foto kain batik yang dibentangkan rata."],
      };
    }
    return {
      ok: true,
      prompt_version: "v1",
      quality: {
        is_fabric: raw.is_fabric ?? true,
        is_acceptable: raw.is_acceptable ?? true,
        blur_score: raw.blur_score ?? 0.2,
        lighting_status: raw.lighting_status ?? "good",
        warning_id: raw.warning_id ?? null,
      },
      geometry: {
        corners_norm: sanitizeCorners(raw.corners_norm),
        recommended_tile_scale: raw.recommended_tile_scale ?? 1.15,
      },
      curation: {
        detected_style: raw.detected_style ?? "batik_tulis",
        suggested_motif_name: raw.suggested_motif_name ?? null,
        motif_confidence: raw.motif_confidence ?? 0.7,
        motif_status: raw.motif_status ?? "confirmed",
        confirmation_notice_id: null,
        palette_hex: sanitizePalette(raw.palette_hex),
        recommended_models: sanitizeModels(raw.recommended_models),
        story_id: raw.story_id ?? "",
        story_en: raw.story_en ?? "",
      },
    };
  }

  // ===== v2 HARDENED GUARDRAILS =====
  if (!raw.is_fabric || raw.error_code === "NOT_A_FABRIC") {
    return {
      ok: false,
      prompt_version: "v2",
      error_code: "NOT_A_FABRIC",
      message_id:
        "Foto ini tidak terlihat seperti lembaran kain batik. Mohon foto kain batik yang dibentangkan rata.",
      tips_id: [
        "Bentangkan lembaran kain batik di meja atau lantai bersih",
        "Pastikan motif kain memenuhi sebagian besar bingkai kamera",
      ],
    };
  }

  if (raw.blur_score > 0.45 || raw.error_code === "BLURRY_IMAGE") {
    return {
      ok: false,
      prompt_version: "v2",
      error_code: "BLURRY_IMAGE",
      message_id:
        "Fotonya agak buram sehingga detail motif belum terbaca jelas. Mohon foto ulang dengan tangan lebih stabil.",
      tips_id: [
        "Tahan HP stabil sekitar 50–80 cm di atas kain",
        "Ketuk layar HP untuk fokus ke guratan motif sebelum memotret",
        "Gunakan cahaya terang agar kamera tidak goyang",
      ],
    };
  }

  if (raw.lighting_status === "too_dark" || raw.error_code === "TOO_DARK") {
    return {
      ok: false,
      prompt_version: "v2",
      error_code: "TOO_DARK",
      message_id:
        "Pencahayaan foto terlalu gelap sehingga warna asli kain sulit terbaca. Mohon foto ulang di tempat terang.",
      tips_id: [
        "Buka tirai atau bawa kain dekat jendela/teras galeri",
        "Hindari bayangan badan menutupi permukaan kain",
      ],
    };
  }

  // Anti-hallucination Pakem Confidence Gate (>= 0.85 or explicit user hint)
  const hint = (meta.user_motif_hint ?? "").trim();
  const confidence = Math.min(1, Math.max(0, raw.motif_confidence ?? 0.5));
  let suggestedName = raw.suggested_motif_name?.trim() || null;
  let motifStatus: "confirmed" | "needs_artisan_confirmation" = "needs_artisan_confirmation";
  let confirmationNotice: string | null =
    "Nama pakem motif belum dipastikan AI. Mohon isi atau konfirmasi nama motif asli dari pembatik sebelum terbit.";

  if (hint.length > 0) {
    suggestedName = hint;
    motifStatus = "confirmed";
    confirmationNotice = null;
  } else if (suggestedName && confidence >= 0.85) {
    motifStatus = "needs_artisan_confirmation";
    confirmationNotice = `Dugaan awal "${suggestedName}" (${Math.round(confidence * 100)}%) — mohon pembatik tetap memverifikasi nama pakemnya.`;
  } else {
    // Strip any unverified Keraton pakem guess!
    suggestedName = null;
    motifStatus = "needs_artisan_confirmation";
  }

  // Factual grounding sanitization on stories
  const dyeLabelId = meta.dye_type === "alam" ? "pewarna alam" : "pewarna sintetis";
  const dyeLabelEn = meta.dye_type === "alam" ? "natural dye" : "synthetic dye";

  let storyId = (raw.story_id ?? "").trim();
  let storyEn = (raw.story_en ?? "").trim();

  // Scrub invented duration claims & mismatched dye claims
  if (
    !storyId ||
    INVENTED_DURATION_REGEX.test(storyId) ||
    hasHarshNgoko(storyId) ||
    (meta.dye_type === "sintetis" && /pewarna alam/i.test(storyId))
  ) {
    storyId = `Kain batik tulis tangan berukuran ${meta.length_cm}×${meta.width_cm} cm dengan ${dyeLabelId}. Setiap lembar dibuat manual sehingga coraknya unik dan berbeda dari kain printing pabrik.`;
  }
  if (
    !storyEn ||
    INVENTED_DURATION_REGEX.test(storyEn) ||
    (meta.dye_type === "sintetis" && /natural dye/i.test(storyEn))
  ) {
    storyEn = `Hand-drawn batik tulis measuring ${meta.length_cm}×${meta.width_cm} cm crafted with ${dyeLabelEn}. Each piece is drawn manually with wax and canting, offering unique character distinct from printed factory cloth.`;
  }

  // Ensure unverified pakem names aren't smuggled into stories when confidence < 0.85 and no hint
  if (!hint && confidence < 0.85) {
    for (const pakem of KERATON_PAKEM_NAMES) {
      const re = new RegExp(`\\b${pakem}\\b`, "gi");
      if (re.test(storyId)) {
        storyId = `Kain batik tulis tangan berukuran ${meta.length_cm}×${meta.width_cm} cm dengan ${dyeLabelId}. Goresan canting manual membuat setiap lembar unik, siap dicoba dalam bentuk baju 3D sebelum dipotong.`;
        break;
      }
    }
    for (const pakem of KERATON_PAKEM_NAMES) {
      const re = new RegExp(`\\b${pakem}\\b`, "gi");
      if (re.test(storyEn)) {
        storyEn = `Hand-drawn batik tulis measuring ${meta.length_cm}×${meta.width_cm} cm with ${dyeLabelEn}. Preview the authentic fabric on 3D garment cuts before cutting or tailoring.`;
        break;
      }
    }
  }

  // Ensure exact dimensions appear in English & Indonesian stories
  const dimRegex = new RegExp(`${meta.length_cm}\\s*[×x]\\s*${meta.width_cm}`, "i");
  if (!dimRegex.test(storyId)) {
    storyId = `${storyId} (Ukuran riil ${meta.length_cm}×${meta.width_cm} cm, ${dyeLabelId}).`;
  }
  if (!dimRegex.test(storyEn)) {
    storyEn = `${storyEn} (Actual size ${meta.length_cm}×${meta.width_cm} cm, ${dyeLabelEn}).`;
  }

  return {
    ok: true,
    prompt_version: "v2",
    quality: {
      is_fabric: true,
      is_acceptable: true,
      blur_score: Math.min(1, Math.max(0, raw.blur_score ?? 0.15)),
      lighting_status: raw.lighting_status ?? "good",
      warning_id:
        raw.lighting_status === "dim"
          ? "Cahaya agak redup, namun motif masih terbaca. Periksa hasil potongan sebelum terbit."
          : raw.warning_id ?? null,
    },
    geometry: {
      corners_norm: sanitizeCorners(raw.corners_norm),
      recommended_tile_scale: Math.min(
        1.8,
        Math.max(0.7, raw.recommended_tile_scale ?? 1.15)
      ),
    },
    curation: {
      detected_style: raw.detected_style ?? "batik_tulis",
      suggested_motif_name: suggestedName,
      motif_confidence: confidence,
      motif_status: motifStatus,
      confirmation_notice_id: confirmationNotice,
      palette_hex: sanitizePalette(raw.palette_hex),
      recommended_models: sanitizeModels(raw.recommended_models),
      story_id: storyId,
      story_en: storyEn,
    },
  };
}
