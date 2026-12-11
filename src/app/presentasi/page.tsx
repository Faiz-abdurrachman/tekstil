import React from "react";
import type { Metadata } from "next";
import { PresentasiClient } from "@/features/presentasi/PresentasiClient";

export const metadata: Metadata = {
  title: "Presentasi Pitch SANGGIT (9 Slide + Lampiran Data) | Gotong Royong Desa Berdaya 2026",
  description:
    "Deck interaktif 9 slide Keynote SANGGIT ditambah Slide 10 Lampiran Data & Sitasi Terverifikasi untuk presentasi dan Q&A Gotong Royong Desa Berdaya Yogyakarta.",
};

export default function PresentasiPage() {
  return <PresentasiClient />;
}
