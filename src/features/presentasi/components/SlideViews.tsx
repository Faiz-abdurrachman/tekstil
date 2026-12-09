"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Search,
} from "lucide-react";
import type { RekaConfig } from "@/core/types";
import {
  EVAL_VERIFIED_METRICS,
  FIELD_EVIDENCE,
  GSDI_VERIFIED_DATA,
} from "@/data/presentation-slides";
import { SNAPPY_SPRING } from "../motion";
import {
  BatikBeltMapSvg,
  EvalDeltaChartSvg,
  RealisticQrSvg,
  TailorPatternSvg,
  VillageDisparityChartSvg,
} from "./DeckDiagrams";
import { GlassPanel, SlideHeader } from "./GlassPrimitives";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((mod) => mod.GarmentCanvas),
  { ssr: false }
);

interface SlideComponentProps {
  onNext: () => void;
}

const SLIDE1_MOTIFS = [
  {
    id: "wahyu",
    label: "Wahyu Tumurun",
    texture: "/samples/wahyu-tumurun.jpg",
    sizeLabel: "225 x 115 cm",
  },
  {
    id: "sidomukti",
    label: "Sido Mukti Indigo",
    texture: "/samples/sido-mukti-indigo.jpg",
    sizeLabel: "250 x 115 cm",
  },
  {
    id: "sekar",
    label: "Sekar Jagad",
    texture: "/samples/sekar-jagad-alam.jpg",
    sizeLabel: "225 x 115 cm",
  },
] as const;

