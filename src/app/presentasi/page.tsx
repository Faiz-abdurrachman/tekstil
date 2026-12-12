import React from "react";
import type { Metadata } from "next";
import { PresentasiClient } from "@/features/presentasi/PresentasiClient";

export const metadata: Metadata = {
  title: "Presentasi SANGGIT (7 Slide + Lampiran Sumber Data) | Gotong Royong Desa Berdaya 2026",
  description:
    "Deck presentasi minimalis SANGGIT untuk Kampung Batik Giriloyo, Wukirsari (7 slide utama dan Slide 8 lampiran sumber data beserta tautan langsung).",
};

export default function PresentasiPage() {
  return <PresentasiClient />;
}
