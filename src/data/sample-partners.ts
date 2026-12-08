import type { TailorPartner } from "@/core/types";

/**
 * Data mitra kelompok & penjahit sampel teranonimkan (Rule 04 — ZERO PII nyata).
 * Mewakili ekosistem nyata 315 usaha tekstil × 25 usaha pakaian jadi di Kalurahan Wukirsari.
 */
export const SAMPLE_ARTISAN_GROUPS = [
  {
    id: "grp_karang_kulon_a",
    code: "PBTG-KK-01",
    display_name: "Kelompok Batik Sampel A",
    dusun: "Karang Kulon, Wukirsari",
  },
  {
    id: "grp_giriloyo_b",
    code: "PBTG-GR-02",
    display_name: "Kelompok Batik Sampel B",
    dusun: "Giriloyo, Wukirsari",
  },
  {
    id: "grp_cengkehan_c",
    code: "PBTG-CK-03",
    display_name: "Kelompok Batik Sampel C",
    dusun: "Cengkehan, Wukirsari",
  },
] as const;

export const SAMPLE_TAILORS: TailorPartner[] = [
  {
    id: "tlr_wkr_01",
    code: "PENJAHIT-WKR-01",
    display_name: "Penjahit Mitra Wukirsari #01",
    dusun: "Karang Kulon, Wukirsari",
    specialty: "Kemeja Pria & Pola Sanggit Presisi",
    est_days: "5–7 hari kerja",
    est_fee_min_idr: 175000,
    est_fee_max_idr: 300000,
    supports_sanggit: true,
    wa_demo_phone: "6280000000001",
  },
  {
    id: "tlr_wkr_02",
    code: "PENJAHIT-WKR-02",
    display_name: "Penjahit Mitra Wukirsari #02",
    dusun: "Nogosari, Wukirsari",
    specialty: "Outer Modern, Tunik & Dress Batik",
    est_days: "4–6 hari kerja",
    est_fee_min_idr: 150000,
    est_fee_max_idr: 275000,
    supports_sanggit: true,
    wa_demo_phone: "6280000000002",
  },
  {
    id: "tlr_wkr_03",
    code: "PENJAHIT-WKR-03",
    display_name: "Penjahit Mitra Wukirsari #03",
    dusun: "Giriloyo, Wukirsari",
    specialty: "Seragam Keluarga & Kombinasi Kain Polos",
    est_days: "6–8 hari kerja",
    est_fee_min_idr: 160000,
    est_fee_max_idr: 280000,
    supports_sanggit: true,
    wa_demo_phone: "6280000000003",
  },
];
