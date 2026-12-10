import type {
  CuttingCalculationInput,
  CuttingCalculationResult,
  CuttingStatus,
  CuttingSuggestion,
  FitStyle,
  GarmentModelType,
  GarmentSizeCode,
} from "./types";

/**
 * 100% DETERMINISTIC CUTTING & SANGGIT ENGINE (0% AI / LLM MATH!)
 * Mengacu pada standar konveksi kain batik tulis lembaran lebar 110-115 cm.
 */

export const FIT_LABELS: Record<FitStyle, { id: string; en: string; deltaLabel: string }> = {
  slim: { id: "Slim Fit", en: "Slim Fit", deltaLabel: "-5 cm" },
  regular: { id: "Regular", en: "Regular Fit", deltaLabel: "Standar" },
  relaxed: { id: "Relaxed / Longgar", en: "Relaxed Fit", deltaLabel: "+15 cm" },
};

export const FIT_EXTRA_CM: Record<FitStyle, number> = {
  slim: -5,
  regular: 0,
  relaxed: 15,
};

export const MODEL_LABELS: Record<GarmentModelType, { id: string; short: string; en: string }> = {
  kemeja_panjang: {
    id: "Kemeja Lengan Panjang",
    short: "Kemeja Pjg",
    en: "Long-Sleeve Shirt",
  },
  kemeja_pendek: {
    id: "Kemeja Lengan Pendek",
    short: "Kemeja Pdk",
    en: "Short-Sleeve Shirt",
  },
  outer_modern: {
    id: "Outer Modern / Kimono",
    short: "Outer",
    en: "Modern Kimono Outer",
  },
  tunik_dress: {
    id: "Tunik / Dress Modern",
    short: "Tunik/Dress",
    en: "Modern Tunic Dress",
  },
};

export const BASE_REQUIREMENT_CM: Record<GarmentModelType, Record<GarmentSizeCode, number>> = {
  kemeja_panjang: { S: 190, M: 200, L: 215, XL: 230, XXL: 245 },
  kemeja_pendek: { S: 165, M: 175, L: 185, XL: 200, XXL: 215 },
  outer_modern: { S: 175, M: 185, L: 195, XL: 210, XXL: 225 },
  tunik_dress: { S: 205, M: 215, L: 225, XL: 240, XXL: 255 },
};

export const SANGGIT_EXTRA_CM: Record<GarmentModelType, number> = {
  kemeja_panjang: 25,
  kemeja_pendek: 20,
  outer_modern: 15,
  tunik_dress: 25,
};

export const COMBO_SOLID_SAVING_CM: Record<GarmentModelType, number> = {
  kemeja_panjang: 45,
  kemeja_pendek: 25,
  outer_modern: 35,
  tunik_dress: 40,
};

export function inferSizeFromChest(chestCm: number): GarmentSizeCode {
  if (chestCm <= 96) return "S";
  if (chestCm <= 104) return "M";
  if (chestCm <= 112) return "L";
  if (chestCm <= 120) return "XL";
  return "XXL";
}

function classifyDelta(deltaCm: number): CuttingStatus {
  if (deltaCm >= 15) return "cukup";
  if (deltaCm >= 0) return "pas";
  return "kurang";
}

function computeRaw(input: CuttingCalculationInput) {
  let effectiveSize: GarmentSizeCode = input.size_code;
  let customExtraCm = 0;
  const fitStyle: FitStyle = input.fit_style ?? "regular";

  if (input.size_mode === "custom" && input.custom_measurements) {
    const { chest_cm, length_cm, sleeve_cm } = input.custom_measurements;
    effectiveSize = inferSizeFromChest(chest_cm);
    const stdLength = input.model_type === "tunik_dress" ? 96 : 74;
    if (length_cm > stdLength) {
      customExtraCm += Math.round((length_cm - stdLength) * 2);
    }
    const stdSleeve = input.model_type === "kemeja_pendek" ? 26 : 62;
    if (sleeve_cm > stdSleeve) {
      customExtraCm += Math.round(sleeve_cm - stdSleeve);
    }
  }

  const baseCm = BASE_REQUIREMENT_CM[input.model_type][effectiveSize];
  const fitExtraCm = FIT_EXTRA_CM[fitStyle];
  const widthCorrectionCm = input.fabric_width_cm < 110 ? 15 : 0;
  const sanggitExtraCm = input.sanggit_enabled ? SANGGIT_EXTRA_CM[input.model_type] : 0;
  const comboSavingCm = input.combo_solid_enabled ? COMBO_SOLID_SAVING_CM[input.model_type] : 0;

  const requiredCm = Math.max(
    120,
    baseCm + fitExtraCm + customExtraCm + widthCorrectionCm + sanggitExtraCm - comboSavingCm
  );
  const deltaCm = input.fabric_length_cm - requiredCm;
  const status = classifyDelta(deltaCm);

  return {
    status,
    effectiveSize,
    fitStyle,
    baseCm,
    fitExtraCm,
    customExtraCm,
    widthCorrectionCm,
    sanggitExtraCm,
    comboSavingCm,
    requiredCm,
    deltaCm,
  };
}

