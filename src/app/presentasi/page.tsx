import React from "react";
import type { Metadata } from "next";
import { PresentasiClient } from "@/features/presentasi/PresentasiClient";

export const metadata: Metadata = {
  title: "Presentasi SANGGIT — 7 Slide Keynote + Lampiran Data | Gotong Royong Desa Berdaya 2026",
  description:
    "Deck presentasi minimalis bergaya Apple Keynote dengan aksen batik halus (7 slide utama + Slide 8 Lampiran Sumber Data & Sitasi Q&A) untuk SANGGIT Kampung Batik Giriloyo.",
};

export default function PresentasiPage() {
  return <PresentasiClient />;
}
