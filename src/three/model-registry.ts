import type { GarmentModelType } from "@/core/types";

export interface GarmentModelMeta {
  type: GarmentModelType;
  labelId: string;
  shortLabel: string;
  labelEn: string;
  glbPath: string;
  cameraZ: number;
  yOffset: number;
}

export const GARMENT_MODELS: GarmentModelMeta[] = [
  {
    type: "kemeja_panjang",
    labelId: "Kemeja Lengan Panjang",
    shortLabel: "Kemeja panjang",
    labelEn: "Long-Sleeve Shirt",
    glbPath: "/models/kemeja-panjang.glb?v=6",
    cameraZ: 1.52,
    yOffset: 0.0,
  },
  {
    type: "kemeja_pendek",
    labelId: "Kemeja Lengan Pendek",
    shortLabel: "Kemeja pendek",
    labelEn: "Short-Sleeve Shirt",
    glbPath: "/models/kemeja-pendek.glb?v=6",
    cameraZ: 1.48,
    yOffset: 0.0,
  },
  {
    type: "outer_modern",
    labelId: "Outer Modern / Kimono",
    shortLabel: "Outer",
    labelEn: "Modern Kimono Outer",
    glbPath: "/models/outer-modern.glb?v=6",
    cameraZ: 1.62,
    yOffset: 0.0,
  },
  {
    type: "tunik_dress",
    labelId: "Tunik / Dress Modern",
    shortLabel: "Tunik",
    labelEn: "Modern Tunic Dress",
    glbPath: "/models/tunik-dress.glb?v=6",
    cameraZ: 1.78,
    yOffset: -0.02,
  },
];

export const COMBO_SOLID_SWATCHES = [
  { name: "Hitam Arang", hex: "#1C1917" },
  { name: "Sogan Tua", hex: "#3D2516" },
  { name: "Indigo Nitik", hex: "#1E3A5F" },
  { name: "Mori Krem", hex: "#E5DAC7" },
] as const;

export function getGarmentMeta(type: GarmentModelType): GarmentModelMeta {
  return GARMENT_MODELS.find((m) => m.type === type) ?? GARMENT_MODELS[0];
}