export function calculateFabricCutting(
  input: CuttingCalculationInput
): CuttingCalculationResult {
  const res = computeRaw(input);
  const suggestions: CuttingSuggestion[] = [];

  if (res.status !== "cukup") {
    // 1. Try enabling solid combination sleeves/collar
    if (!input.combo_solid_enabled) {
      const sim = computeRaw({ ...input, combo_solid_enabled: true });
      suggestions.push({
        id: "enable_combo",
        label_id: "Aktifkan Kombinasi Lengan & Kerah Polos",
        detail_id: `Hemat ${COMBO_SOLID_SAVING_CM[input.model_type]} cm — kebutuhan turun jadi ${sim.requiredCm} cm (${sim.deltaCm >= 0 ? `sisa +${sim.deltaCm} cm` : `kurang ${Math.abs(sim.deltaCm)} cm`}).`,
        resulting_status: sim.status,
        resulting_delta_cm: sim.deltaCm,
      });
    }

    // 2. If long sleeve shirt, try short sleeve shirt
    if (input.model_type === "kemeja_panjang") {
      const sim = computeRaw({ ...input, model_type: "kemeja_pendek" });
      suggestions.push({
        id: "switch_short_sleeve",
        label_id: "Ubah ke Model Kemeja Lengan Pendek",
        detail_id: `Kebutuhan turun jadi ${sim.requiredCm} cm (${sim.deltaCm >= 0 ? `sisa +${sim.deltaCm} cm` : `kurang ${Math.abs(sim.deltaCm)} cm`}).`,
        resulting_status: sim.status,
        resulting_delta_cm: sim.deltaCm,
      });
    }

    // 3. If sanggit is ON and still tight, offer non-sanggit option
    if (input.sanggit_enabled) {
      const sim = computeRaw({ ...input, sanggit_enabled: false });
      if (sim.deltaCm >= 0) {
        suggestions.push({
          id: "disable_sanggit",
          label_id: "Matikan Pola Sanggit Presisi",
          detail_id: `Hemat ${SANGGIT_EXTRA_CM[input.model_type]} cm — kebutuhan turun jadi ${sim.requiredCm} cm (sisa +${sim.deltaCm} cm).`,
          resulting_status: sim.status,
          resulting_delta_cm: sim.deltaCm,
        });
      }
    }

    // 4. Always offer ordering 2 sheets if truly short
    if (res.status === "kurang") {
      const sim = computeRaw({ ...input, fabric_length_cm: input.fabric_length_cm * 2 });
      const twoSheetDelta = sim.deltaCm;
      suggestions.push({
        id: "order_two_sheets",
        label_id: "Pesan 2 Lembar Kain Motif Senada",
        detail_id: `Total ${input.fabric_length_cm * 2} cm — ${sim.deltaCm >= 0 ? `sisa +${sim.deltaCm} cm` : `masih kurang ${Math.abs(sim.deltaCm)} cm, pertimbangkan kombinasi polos`} untuk pola sanggit penuh.`,
        resulting_status: sim.status,
        resulting_delta_cm: twoSheetDelta,
      });
    }
  }

  let headline_id = "";
  let summary_id = "";

  if (res.status === "cukup") {
    headline_id = `CUKUP AMAN — Sisa ±${res.deltaCm} cm`;
    summary_id = `Kebutuhan ${res.requiredCm} cm dari kain ${input.fabric_length_cm}×${input.fabric_width_cm} cm. Sisa ±${res.deltaCm} cm bisa dimanfaatkan untuk saku dalam atau pouch serasi.`;
  } else if (res.status === "pas") {
    headline_id = `PAS / MEPEK — Toleransi ${res.deltaCm} cm`;
    summary_id = `Kebutuhan ${res.requiredCm} cm sangat mepet dengan panjang kain ${input.fabric_length_cm} cm. Mohon konfirmasi ke penjahit sebelum potong atau aktifkan kombinasi polos agar lebih aman.`;
  } else {
    headline_id = `TIDAK CUKUP 1 LEMBAR — Kurang ${Math.abs(res.deltaCm)} cm`;
    summary_id = `Model ${MODEL_LABELS[input.model_type].id} ukuran ${res.effectiveSize}${input.sanggit_enabled ? " + pola sanggit" : ""} butuh ${res.requiredCm} cm, sedangkan kain Anda ${input.fabric_length_cm} cm. Jangan dipaksakan potong 1 lembar full batik.`;
  }

  return {
    status: res.status,
    effective_size: res.effectiveSize,
    fit_style: res.fitStyle,
    base_cm: res.baseCm,
    fit_extra_cm: res.fitExtraCm,
    custom_extra_cm: res.customExtraCm,
    width_correction_cm: res.widthCorrectionCm,
    sanggit_extra_cm: res.sanggitExtraCm,
    combo_saving_cm: res.comboSavingCm,
    required_cm: res.requiredCm,
    available_cm: input.fabric_length_cm,
    delta_cm: res.deltaCm,
    headline_id,
    summary_id,
    suggestions,
  };
}
