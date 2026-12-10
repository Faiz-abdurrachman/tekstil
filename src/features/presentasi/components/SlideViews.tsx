"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MoveHorizontal,
  Quote,
  Search,
  ShieldCheck,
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
  RealisticQrSvg,
  TailorArbitrageChartSvg,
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
    sizeLabel: "250 x 110 cm",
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

/**
 * Embedded Glacial-themed interactive Before/After Try-On Slider on Slide 2.
 * Ensures judges can drag and experience batik Virtual Try-On instantly even offline.
 */
function EmbeddedTryOnSlider() {
  const [pos, setPos] = useState(32);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="relative h-[205px] w-full select-none overflow-hidden rounded-[20px] border border-white bg-[#F1F5F9] shadow-sm"
    >
      {/* After: Real SANGGIT Try-On Output */}
      <img
        src="/samples/tryon-pria-wahyu.jpg"
        alt="Sesudah Try-On Batik Wahyu Tumurun Wukirsari"
        className="pointer-events-none h-full w-full object-cover object-top"
      />

      {/* Before: Original Plain Shirt Photo */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <img
          src="/samples/model-pria.jpg"
          alt="Sebelum Try-On kaus polos"
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Glacial Slider Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(15,23,42,0.45)]"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0284C7] text-white shadow-md">
          <MoveHorizontal className="h-3.5 w-3.5" strokeWidth={2.2} />
        </div>
      </div>

      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-[#0F172A]/80 px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-white backdrop-blur-sm">
        Sebelum
      </span>
      <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-[#0284C7]/90 px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-white shadow-sm backdrop-blur-sm">
        Pakai Batik
      </span>

      <input
        type="range"
        min={5}
        max={95}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        onPointerUp={(e) => e.currentTarget.blur()}
        onMouseUp={(e) => e.currentTarget.blur()}
        onTouchEnd={(e) => e.currentTarget.blur()}
        aria-label="Geser perbandingan sebelum dan sesudah Try-On batik"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

/* ==========================================================================
   SLIDE 01: REAL MARKET GAP (GSDI + GIRILOYO FIELD DATA + LIVE 3D TRANSFORM)
   ========================================================================== */
export function Slide1Paradox({ onNext }: SlideComponentProps) {
  const [motifIdx, setMotifIdx] = useState(0);
  const currentMotif = SLIDE1_MOTIFS[motifIdx];
  const hasWebGL = useHasWebGL();

  return (
    <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
      {/* Left: Narrative + Sourced GSDI Disparity + Verified Field KPIs */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-6">
        <div className="space-y-2.5">
          <span className="block font-mono text-[11px] font-semibold tracking-[0.06em] text-[#0284C7]">
            01 Masalah Desa (GSDI &amp; Riset Giriloyo 10 Des 2026)
          </span>
          <h1 className="text-[32px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0F172A] sm:text-[40px] lg:text-[44px]">
            315 Pembatik. Hanya 25 Penjahit.
          </h1>
          <p className="max-w-xl text-[14.5px] leading-relaxed text-[#475569] sm:text-[15.5px]">
            Website Giriloyo peringkat 1 datangkan tamu, namun beli jarak jauh jarang dan di galeri pengunjung masih memakai kerangka pola kaca agar terbayang bentuk baju.
          </p>
        </div>

        {/* Sourced Proportion Chart */}
        <GlassPanel tone="subtle" rounded="2xl" className="p-4">
          <VillageDisparityChartSvg />
        </GlassPanel>

        {/* 3 Sourced Stats */}
        <div className="grid grid-cols-3 gap-2.5 border-t border-[#BAE6FD]/60 pt-3.5 sm:gap-3">
          <div>
            <p className="whitespace-nowrap font-mono text-[15px] font-extrabold tabular-nums text-[#0F172A] sm:text-[18px]">
              100-125 ptg
            </p>
            <p className="mt-0.5 text-[10.5px] font-medium leading-tight text-[#475569]">
              Jual kain/bln (W1 &amp; W2)
            </p>
          </div>
          <div>
            <p className="whitespace-nowrap font-mono text-[15px] font-extrabold tabular-nums text-[#0284C7] sm:text-[18px]">
              40.512-45rb
            </p>
            <p className="mt-0.5 text-[10.5px] font-medium leading-tight text-[#475569]">
              Wisatawan/th (Bantul, W2)
            </p>
          </div>
          <div>
            <p className="whitespace-nowrap font-mono text-[15px] font-extrabold tabular-nums text-[#E11D48] sm:text-[18px]">
              59%
            </p>
            <p className="mt-0.5 text-[10.5px] font-medium leading-tight text-[#475569]">
              Kecewa datar (Google Blog)
            </p>
          </div>
        </div>

        <div className="pt-0.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SNAPPY_SPRING}
            onClick={onNext}
            className="glass-interactive inline-flex h-11 items-center gap-2 rounded-full bg-[#0284C7] px-6 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(2,132,199,0.5)]"
          >
            <span>Lihat Solusi &amp; Demo</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
          </motion.button>
        </div>
      </div>

      {/* Right: Real Cloth Photo -> Live Rotating Three.js Garment */}
      <GlassPanel
        tone="azure"
        className="flex flex-col justify-between gap-3 p-4 sm:p-5 lg:col-span-6"
      >
        <div className="relative flex min-h-[340px] flex-1 flex-col gap-3 overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-[#F8FAFC] via-[#F0F9FF] to-[#E0F2FE] p-3.5 sm:min-h-[385px] sm:flex-row">
          <div className="flex shrink-0 flex-row items-center gap-3 self-start rounded-2xl border border-white bg-white/95 p-2.5 shadow-sm sm:w-[130px] sm:flex-col sm:items-stretch sm:self-center">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-full sm:aspect-square">
              <img
                src={currentMotif.texture}
                alt={`Foto kain datar ${currentMotif.label}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 sm:px-0.5">
              <p className="truncate text-[11px] font-extrabold text-[#0F172A]">Kain Lembaran</p>
              <p className="font-mono text-[10px] font-semibold text-[#475569]">
                {currentMotif.sizeLabel}
              </p>
            </div>
          </div>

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
                <img
                  src="/samples/tryon-pria-wahyu.jpg"
                  alt="Hasil pratinjau baju batik Giriloyo"
                  className="h-72 w-52 rounded-2xl border border-white object-cover shadow-md"
                />
              </div>
            )}
            <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-white/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#475569] backdrop-blur-md">
              Geser untuk putar 3D
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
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
          <span className="font-mono text-[10px] font-semibold text-[#475569]">
            Wisata turun, jual kain menopang (W1 &amp; W2)
          </span>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 02: 3 SCENES WITH INTERACTIVE TRY-ON SLIDER + LIVE DEMO LINKS
   ========================================================================== */
export function Slide2SolutionDemo() {
  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="02 Solusi Produk"
        title="10 Detik Foto. Jadi 3D & Try-On."
        subtitle="Pengurus ibu senior atau reseller lepas tidak perlu keahlian desain AI. Foto sekali, langsung jadi alat jualan."
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        {/* Scene 1: Photo -> QR for Physical Rack & Independent Resellers */}
        <GlassPanel tone="default" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[205px] items-center justify-center overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-[#F8FAFC] to-[#E0F2FE] p-4">
            <div className="-rotate-6 overflow-hidden rounded-xl border-2 border-white shadow-[0_14px_28px_-10px_rgba(15,23,42,0.28)]">
              <img
                src="/samples/sido-mukti-indigo.jpg"
                alt="Foto kain batik Sido Mukti Indigo di galeri"
                className="h-32 w-28 object-cover"
              />
            </div>
            <div className="mx-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0284C7] shadow-sm">
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </div>
            <div className="rotate-3 rounded-2xl border border-[#E2E8F0] bg-white p-2.5 shadow-[0_14px_28px_-10px_rgba(2,132,199,0.28)]">
              <div className="h-24 w-24">
                <RealisticQrSvg />
              </div>
              <p className="mt-1.5 text-center font-mono text-[9px] font-bold text-[#0F172A]">
                QR GALERI
              </p>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">01 ADMIN &amp; RESELLER</p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Foto 10 Detik jadi QR</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Foto dari HP atau chat Telegram. Pengurus cukup menyetujui nama motif, lalu stiker QR ditempel di kain.
            </p>
          </div>
        </GlassPanel>

        {/* Scene 2: Embedded Interactive Before/After Try-On Slider */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-4 p-5">
          <EmbeddedTryOnSlider />

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">
              02 PEMBELI (COBA GESER)
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Putar 3D &amp; Try-On HP</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Berjalan di browser 4G tanpa install aplikasi, dilengkapi cerita makna motif bahasa Indonesia dan Inggris.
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
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Pola Pasti + WA Krama</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Rumus 250 cm memastikan cukup ukuran hingga XXL sanggit, lalu mengirim gambar pola WA Jawa Krama.
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Bottom Launchpad */}
      <GlassPanel tone="elevated" rounded="2xl" className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
        <p className="text-xs font-medium text-[#475569]">
          <strong className="font-bold text-[#0F172A]">Sinyal Wukirsari 95/100 (GSDI 2026):</strong> Tanpa membuat marketplace baru maupun AI pencipta motif.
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
   SLIDE 03: THE TECH MOAT + EMBEDDED VERIFICATION METRICS (20/20 & 16/16)
   ========================================================================== */
export function Slide3HybridArchitecture() {
  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="03 Keunggulan Teknologi"
        title="AI Merapikan Input. Motif Tetap Asli."
        subtitle="Kain tulis bernilai Rp 800 rb hingga 2,5 juta dikerjakan 2-3 bulan (W2). AI hanya di pintu masuk, keaslian canting dan meteran terkunci 0% AI."
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        {/* Pillar 1: AI Vision & Bilingual Cultural Story */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[168px] items-center justify-center gap-3 rounded-[18px] border border-white bg-white/90 p-3">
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
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Rapikan Foto &amp; Bahasa</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Meluruskan foto miring di galeri, menolak foto buram, dan menulis filosofi acara pemakaian motif (W2).
            </p>
          </div>
        </GlassPanel>

        {/* Pillar 2: 0% AI Macro Texture Preservation */}
        <GlassPanel tone="default" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[168px] items-center justify-center overflow-hidden rounded-[18px] border border-white bg-[#F8FAFC] p-3">
            <img
              src="/samples/wahyu-tumurun.jpg"
              alt="Detail asli malam canting batik tulis"
              className="h-full w-full rounded-xl object-cover opacity-55"
            />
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
              Motif keraton asli pembatik menempel langsung ke 4 model baju 3D tanpa karangan piksel AI.
            </p>
          </div>
        </GlassPanel>

        {/* Pillar 3: 0% AI Deterministic Math & WA Krama */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-4 p-5">
          <div className="flex h-[168px] flex-col justify-between rounded-[18px] border border-white bg-white/95 p-3">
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
            <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">Hitungan &amp; Jawa Krama</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Rumus potong S sampai XXL berjalan pasti di TypeScript, menjaga kain mahal dari risiko salah potong.
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Crisp Proof Strip Integrating AI Quality Checks without Gloomy Full Slide */}
      <GlassPanel tone="subtle" rounded="2xl" className="grid grid-cols-1 gap-3 px-5 py-3 text-xs sm:grid-cols-3">
        <div>
          <span className="font-mono font-bold text-[#0284C7]">
            EVALUASI {EVAL_VERIFIED_METRICS.v1Score} KE {EVAL_VERIFIED_METRICS.v2Score}
          </span>
          <p className="text-[#475569]">Nol karang pakem lewat wajib ACC pengrajin (evals/golden_dataset).</p>
        </div>
        <div>
          <span className="font-mono font-bold text-[#059669]">
            {EVAL_VERIFIED_METRICS.unitTestsPassed} TES OTOMATIS LULUS
          </span>
          <p className="text-[#475569]">Verifikasi rumus potong dan keamanan server (vitest run).</p>
        </div>
        <div>
          <span className="font-mono font-bold text-[#0F172A]">5 MODEL AI CADANGAN</span>
          <p className="text-[#475569]">Total kuota gratis 1.060 req/hari serta mode 3D saat offline.</p>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 04: INVESTOR VALUE ENGINE & FIELD PROOF (GIRILOYO 10 DES 2026)
   ========================================================================== */
export function Slide4ValidationDisclosure() {
  return (
    <div className="space-y-5">
      <SlideHeader
        eyebrow="04 Mesin Nilai & Bukti Lapangan"
        title="Nol Stok Mati. Nilai Jahit Tinggal di Desa."
        subtitle="Butik Jakarta memakai AI menjual kain kami sebelum dipotong (W2). SANGGIT membawa keunggulan itu langsung ke pengrajin dan 25 penjahit Giriloyo."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Economic Value Arbitrage & 3 Investor Growth Levers */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <GlassPanel tone="default" className="p-4 sm:p-5">
            <TailorArbitrageChartSvg />
          </GlassPanel>

          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <GlassPanel tone="subtle" rounded="2xl" className="flex flex-col justify-center p-4">
              <p className="font-mono text-xl font-extrabold text-[#0284C7]">0% Stok Mati</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Kain Tetap Utuh</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                Kain {FIELD_EVIDENCE.clothAvgPriceIdr} baru dipotong setelah pembeli deal (W2).
              </p>
            </GlassPanel>

            <GlassPanel tone="subtle" rounded="2xl" className="flex flex-col justify-center p-4">
              <p className="font-mono text-xl font-extrabold text-[#0F172A]">Alat Reseller</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Siapa Saja Jualan</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                Penjual lepas bebas posting dapat komisi fee dengan link 3D + Try-On (W2).
              </p>
            </GlassPanel>

            <GlassPanel tone="subtle" rounded="2xl" className="flex flex-col justify-center p-4">
              <p className="font-mono text-xl font-extrabold text-[#059669]">+44% Troli</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Acuan 3D (+27% Beli)</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                Riset Shopify Rebecca Minkoff dijadikan target ukur uji coba galeri.
              </p>
            </GlassPanel>
          </div>
        </div>

        {/* Right: Direct Primary Validation & Galeri Pilot Approval */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <GlassPanel tone="azure" className="flex flex-1 flex-col justify-center gap-2.5 p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#0284C7]">
              <Quote className="h-4 w-4" strokeWidth={1.85} />
              <span>WAWANCARA PENGURUS PAGUYUBAN (W2, 10 DES)</span>
            </div>
            <p className="text-[13.5px] font-semibold leading-relaxed text-[#0F172A]">
              &ldquo;{FIELD_EVIDENCE.quoteBoutiqueAiGap.text}&rdquo;
            </p>
            <p className="text-[11px] font-medium text-[#475569]">
              Fakta SDM: Dari {FIELD_EVIDENCE.teamGap}, baru 1 orang memegang digital penuh (W2).
            </p>
          </GlassPanel>

          <GlassPanel tone="emerald" className="flex flex-1 flex-col justify-center gap-2.5 p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#059669]">
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.85} />
              <span>IZIN UJI PAJANG LANGSUNG DI GALERI</span>
            </div>
            <p className="text-sm font-extrabold leading-snug text-[#0F172A]">
              {FIELD_EVIDENCE.pilotCommitment.scope}
            </p>
            <p className="text-xs leading-relaxed text-[#475569]">
              Disetujui tatap muka pada 10 Des 2026 oleh Pengurus Senior (W2) untuk diuji di rak galeri bersama.
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 05: ECONOMICS, SCALE MAP & TRANSPARENT HACKATHON DISCLOSURE BAR
   ========================================================================== */
export function Slide5EconomicsPilot() {
  const roadmap = [
    { step: "Hari 1-3", title: "Pasang QR di 5-15 Kain Galeri" },
    { step: "Hari 4-10", title: "Uji Scan Turis & Link Reseller WA" },
    { step: "Hari 11-14", title: "Hitung Pengunjung Jadi Order Jahit" },
    { step: "Ekspansi", title: "Duplikasi ke Sentra Batik & Lurik" },
  ];

  return (
    <div className="space-y-4">
      <SlideHeader
        eyebrow="05 Ekonomi, Skala & Keterbukaan"
        title="Biaya Nol di Pembeli. Siap Replikasi."
        subtitle="Ongkos server sangat ringan dikelola kas Paguyuban serta BUMDes, dengan status uji dan batasan disampaikan terbuka."
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left: Crisp Unit Economics & Local Context */}
        <GlassPanel tone="default" className="flex flex-col gap-3 p-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[18px] border border-white bg-white/90 p-3.5">
              <p className="font-mono text-2xl font-extrabold text-[#0284C7]">Rp 0</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Scan &amp; Putar 3D</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">Berjalan di browser HP pembeli tanpa biaya AI.</p>
            </div>
            <div className="rounded-[18px] border border-white bg-white/90 p-3.5">
              <p className="font-mono text-2xl font-extrabold text-[#0F172A]">1x</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Panggil AI Vision</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">Saat daftar kain (500 req/hari gratis).</p>
            </div>
            <div className="rounded-[18px] border border-white bg-white/90 p-3.5">
              <p className="font-mono text-xl font-extrabold text-[#059669]">100-125 ptg</p>
              <p className="mt-1 text-xs font-bold text-[#0F172A]">Volume Paguyuban</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">Rata-rata bulanan di galeri utama (W1 &amp; W2).</p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-1 items-center gap-4 rounded-[18px] border border-white bg-white/85 p-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-mono text-[10.5px] font-bold text-[#0284C7]">KEBERLANJUTAN DESA</p>
              <p className="mt-1 text-sm font-extrabold text-[#0F172A]">{GSDI_VERIFIED_DATA.bumdesUnits}</p>
              <p className="mt-0.5 leading-relaxed text-[#475569]">
                Dikelola kolektif lewat kas Paguyuban (GSDI 2026) tanpa potongan komisi jualan warga.
              </p>
            </div>
            <div className="sm:border-l sm:border-[#E2E8F0] sm:pl-4">
              <p className="font-mono text-[10.5px] font-bold text-[#059669]">DATA EKONOMI GIRILOYO (W2)</p>
              <p className="mt-1 font-medium text-[#0F172A]">
                Harga kain tulis: <strong>{FIELD_EVIDENCE.clothAvgPriceIdr}</strong>
              </p>
              <p className="mt-0.5 font-medium text-[#0F172A]">
                Ongkos jahit desa: <strong>{FIELD_EVIDENCE.tailorFeeLocalIdr}</strong>
              </p>
            </div>
          </div>
        </GlassPanel>

        {/* Right: Regional Expansion Map Visual */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-2.5 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#059669]">PETA REPLIKASI REGIONAL</span>
            <span className="font-mono text-[10.5px] font-semibold text-[#0F172A]">GSDI DIY-Klaten</span>
          </div>
          <div className="my-auto rounded-[18px] border border-white bg-white/95 p-2.5">
            <BatikBeltMapSvg />
          </div>
        </GlassPanel>
      </div>

      {/* Clear 4-Step Execution Bar */}
      <GlassPanel tone="subtle" rounded="2xl" className="p-3.5">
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

      {/* Mandatory Hackathon Honesty Strip (Clean, Concise, Rule-Compliant) */}
      <GlassPanel tone="elevated" rounded="2xl" className="flex flex-col gap-2 px-4 py-2.5 text-[11px] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-2 text-[#0F172A]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" strokeWidth={2} />
          <span>
            <strong className="text-[#059669]">Teruji Live:</strong> Upload, QR Cloud, 4 model 3D, Try-On + fallback, Kit Jualan, Telegram, 39 tes &amp; 20 eval.
          </span>
        </div>
        <div className="flex items-start gap-2 text-[#475569] lg:border-l lg:border-[#CBD5E1] lg:pl-4">
          <span>
            <strong className="text-[#E11D48]">Batasan Terbuka:</strong> Try-On masih simulasi gaya (detail motif mengacu ke 3D), data mitra anonim (Rule 04), mulai uji galeri 14 hari (izin W2 10 Des).
          </span>
        </div>
      </GlassPanel>
    </div>
  );
}