const SLIDE1_DEFAULT_CONFIG: RekaConfig = {
  model_type: "kemeja_panjang",
  fit_style: "regular",
  uv_offset_x: 0,
  uv_offset_y: 0,
  uv_scale: 1,
  sanggit_enabled: true,
  combo_solid_enabled: false,
  combo_color_hex: "#1C1917",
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

/* ==========================================================================
   SLIDE 01: CLEAN HERO SPLIT - REAL DATA CHART + LIVE 3D TRANSFORM
   ========================================================================== */
export function Slide1Paradox({ onNext }: SlideComponentProps) {
  const [motifIdx, setMotifIdx] = useState(0);
  const currentMotif = SLIDE1_MOTIFS[motifIdx];
  const hasWebGL = useHasWebGL();

  return (
    <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
      {/* Left: Pure Narrative Anchors + GSDI Disparity Bar Chart */}
      <div className="flex flex-col justify-between gap-5 lg:col-span-6">
        <div className="space-y-3">
          <span className="block font-mono text-[11px] font-semibold tracking-[0.08em] text-[#0284C7]">
            01 Masalah Desa
          </span>
          <h1 className="text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0F172A] sm:text-[42px] lg:text-[48px]">
            315 Pembatik. Hanya 25 Penjahit.
          </h1>
          <p className="max-w-lg text-[15px] leading-relaxed text-[#475569] sm:text-[16px]">
            Kain tulis Wukirsari bernilai tinggi, namun transaksi macet saat pembeli hanya melihat kain lembaran datar.
          </p>
        </div>

        {/* Clean Quantitative Proportion Chart */}
        <GlassPanel tone="subtle" rounded="2xl" className="p-4 sm:p-5">
          <VillageDisparityChartSvg />
        </GlassPanel>

        {/* 3 Clean Typographic Stats (No cluttered borders) */}
        <div className="grid grid-cols-3 gap-4 border-t border-[#BAE6FD]/60 pt-4">
          <div>
            <p className="font-mono text-xl font-extrabold tabular-nums text-[#0F172A] sm:text-2xl">
              {GSDI_VERIFIED_DATA.touristsPerYear}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#475569]">
              Wisatawan per tahun
            </p>
          </div>
          <div>
            <p className="font-mono text-xl font-extrabold tabular-nums text-[#E11D48] sm:text-2xl">
              59%
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#475569]">
              Kecewa datar (Google)
            </p>
          </div>
          <div>
            <p className="font-mono text-xl font-extrabold tabular-nums text-[#059669] sm:text-2xl">
              +44%
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#475569]">
              Masuk troli 3D (Shopify)
            </p>
          </div>
        </div>

        <div className="pt-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SNAPPY_SPRING}
            onClick={onNext}
            className="glass-interactive inline-flex h-11 items-center gap-2 rounded-full bg-[#0284C7] px-6 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(2,132,199,0.5)]"
          >
            <span>Lihat Cara Kerja Solusi</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
          </motion.button>
        </div>
      </div>

      {/* Right: Real Cloth Photo -> Live Rotating Three.js Garment */}
      <GlassPanel
        tone="azure"
        className="flex flex-col justify-between gap-3 p-4 sm:p-5 lg:col-span-6"
      >
        <div className="relative flex min-h-[340px] flex-1 flex-col gap-3 overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-[#F8FAFC] via-[#F0F9FF] to-[#E0F2FE] p-3.5 sm:min-h-[390px] sm:flex-row">
          {/* Left Strip: Real Flat Fabric Card (Current Reality) */}
          <div className="flex shrink-0 flex-row items-center gap-3 self-start rounded-2xl border border-white bg-white/95 p-2.5 shadow-sm sm:w-[132px] sm:flex-col sm:items-stretch sm:self-center">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-full sm:aspect-square">
              <img
                src={currentMotif.texture}
                alt={`Foto kain datar ${currentMotif.label}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 sm:px-0.5">
              <p className="truncate text-[11px] font-extrabold text-[#0F172A]">Kain Datar</p>
              <p className="font-mono text-[10px] font-semibold text-[#475569]">
                {currentMotif.sizeLabel}
              </p>
            </div>
          </div>

          {/* Right Stage: Interactive 3D Three.js Shirt */}
          <div className="relative min-h-[260px] flex-1">
            {hasWebGL ? (
              <GarmentCanvas
                textureUrl={currentMotif.texture}
                config={SLIDE1_DEFAULT_CONFIG}
                autoRotate
                interactive
                className="!rounded-[16px] !bg-transparent"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-2">
                <div className="flex items-center gap-4 rounded-2xl border border-white bg-white/85 p-4 shadow-sm">
                  <img
                    src="/samples/model-pria.jpg"
                    alt="Pratinjau pemakaian batik pada model studio"
                    className="h-60 w-44 rounded-xl object-cover"
                  />
                  <div className="space-y-2 pr-2">
                    <p className="text-xs font-extrabold text-[#0F172A]">Wujud Jadi Baju</p>
                    <p className="max-w-[140px] text-[11px] leading-relaxed text-[#475569]">
                      Putar 3D dan cek potongan pola langsung dari kain pengrajin.
                    </p>
                  </div>
                </div>
              </div>
            )}
            <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-white/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#475569] backdrop-blur-md">
              Geser untuk putar 3D
            </span>
          </div>
        </div>

        {/* Clean Cloth Swatch Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            {SLIDE1_MOTIFS.map((m, idx) => {
              const active = idx === motifIdx;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMotifIdx(idx)}
                  className={`flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-xs font-bold transition-all ${
                    active
                      ? "border-[#0284C7] bg-white text-[#0F172A] shadow-sm"
                      : "border-white/80 bg-white/60 text-[#475569] hover:bg-white"
                  }`}
                >
                  <img
                    src={m.texture}
                    alt={m.label}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10.5px] font-semibold text-[#475569]">
            Produk GSDI 23/25, Ekspor 3/5
          </span>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 02: CLEAN 3-SCENE VISUAL RAIL + DIRECT LIVE DEMO
   ========================================================================== */
export function Slide2SolutionDemo() {
  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="02 Solusi"
        title="10 Detik Foto. Langsung Jadi Baju 3D."
        subtitle="Jalan langsung di browser 4G tanpa install aplikasi, pembatik senior cukup menyetujui motif."
      />

      {/* 3 Rich Authentic Visual Scenes (Zero wireframe rectangles, minimal copy) */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        {/* Scene 1: Skewed Gallery Photo + Printed QR Sticker */}
        <GlassPanel tone="default" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[205px] items-center justify-center overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-[#F8FAFC] to-[#E0F2FE] p-4">
            {/* Tilted Raw Cloth */}
            <div className="-rotate-6 overflow-hidden rounded-xl border-2 border-white shadow-[0_14px_28px_-10px_rgba(15,23,42,0.28)]">
              <img
                src="/samples/sido-mukti-indigo.jpg"
                alt="Foto kain batik Sido Mukti Indigo di galeri"
                className="h-32 w-28 object-cover"
              />
            </div>

            {/* Arrow Indicator */}
            <div className="mx-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0284C7] shadow-sm">
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </div>

            {/* Real Printed QR Tag */}
            <div className="rotate-3 rounded-2xl border border-[#E2E8F0] bg-white p-2.5 shadow-[0_14px_28px_-10px_rgba(2,132,199,0.28)]">
              <div className="h-24 w-24">
                <RealisticQrSvg />
              </div>
              <p className="mt-1.5 text-center font-mono text-[9px] font-bold text-[#0F172A]">
                WKR-002
              </p>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">01 ADMIN GALERI</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Foto 10 Detik jadi QR</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Foto lewat HP atau chat Telegram, lalu pembatik menyetujui nama motif.
            </p>
          </div>
        </GlassPanel>

        {/* Scene 2: Mobile Browser 3D & Human Try-On Preview */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[205px] items-center justify-center gap-4 overflow-hidden rounded-[20px] border border-white bg-gradient-to-b from-[#FFFFFF] to-[#E0F2FE] p-3">
            {/* Clean Phone Mockup Frame showing Real Human Fit */}
            <div className="relative h-[182px] w-[108px] shrink-0 overflow-hidden rounded-[20px] border-[3px] border-[#0F172A] bg-white shadow-[0_14px_30px_-8px_rgba(15,23,42,0.3)]">
              <img
                src="/samples/model-pria.jpg"
                alt="Simulasi baju batik di foto pengguna tanpa aplikasi"
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute right-1.5 bottom-1.5 left-1.5 rounded-lg bg-[#0F172A]/85 px-1.5 py-1 text-center backdrop-blur-sm">
                <span className="block whitespace-nowrap font-mono text-[8.5px] font-bold text-white">
                  Browser 4G
                </span>
              </div>
            </div>

            {/* Paired Batik Texture Swatch + Spec */}
            <div className="flex w-[108px] flex-col items-center gap-2">
              <div className="h-[92px] w-full overflow-hidden rounded-xl border-2 border-white shadow-md">
                <img
                  src="/samples/wahyu-tumurun.jpg"
                  alt="Tekstur batik Wahyu Tumurun Sogan"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="w-full rounded-xl bg-white/95 px-2.5 py-1.5 text-center text-[10px] font-bold text-[#0F172A] shadow-sm">
                4 Model 3D
                <span className="block font-mono font-medium text-[#0284C7]">Cerita ID / EN</span>
              </div>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">02 PEMBELI & TURIS</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Putar 3D dan Try-On</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Berjalan di HP standar 4G tanpa install APK, lengkap dengan cerita dua bahasa.
            </p>
          </div>
        </GlassPanel>

        {/* Scene 3: Drafted Shirt Cutting Pattern Mat */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-4 p-5">
          <div className="flex h-[205px] items-center justify-center rounded-[20px] border border-white bg-white/90 p-2.5">
            <TailorPatternSvg compact />
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#059669]">03 PENJAHIT DESA</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Ukuran Pasti + WA Krama</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Menghitung kecukupan sentimeter lalu mengirim gambar pola berbahasa Jawa Krama.
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Single Clean Scope + Live Demo Launchpad Bar */}
      <GlassPanel tone="elevated" rounded="2xl" className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
        <p className="text-xs font-medium text-[#475569]">
          <strong className="font-bold text-[#0F172A]">Fokus Lingkup:</strong> Kain tetap utuh, tanpa bikin marketplace baru atau AI pencipta motif.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[11px] font-bold text-[#059669]">DEMO LIVE</span>
          <Link
            href="/unggah"
            target="_blank"
            className="glass-interactive inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm"
          >
            <span>1. Unggah</span>
            <ExternalLink className="h-3 w-3" strokeWidth={2} />
          </Link>
          <Link
            href="/reka/kain_wkr_001"
            target="_blank"
            className="glass-interactive inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F172A]"
          >
            <span>2. Reka 3D</span>
            <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
          </Link>
          <Link
            href="/jahit/kain_wkr_001"
            target="_blank"
            className="glass-interactive inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F172A]"
          >
            <span>3. Jahit</span>
            <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
          </Link>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 03: CLEAN HYBRID SPECTRUM - WHERE AI WORKS VS WHERE 0% AI APPLIES
   ========================================================================== */
export function Slide3HybridArchitecture() {
  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="03 Ketepatan Peran AI"
        title="AI Merapikan Input. Motif Tetap Asli."
        subtitle="Halusinasi 1 cm pada batik tulis jutaan rupiah berarti kain rusak. Kami membatasi peran AI dengan ketat."
      />

      {/* 3 Visual Pillars with Real Inspection Details */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        {/* Pillar 1: AI Vision & Translation */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[170px] items-center justify-center gap-3 rounded-[18px] border border-white bg-white/90 p-3">
            <div className="relative -rotate-6 overflow-hidden rounded-lg border border-[#CBD5E1] opacity-75">
              <img
                src="/samples/sekar-jagad-alam.jpg"
                alt="Foto kain sebelum pelurusan"
                className="h-24 w-20 object-cover brightness-75"
              />
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#0284C7]" strokeWidth={2.2} />
            <div className="relative overflow-hidden rounded-xl border-2 border-[#0284C7] shadow-md">
              <img
                src="/samples/sekar-jagad-alam.jpg"
                alt="Foto kain rapi siap katalog ID dan EN"
                className="h-28 w-24 object-cover"
              />
              <span className="absolute right-1.5 bottom-1.5 rounded-md bg-[#0284C7] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                ID / EN
              </span>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">LAPIS AI (VISION + TRY-ON)</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Rapikan Foto & Bahasa</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Meluruskan foto miring di meja warung, menyaring foto buram, dan membuat narasi turis.
            </p>
          </div>
        </GlassPanel>

        {/* Pillar 2: 0% AI Macro Texture Preservation */}
        <GlassPanel tone="default" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[170px] items-center justify-center overflow-hidden rounded-[18px] border border-white bg-[#F8FAFC] p-3">
            <img
              src="/samples/wahyu-tumurun.jpg"
              alt="Detail asli malam canting batik tulis"
              className="h-full w-full rounded-xl object-cover opacity-55"
            />
            {/* Magnifier Loupe Highlighting Authentic Canting Detail */}
            <div className="absolute flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-[3px] border-[#0F172A] shadow-[0_12px_28px_-6px_rgba(15,23,42,0.35)]">
              <img
                src="/samples/wahyu-tumurun.jpg"
                alt="Lensa perbesaran tekstur canting asli"
                className="h-full w-full scale-150 object-cover"
              />
              <div className="absolute right-1.5 bottom-1.5 rounded-full bg-white/95 p-1 text-[#0F172A] shadow-sm">
                <Search className="h-3 w-3" strokeWidth={2.2} />
              </div>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0F172A]">0% AI (THREE.JS 3D)</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Jaga Keaslian Canting</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Motif asli pengrajin menempel langsung ke 4 model baju 3D tanpa karangan piksel AI.
            </p>
          </div>
        </GlassPanel>

        {/* Pillar 3: 0% AI Deterministic Pattern Math & WA Krama */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-4 p-5">
          <div className="flex h-[170px] flex-col justify-between rounded-[18px] border border-white bg-white/95 p-3">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-1.5 font-mono text-[11px] font-bold text-[#0F172A]">
              <span>LD 116 cm (XL Sanggit)</span>
              <span className="text-[#059669]">255 CM PASTI</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
              <div className="rounded-lg bg-[#F8FAFC] px-2 py-1 text-center">
                <span className="block text-[9px] text-[#64748B]">BADAN</span>
                <strong className="text-[#0F172A]">116 cm</strong>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] px-2 py-1 text-center">
                <span className="block text-[9px] text-[#64748B]">PANJANG</span>
                <strong className="text-[#0F172A]">74 cm</strong>
              </div>
              <div className="rounded-lg bg-[#ECFDF5] px-2 py-1 text-center">
                <span className="block text-[9px] text-[#059669]">STATUS</span>
                <strong className="text-[#059669]">CUKUP</strong>
              </div>
            </div>
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-2 text-[10.5px] leading-snug text-[#0F172A]">
              <p className="font-mono text-[9px] font-bold text-[#059669]">WA JAWA KRAMA</p>
              <p className="mt-0.5 truncate italic">
                Nuwun sewu Pak, pola kemeja XL sanggit punika cekap.
              </p>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#059669]">0% AI (DETERMINISTIK)</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Hitungan & Jawa Krama</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Rumus potong S sampai XXL berjalan pasti di kode TypeScript, nol risiko salah hitung.
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Single Quiet Reliability Strip */}
      <GlassPanel tone="subtle" rounded="2xl" className="grid grid-cols-1 gap-3 px-5 py-3 text-xs sm:grid-cols-3">
        <div>
          <span className="font-mono font-bold text-[#0284C7]">5 MODEL CADANGAN</span>
          <p className="text-[#475569]">Rantai fallback otomatis, total kuota 1.060 req per hari.</p>
        </div>
        <div>
          <span className="font-mono font-bold text-[#0F172A]">BATAS TUNGGU AMAN</span>
          <p className="text-[#475569]">Jika server Try-On penuh, turun ke mode 3D browser.</p>
        </div>
        <div>
          <span className="font-mono font-bold text-[#059669]">JALAN SAAT OFFLINE</span>
          <p className="text-[#475569]">Kalkulator meteran dan 3D tetap hidup tanpa server AI.</p>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 04: BENCHMARK DELTA CHART & MANDATORY OPEN LIMITATIONS
   ========================================================================== */
export function Slide4ValidationDisclosure() {
  const [selectedDefect, setSelectedDefect] = useState(0);
  const currentDefect = EVAL_VERIFIED_METRICS.highlights[selectedDefect];

  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="04 Bukti Uji & Kejujuran"
        title="Diuji di 20 Kasus. Terbuka Soal Batas."
        subtitle="Kami memperbaiki temuan gagal awal dengan pagar pengaman, serta memisahkan fitur teruji dari simulasi."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Crisp Quantitative Delta Chart & Interactive Case Switcher */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
          <div className="rounded-[18px] border border-white bg-white/95 p-4">
            <EvalDeltaChartSvg />
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {EVAL_VERIFIED_METRICS.highlights.map((item, idx) => {
                const active = idx === selectedDefect;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedDefect(idx)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#0F172A] text-white"
                        : "border border-white bg-white/80 text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-[14px] border border-[#FDA4AF]/70 bg-[#FFF1F2]/90 px-3.5 py-2.5">
                <p className="font-mono text-[10px] font-bold text-[#E11D48]">TEMUAN AWAL V1</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">{currentDefect.v1}</p>
              </div>
              <div className="rounded-[14px] border border-[#A7F3D0] bg-[#ECFDF5]/90 px-3.5 py-2.5">
                <p className="font-mono text-[10px] font-bold text-[#059669]">PERBAIKAN V2</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">{currentDefect.v2}</p>
              </div>
            </div>
          </div>

          <p className="px-1 text-xs text-[#475569]">
            <strong className="text-[#0F172A]">Kalibrasi Rumus:</strong> {FIELD_EVIDENCE.tailorCalibrationCm}
          </p>
        </GlassPanel>

        {/* Right: Clean Transparent System Boundary Disclosure */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <GlassPanel tone="emerald" className="flex flex-1 flex-col gap-3 p-5">
            <h3 className="font-mono text-xs font-bold text-[#059669]">SUDAH TERUJI LIVE</h3>
            <ul className="flex flex-1 flex-col justify-center space-y-2.5 rounded-[16px] border border-white bg-white/85 p-4 text-xs font-semibold text-[#0F172A]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" strokeWidth={1.8} />
                <span>Unggah kain hingga tautan QR Cloud lintas perangkat</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" strokeWidth={1.8} />
                <span>4 model baju 3D, Try-On cadangan aman, bot Telegram, dan /api/health</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" strokeWidth={1.8} />
                <span>16/16 tes rumus dan keamanan serta 20/20 evaluasi v2</span>
              </li>
            </ul>
          </GlassPanel>

          <GlassPanel tone="coral" className="flex flex-1 flex-col gap-3 p-5">
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#E11D48]">
              <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>KETERBATASAN TERBUKA</span>
            </div>
            <ul className="flex flex-1 flex-col justify-center space-y-2.5 rounded-[16px] border border-white bg-white/85 p-4 text-xs font-medium text-[#0F172A]">
              <li>Try-On badan adalah simulasi gaya, detail motif tetap mengacu pada tampilan 3D.</li>
              <li>Data toko memakai profil sampel teranonimkan sesuai privasi peserta.</li>
              <li>Masuk tahap pilot 14 hari sebelum mengklaim siap adopsi penuh di desa.</li>
            </ul>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 05: UNIT ECONOMICS + GEOGRAPHIC REPLICATION MAP + 14-DAY PILOT
   ========================================================================== */
export function Slide5EconomicsPilot() {
  const roadmap = [
    { step: "Hari 1-3", title: "Kurasi 5 sampai 15 Kain QR" },
    { step: "Hari 4-10", title: "Uji di Galeri & Link WA" },
    { step: "Hari 11-14", title: "Ukur Tanya ke Order Jahit" },
    { step: "Ekspansi", title: "Buka Sentra Wastra Sekitar" },
  ];

  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="05 Ekonomi & Rencana Uji"
        title="Nol Rupiah untuk Pembeli. Siap Pilot."
        subtitle="Ongkos server sangat ringan dikelola kelompok batik dan BUMDes, serta siap diperluas ke sentra tetangga."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Crisp Economic Model */}
        <GlassPanel tone="default" className="flex flex-col gap-3.5 p-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[18px] border border-white bg-white/90 p-4">
              <p className="font-mono text-2xl font-extrabold text-[#0284C7]">Rp 0</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Scan & Putar 3D</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">Berjalan di HP pembeli tanpa biaya server AI.</p>
            </div>
            <div className="rounded-[18px] border border-white bg-white/90 p-4">
              <p className="font-mono text-2xl font-extrabold text-[#0F172A]">1x</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Panggil AI Vision</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">Hanya saat upload awal (500 req/hari gratis).</p>
            </div>
            <div className="rounded-[18px] border border-white bg-white/90 p-4">
              <p className="font-mono text-2xl font-extrabold text-[#059669]">+44%</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Acuan Troli 3D</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">Studi Rebecca Minkoff diuji ke pilot lokal.</p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-1 items-center gap-4 rounded-[18px] border border-white bg-white/85 p-5 text-xs sm:grid-cols-2">
            <div>
              <p className="font-mono text-[10.5px] font-bold text-[#0284C7]">KEBERLANJUTAN DESA</p>
              <p className="mt-1.5 text-sm font-extrabold text-[#0F172A]">{GSDI_VERIFIED_DATA.bumdesUnits}</p>
              <p className="mt-1 leading-relaxed text-[#475569]">Dikelola bersama kas kelompok pengrajin tanpa pungutan ke wisatawan.</p>
            </div>
            <div className="sm:border-l sm:border-[#E2E8F0] sm:pl-4">
              <p className="font-mono text-[10.5px] font-bold text-[#059669]">DATA LOKAL WUKIRSARI</p>
              <p className="mt-1.5 font-medium text-[#0F172A]">
                Harga kain: <strong>{FIELD_EVIDENCE.clothAvgPriceIdr}</strong>
              </p>
              <p className="mt-1 font-medium text-[#0F172A]">
                Ongkos jahit: <strong>{FIELD_EVIDENCE.tailorFeeLocalIdr}</strong>
              </p>
            </div>
          </div>
        </GlassPanel>

        {/* Right: Stylised Expansion Map Visual */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-3 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#059669]">PETA REPLIKASI REGIONAL</span>
            <span className="font-mono text-[11px] font-semibold text-[#0F172A]">Preset Lebar Kain</span>
          </div>
          <div className="my-auto rounded-[18px] border border-white bg-white/95 p-3">
            <BatikBeltMapSvg />
          </div>
          <p className="text-xs leading-relaxed text-[#475569]">
            <strong className="text-[#0F172A]">{FIELD_EVIDENCE.desireQuoteSlide5.speaker}:</strong>{" "}
            {FIELD_EVIDENCE.desireQuoteSlide5.text}
          </p>
        </GlassPanel>
      </div>

      {/* Connected Clean 4-Milestone Timeline */}
      <GlassPanel tone="subtle" rounded="2xl" className="p-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {roadmap.map((item, idx) => (
            <div key={item.step} className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0284C7] font-mono text-[10px] font-bold text-white">
                {idx + 1}
              </div>
              <div>
                <p className="font-mono text-[10.5px] font-bold text-[#0284C7]">{item.step}</p>
                <p className="text-xs font-extrabold text-[#0F172A]">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
