export type GarmentModelType =
  | "kemeja_panjang"
  | "kemeja_pendek"
  | "outer_modern"
  | "tunik_dress";

export type GarmentSizeCode = "S" | "M" | "L" | "XL" | "XXL";

export type FitStyle = "slim" | "regular" | "relaxed";

export type PoseAngle = "front" | "side" | "back";

export type SizeMode = "standard" | "custom";

export type DyeType = "alam" | "sintetis";

export type MotifStatus = "confirmed" | "needs_artisan_confirmation";

export type CuttingStatus = "cukup" | "pas" | "kurang";

export type WaLanguage = "id" | "jv_krama";

export type CornerPoint = [number, number]; // Normalized [x, y] in [0..1]

export interface CustomMeasurementsCm {
  chest_cm: number;
  length_cm: number;
  sleeve_cm: number;
}

export interface RekaConfig {
  model_type: GarmentModelType;
  fit_style?: FitStyle;
  uv_offset_x: number;
  uv_offset_y: number;
  uv_scale: number;
  sanggit_enabled: boolean;
  combo_solid_enabled: boolean;
  combo_color_hex: string;
}

export interface FabricItem {
  id: string;
  code: string;
  group_id: string;
  group_name: string;
  dusun: string;
  motif_name: string;
  motif_status: MotifStatus;
  ai_motif_confidence: number;
  length_cm: number;
  width_cm: number;
  price_idr: number;
  dye_type: DyeType;
  process_label: string;
  original_image_url: string;
  texture_image_url: string;
  corners_norm: [CornerPoint, CornerPoint, CornerPoint, CornerPoint];
  palette_hex: string[];
  story_id: string;
  story_en: string;
  recommended_models: GarmentModelType[];
  publish_status: "draft" | "published";
  scan_count: number;
  created_at: string;
  approved_at: string | null;
  is_sample?: boolean;
}

export interface TailorPartner {
  id: string;
  code: string;
  display_name: string;
  dusun: string;
  specialty: string;
  est_days: string;
  est_fee_min_idr: number;
  est_fee_max_idr: number;
  supports_sanggit: boolean;
  wa_demo_phone: string;
}

export interface CuttingSuggestion {
  id: "enable_combo" | "switch_short_sleeve" | "order_two_sheets" | "disable_sanggit";
  label_id: string;
  detail_id: string;
  resulting_status: CuttingStatus;
  resulting_delta_cm: number;
}

export interface CuttingCalculationInput {
  model_type: GarmentModelType;
  fit_style?: FitStyle;
  fabric_length_cm: number;
  fabric_width_cm: number;
  size_mode: SizeMode;
  size_code: GarmentSizeCode;
  custom_measurements?: CustomMeasurementsCm | null;
  sanggit_enabled: boolean;
  combo_solid_enabled: boolean;
}

export interface CuttingCalculationResult {
  status: CuttingStatus;
  effective_size: GarmentSizeCode;
  fit_style: FitStyle;
  base_cm: number;
  fit_extra_cm: number;
  custom_extra_cm: number;
  width_correction_cm: number;
  sanggit_extra_cm: number;
  combo_saving_cm: number;
  required_cm: number;
  available_cm: number;
  delta_cm: number;
  headline_id: string;
  summary_id: string;
  suggestions: CuttingSuggestion[];
}

export interface FabricAnalysisResponse {
  ok: boolean;
  prompt_version: "v1" | "v2";
  used_fallback?: boolean;
  error_code?:
    | "BLURRY_IMAGE"
    | "TOO_DARK"
    | "NOT_A_FABRIC"
    | "INVALID_PAYLOAD"
    | "AI_RATE_LIMITED"
    | "AI_QUOTA_EXCEEDED"
    | "AI_OVERLOADED"
    | "API_KEY_MISSING"
    | "BACKEND_UNREACHABLE";
  message_id?: string;
  tips_id?: string[];
  quality?: {
    is_fabric: boolean;
    is_acceptable: boolean;
    blur_score: number;
    lighting_status: "good" | "dim" | "too_dark" | "glare";
    warning_id: string | null;
  };
  geometry?: {
    corners_norm: [CornerPoint, CornerPoint, CornerPoint, CornerPoint];
    recommended_tile_scale: number;
  };
  curation?: {
    detected_style: string;
    suggested_motif_name: string | null;
    motif_confidence: number;
    motif_status: MotifStatus;
    confirmation_notice_id: string | null;
    palette_hex: string[];
    recommended_models: GarmentModelType[];
    story_id: string;
    story_en: string;
  };
}
