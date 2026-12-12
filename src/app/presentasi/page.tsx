import React from "react";
import type { Metadata } from "next";
import { PresentasiClient } from "@/features/presentasi/PresentasiClient";

export const metadata: Metadata = {
  title: "Presentasi SANGGIT (6 Slide + Lampiran Sumber Data) | Gotong Royong Desa Berdaya 2026",
  description:
    "Deck presentasi interaktif SANGGIT untuk Kampung Batik Giriloyo, Wukirsari: masalah, data lapangan, solusi, demo live 3D & Telegram, biaya, kelanjutan, dan lampiran Q&A.",
};

export default function PresentasiPage() {
  return <PresentasiClient />;
}
