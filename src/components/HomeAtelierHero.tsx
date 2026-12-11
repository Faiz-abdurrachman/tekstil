"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Camera, Check, Loader2, RotateCw } from "lucide-react";
import {
  BatikTumpalTrim,
  KawungCornerWatermark,
  ParangDiagonalWatermark,
} from "@/components/ui/BatikOrnaments";
import type { FabricItem, RekaConfig } from "@/core/types";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((mod) => mod.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#5C4E44]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#8B4A1E]" />
        Menyiapkan panggung 3D...
      </div>
    ),
  }
);

const HERO_3D_CONFIG: RekaConfig = {
  model_type: "kemeja_panjang",
  fit_style: "regular",
  uv_offset_x: 0,
  uv_offset_y: 0,
  uv_scale: 1.12,
  sanggit_enabled: true,
  combo_solid_enabled: false,
  combo_color_hex: "#1D1612",
};

function useHasWebGL(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const ctx =
        canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
      setReady(Boolean(ctx));
    } catch {
      setReady(false);
    }
  }, []);

  return ready;
}

export function HomeAtelierHero({ fabrics }: { fabrics: FabricItem[] }) {
  const featured = fabrics.slice(0, 5);
  const preferredIdx = featured.findIndex(
    (f) => f.id === "kain_wkr_001" || /sogan|wahyu|sawat|parang/i.test(f.motif_name)
  );
  const [selectedIdx, setSelectedIdx] = useState(preferredIdx >= 0 ? preferredIdx : 0);
  const [autoRotate, setAutoRotate] = useState(true);
  const hasWebGL = useHasWebGL();

  const activeFabric = featured[selectedIdx] ?? featured[0];
  const activeId = activeFabric?.id ?? "kain_wkr_001";
  const activeTexture = activeFabric?.texture_image_url ?? "/samples/wahyu-tumurun.jpg";
  const activeMotif = activeFabric?.motif_name ?? "Batik Tulis Giriloyo";
  const activeDims = activeFabric
    ? `${activeFabric.length_cm}×${activeFabric.width_cm} cm`
    : "250×110 cm";

  return (
    <section className="liquid-glass relative overflow-hidden">
      <BatikTumpalTrim height={6} />
      <div className="relative p-5 sm:p-8 lg:p-10">
        {/* Handcrafted Kawung filigree melting softly from the corner */}
        <KawungCornerWatermark
          className="absolute -right-6 -bottom-6 h-72 w-72 sm:h-88 sm:w-88"
          opacity={0.22}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Editorial Keraton Storytelling + Crisp Matte CTAs */}
          <div className="flex flex-col items-start lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-md bg-[#8B4A1E] px-3 py-1 text-[10px] font-bold tracking-[0.18em] uppercase text-[#FAF6F0]">
              Yogyakarta · Batik Tulis Giriloyo
            </span>

            <h1 className="font-editorial mt-4 text-[40px] font-semibold leading-[1.04] tracking-[-0.02em] text-[#1D1612] sm:text-[54px] lg:text-[60px]">
              Reka Batik Tulis{" "}
              <em className="font-medium italic text-[#8B4A1E]">Sebelum</em> Dipotong.
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#5C4E44] sm:text-[15.5px]">
              Ubah satu foto kain lembaran menjadi pratinjau baju 3D 360° akurat motif, simulasi
              Try-On di badan, Kit Jualan siap-post, dan hitungan pola{" "}
              <strong className="font-semibold text-[#1D1612]">sanggit</strong> langsung ke penjahit
              Desa Wukirsari.
            </p>

            <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                href={`/reka/${activeId}`}
                className="jelly-btn-primary jelly-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold"
              >
                <span>Mulai Reka 3D</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                href="/unggah"
                className="jelly-btn-glass jelly-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-[#1D1612]"
              >
                <Camera className="h-4 w-4 shrink-0 text-[#8B4A1E]" />
                <span>Unggah Foto Kain</span>
              </Link>
            </div>

            {/* Whisper-clean Provenance Verification Markers */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#C5A059]/30 pt-4 text-xs font-medium text-[#5C4E44]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={2.5} />
                Motif Canting Asli (0% AI)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={2.5} />
                Simulasi 3D &amp; Try-On HP
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={2.5} />
                Ukur Potong 250 cm
              </span>
            </div>
          </div>

          {/* Right: Sunlit Studio 3D Pedestal + MotionSites Circular Swatch Selector */}
          <div className="flex flex-col gap-3.5 lg:col-span-6">
            <div className="atelier-pedestal relative h-[330px] overflow-hidden rounded-[22px] sm:h-[400px]">
              {/* Subtle Parang heritage backdrop behind the 3D garment */}
              <ParangDiagonalWatermark
                className="absolute -right-8 -bottom-8 h-72 w-72"
                opacity={0.14}
              />
              {/* Faint archival watermark numeral */}
              <span
                aria-hidden="true"
                className="font-editorial pointer-events-none absolute top-3 left-5 select-none text-[84px] font-semibold leading-none text-[#8B4A1E]/[0.09] sm:text-[108px]"
              >
                {String(selectedIdx + 1).padStart(2, "0")}
              </span>

            {/* Top Studio Pills */}
            <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#FFFDF9]/90 px-3 py-1 font-mono-num text-[10px] font-semibold tracking-[0.1em] uppercase text-[#1D1612] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E6B47]" />
              3D Preview · 360°
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className="absolute top-3.5 right-3.5 z-10 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#FFFDF9]/90 px-3 text-[11px] font-semibold text-[#1D1612] backdrop-blur-sm transition-colors hover:bg-white"
              aria-label={autoRotate ? "Hentikan putaran otomatis 3D" : "Putar otomatis 3D"}
            >
              <RotateCw className={`h-3 w-3 text-[#8B4A1E] ${autoRotate ? "animate-spin" : ""}`} />
              <span>{autoRotate ? "Putar" : "Diam"}</span>
            </button>

            {/* Live Three.js Garment Stage */}
            <div className="relative z-[1] h-full w-full">
              {hasWebGL ? (
                <GarmentCanvas
                  textureUrl={activeTexture}
                  config={HERO_3D_CONFIG}
                  autoRotate={autoRotate}
                  interactive
                  className="!rounded-[20px] !bg-transparent"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4">
                  <img
                    src="/samples/tryon-pria-wahyu.jpg"
                    alt={`Pratinjau ${activeMotif}`}
                    className="h-64 w-48 rounded-2xl border border-[#C5A059]/40 object-cover shadow-md"
                  />
                </div>
              )}
            </div>

            {/* Bottom-right direct link to full 3D studio */}
            <Link
              href={`/reka/${activeId}`}
              className="absolute right-3.5 bottom-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#FFFDF9]/92 px-3.5 py-1.5 text-[11px] font-semibold text-[#1D1612] shadow-xs backdrop-blur-sm transition-colors hover:border-[#8B4A1E]"
            >
              <span>Buka Studio</span>
              <ArrowRight className="h-3 w-3 text-[#8B4A1E]" />
            </Link>
          </div>

          {/* Circular Batik Motif Swatch Dock (Inspired by Konsep A & MotionSites) */}
          {featured.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-2.5 rounded-2xl border border-[#C5A059]/30 bg-[#FFFDF9]/85 px-4 py-3 sm:flex-row">
              <div className="flex items-center gap-2.5">
                {featured.map((item, idx) => {
                  const isActive = idx === selectedIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      title={item.motif_name}
                      aria-label={`Pilih pratinjau motif ${item.motif_name}`}
                      className={`relative h-9 w-9 overflow-hidden rounded-full transition-all duration-200 ${
                        isActive
                          ? "scale-105 ring-2 ring-[#C5A059] ring-offset-2 ring-offset-[#FFFDF9]"
                          : "opacity-75 ring-1 ring-[#C5A059]/35 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={item.texture_image_url}
                        alt={item.motif_name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="min-w-0 text-center sm:text-right">
                <p className="truncate text-xs font-semibold text-[#1D1612]">
                  {activeMotif}
                </p>
                <p className="font-mono-num text-[10.5px] text-[#5C4E44]">
                  {activeDims} · {activeFabric?.dusun ?? "Giriloyo, Wukirsari"}
                </p>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
