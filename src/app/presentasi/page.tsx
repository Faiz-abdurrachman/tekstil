import React from "react";
import type { Metadata } from "next";
import { PresentasiClient } from "@/features/presentasi/PresentasiClient";

export const metadata: Metadata = {
  title: "Presentasi Pitch SANGGIT (5 Slide) | Gotong Royong Desa Berdaya 2026",
  description:
    "Deck interaktif 5 slide SANGGIT untuk presentasi dan demonstrasi langsung di panggung Gotong Royong Desa Berdaya Yogyakarta.",
};

export default function PresentasiPage() {
  return <PresentasiClient />;
}
