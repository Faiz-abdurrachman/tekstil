import React from "react";
import type { Metadata } from "next";
import { PresentasiClient } from "@/features/presentasi/PresentasiClient";

export const metadata: Metadata = {
  title: "Presentasi Pitch SANGGIT (9 Slide) | Gotong Royong Desa Berdaya 2026",
  description:
    "Deck interaktif 9 slide bergaya Keynote SANGGIT untuk presentasi dan demonstrasi langsung di panggung Gotong Royong Desa Berdaya Yogyakarta.",
};

export default function PresentasiPage() {
  return <PresentasiClient />;
}
