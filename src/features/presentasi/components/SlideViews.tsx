"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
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
  ParadoxFunnelSvg,
  RealisticQrSvg,
  TailorArbitrageChartSvg,
  TailorPatternSvg,
  VillageDisparityChartSvg,
} from "./DeckDiagrams";
import { GlassPanel } from "./GlassPrimitives";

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
    label: "Sido Mukti",
    texture: "/samples/sido-mukti-indigo.jpg",
    sizeLabel: "250 x 110 cm",
  },
  {
    id: "sekar",
    label: "Sekar Jagad",
    texture: "/samples/sekar-jagad-alam.jpg",
    sizeLabel: "250 x 105 cm",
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

function KeynoteHeading({
  eyebrow,
  title,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mx-auto max-w-4xl text-center" : "max-w-4xl"}>
      <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0284C7]">
        {eyebrow}
      </span>
      <h2 className="mt-1.5 text-[28px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0F172A] sm:text-[36px] lg:text-[42px]">
        {title}
      </h2>
    </div>
  );
}

/* ==========================================================================
   SLIDE 01: ASYMMETRIC SPLIT HERO + LIVE INTERACTIVE 3D SHIRT
   ========================================================================== */
export function Slide1HeroHook({ onNext }: SlideComponentProps) {
  const [motifIdx, setMotifIdx] = useState(0);
  const currentMotif = SLIDE1_MOTIFS[motifIdx];
  const hasWebGL = useHasWebGL();

  return (
    <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
      {/* Left: Pure Keynote Opening Statement */}
      <div className="flex flex-col items-start gap-5 lg:col-span-5">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284C7]">
          01 Kampung Batik Giriloyo, Wukirsari
        </span>

        <h1 className="text-[34px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#0F172A] sm:text-[44px] lg:text-[48px]">
          Kain tulis dua juta rupiah. Dibayangkan lewat selembar kaca.
        </h1>

        <p className="max-w-md text-[15px] leading-relaxed text-[#475569] sm:text-[16px]">
          Pengurus galeri memakai kerangka pola kaca agar pembeli terbayang bentuk baju. SANGGIT membawanya menjadi baju 3D dan Try-On untuk semua orang.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SNAPPY_SPRING}
            onClick={onNext}
            className="glass-interactive inline-flex h-11 items-center gap-2 rounded-full bg-[#0284C7] px-6 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(2,132,199,0.5)]"
          >
            <span>Lihat Fakta Lapangan</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </motion.button>
          <span className="font-mono text-[11px] font-semibold text-[#64748B]">
            {FIELD_EVIDENCE.clothAvgPriceIdr} | {FIELD_EVIDENCE.clothCraftTime}
          </span>
        </div>
      </div>

      {/* Right: Hero Live Rotating Three.js Garment */}
      <GlassPanel
        tone="azure"
        className="flex flex-col justify-between gap-3 p-4 sm:p-5 lg:col-span-7"
      >
        <div className="relative flex h-[320px] flex-col gap-3 overflow-hidden rounded-[22px] border border-white bg-gradient-to-br from-[#F8FAFC] via-[#F0F9FF] to-[#E0F2FE] p-3.5 sm:h-[380px] sm:flex-row">
          <div className="flex shrink-0 flex-row items-center gap-3 self-start rounded-2xl border border-white bg-white/95 p-2.5 shadow-sm sm:w-[132px] sm:flex-col sm:items-stretch sm:self-center">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-full sm:aspect-square">
              <img
                src={currentMotif.texture}
                alt={`Foto kain lembaran ${currentMotif.label}`}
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

          <div className="relative min-h-[220px] flex-1">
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
                  alt="Pratinjau baju batik Giriloyo"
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
                  className={`flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-3.5 pl-1 text-xs font-bold transition-all ${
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
          <span className="font-mono text-[10.5px] font-bold text-[#0284C7]">
            0% AI THREE.JS REAL-TIME
          </span>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 02: CENTER MONUMENTAL CONTRAST ARENA (PARADOX FUNNEL)
   ========================================================================== */
export function Slide2ParadoxContrast() {
  return (
    <div className="space-y-6">
      <KeynoteHeading
        centered
        eyebrow="02 Paradoks Digital Giriloyo"
        title="Peringkat satu di Google. Namun pembeli ragu belanja jarak jauh."
      />

      <GlassPanel tone="elevated" className="mx-auto max-w-[900px] p-5 sm:p-7">
        <ParadoxFunnelSvg />

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#BAE6FD]/60 pt-5 sm:grid-cols-3">
          <div className="text-center sm:text-left">
            <p className="font-mono text-2xl font-extrabold tabular-nums text-[#0284C7] sm:text-[26px]">
              45.000 / th
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#475569]">
              Kunjungan wisatawan (tahun ini melandai, W2)
            </p>
          </div>
          <div className="text-center sm:border-x sm:border-[#E2E8F0] sm:px-4">
            <p className="font-mono text-2xl font-extrabold tabular-nums text-[#0F172A] sm:text-[26px]">
              100 - 125 ptg
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#475569]">
              Jual kain per bulan menopang desa (W1 &amp; W2)
            </p>
          </div>
          <div className="text-center sm:text-right">
            <p className="font-mono text-2xl font-extrabold tabular-nums text-[#E11D48] sm:text-[26px]">
              59%
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#475569]">
              Pembeli kecewa hasil beda dari foto datar (Google)
            </p>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 03: EDITORIAL QUOTE SPOTLIGHT + SDM & DISPARITY GAUGE
   ========================================================================== */
export function Slide3FieldGapQuote() {
  return (
    <div className="space-y-6">
      <KeynoteHeading
        eyebrow="03 Celah Lapangan (Wawancara 10 Des 2026)"
        title="Butik Jakarta sudah memakai AI untuk menjual kain desa ini."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Commanding Editorial Quote Panel */}
        <GlassPanel
          tone="azure"
          className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-7"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-[#0284C7] shadow-sm">
            <Quote className="h-5 w-5" strokeWidth={2} />
          </div>

          <blockquote className="text-[20px] font-bold leading-[1.4] tracking-[-0.015em] text-[#0F172A] sm:text-[24px]">
            &ldquo;{FIELD_EVIDENCE.quoteBoutiqueAiGap.text}&rdquo;
          </blockquote>

          <div className="flex items-center justify-between border-t border-[#7DD3FC]/60 pt-4">
            <span className="font-mono text-xs font-bold text-[#0284C7]">
              {FIELD_EVIDENCE.quoteBoutiqueAiGap.speaker}
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#475569]">
              Data Primer Anonim (Rule 04)
            </span>
          </div>
        </GlassPanel>

        {/* Right: Stark Human Resource & Tailor Ratio Proof */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <GlassPanel tone="coral" rounded="2xl" className="flex items-center justify-between gap-4 p-5 sm:p-6">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#E11D48]">
                KAPASITAS PROMOSI DESA
              </span>
              <p className="mt-1 text-sm font-bold leading-snug text-[#0F172A]">
                Baru 1 anak muda pegang konten harian dari 35 pengurus senior.
              </p>
            </div>
            <p className="shrink-0 font-mono text-4xl font-extrabold tabular-nums text-[#E11D48]">
              1 / 35
            </p>
          </GlassPanel>

          <GlassPanel tone="default" rounded="2xl" className="flex flex-1 flex-col justify-center p-5">
            <VillageDisparityChartSvg />
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 04: FULL-WIDTH 3-STAGE ARCHITECTURAL SOLUTION FLOW
   ========================================================================== */
export function Slide4ThreeStepFlow() {
  return (
    <div className="space-y-6">
      <KeynoteHeading
        eyebrow="04 Solusi SANGGIT"
        title="Foto sepuluh detik. Jadi baju 3D, Try-On, dan Kit Jualan."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
        {/* Stage 1: Photo -> QR & Sales Kit */}
        <GlassPanel tone="default" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative flex h-[210px] items-center justify-center overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-[#F8FAFC] to-[#E0F2FE] p-4">
            <div className="-rotate-6 overflow-hidden rounded-xl border-2 border-white shadow-[0_14px_28px_-10px_rgba(15,23,42,0.25)]">
              <img
                src="/samples/sido-mukti-indigo.jpg"
                alt="Foto kain batik Sido Mukti Indigo"
                className="h-32 w-28 object-cover"
              />
            </div>
            <div className="mx-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0284C7] shadow-sm">
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div className="rotate-3 rounded-2xl border border-[#E2E8F0] bg-white p-2.5 shadow-[0_14px_28px_-10px_rgba(2,132,199,0.24)]">
              <div className="h-24 w-24">
                <RealisticQrSvg />
              </div>
              <p className="mt-1.5 text-center font-mono text-[9px] font-bold text-[#0F172A]">
                5 KARTU + QR
              </p>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">01 PENJUAL &amp; RESELLER</p>
            <h3 className="mt-1 text-xl font-extrabold text-[#0F172A]">Bot Telegram Berbasis Tombol</h3>
            <p className="mt-1 text-xs font-medium text-[#475569]">
              Kirim 1 foto → 5 kartu baju + promo 0–15%, caption IG/TikTok/WA/Shopee, dan stiker QR.
            </p>
          </div>
        </GlassPanel>

        {/* Stage 2: Buyer 3D & Try-On without App */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-4 p-5">
          <div className="relative h-[210px] overflow-hidden rounded-[20px] border border-white bg-[#F1F5F9]">
            <img
              src="/samples/tryon-pria-wahyu.jpg"
              alt="Pratinjau kemeja batik Wahyu Tumurun pada tubuh pembeli"
              className="h-full w-full object-cover object-top"
            />
            <span className="absolute right-3 bottom-3 rounded-full bg-[#0284C7]/90 px-3 py-1 font-mono text-[10px] font-bold text-white shadow-sm backdrop-blur-sm">
              Browser 4G Tanpa App
            </span>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#0284C7]">02 PEMBELI</p>
            <h3 className="mt-1 text-xl font-extrabold text-[#0F172A]">Putar 3D &amp; Try-On</h3>
            <p className="mt-1 text-xs font-medium text-[#475569]">
              Tanpa install aplikasi, dilengkapi cerita makna motif bahasa Indonesia dan Inggris.
            </p>
          </div>
        </GlassPanel>

        {/* Stage 3: Village Tailor Pattern + WA Krama */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-4 p-5">
          <div className="flex h-[210px] items-center justify-center rounded-[20px] border border-white bg-white/95 p-3">
            <TailorPatternSvg compact />
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold text-[#059669]">03 PENJAHIT DESA</p>
            <h3 className="mt-1 text-xl font-extrabold text-[#0F172A]">Pola 250 cm + WA Krama</h3>
            <p className="mt-1 text-xs font-medium text-[#475569]">
              Rumus pasti memastikan cukup hingga XXL lalu mengirim pola ke WA penjahit.
            </p>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 05: MAGIC MOMENT - FULL-STAGE INTERACTIVE TRY-ON SLIDER + LIVE DEMO
   ========================================================================== */
export function Slide5MagicTryOn() {
  const [pos, setPos] = useState(38);

  return (
    <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
      {/* Left: Clean Statement + Live Demo Launchpad */}
      <div className="flex flex-col items-start gap-5 lg:col-span-5">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284C7]">
          05 Momen Ajaib &amp; Demo Live
        </span>

        <h2 className="text-[32px] font-extrabold leading-[1.07] tracking-[-0.03em] text-[#0F172A] sm:text-[40px] lg:text-[44px]">
          Pembeli melihat batik di badan sebelum gunting menyentuh kain.
        </h2>

        <p className="max-w-md text-[15px] leading-relaxed text-[#475569]">
          Geser pratinjau langsung di layar ini, lalu buka aplikasi live untuk menguji alur penuh dari unggah kain hingga Kit Jualan.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Link
            href="/reka/kain_wkr_001"
            target="_blank"
            className="glass-interactive inline-flex h-11 items-center gap-2 rounded-full bg-[#0284C7] px-5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(2,132,199,0.5)]"
          >
            <span>Buka Demo 3D &amp; Try-On</span>
            <ExternalLink className="h-4 w-4" strokeWidth={2} />
          </Link>
          <Link
            href="/unggah"
            target="_blank"
            className="glacial-pill glass-interactive inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-[#0F172A]"
          >
            <span>Unggah Kain</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#0284C7]" strokeWidth={2} />
          </Link>
        </div>
      </div>

      {/* Right: Tall Command-Stage Interactive Before/After Slider */}
      <GlassPanel tone="azure" className="p-4 sm:p-5 lg:col-span-7">
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="relative h-[340px] w-full select-none overflow-hidden rounded-[22px] border border-white bg-[#F1F5F9] shadow-md sm:h-[420px]"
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
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(15,23,42,0.5)]"
            style={{ left: `${pos}%` }}
          >
            <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0284C7] text-white shadow-lg">
              <MoveHorizontal className="h-5 w-5" strokeWidth={2.2} />
            </div>
          </div>

          <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#0F172A]/80 px-3 py-1 font-mono text-[10.5px] font-bold text-white backdrop-blur-sm sm:px-3.5 sm:text-[11px]">
            Sebelum<span className="hidden sm:inline"> (Foto Polos)</span>
          </span>
          <span className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#0284C7]/90 px-3 py-1 font-mono text-[10.5px] font-bold text-white shadow-sm backdrop-blur-sm sm:px-3.5 sm:text-[11px]">
            Batik<span className="hidden sm:inline"> Wahyu Tumurun</span>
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
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 06: 2-COLUMN SACRED BOUNDARY (AI INPUT VS 0% AI HERITAGE & MATH)
   ========================================================================== */
export function Slide6SacredBoundary() {
  return (
    <div className="space-y-6">
      <KeynoteHeading
        eyebrow="06 Batas Tegas Arsitektur"
        title="AI merapikan foto miring. Motif dan meteran terkunci nol persen AI."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
        {/* Left: AI Boundary */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-5 p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#0284C7]">LAPIS AI (PINTU MASUK)</span>
            <span className="rounded-full bg-white/85 px-3 py-0.5 font-mono text-[10.5px] font-bold text-[#0284C7]">
              Gemini Vision + VTON
            </span>
          </div>

          <div className="flex h-[185px] items-center justify-center gap-4 rounded-[20px] border border-white bg-white/90 p-4">
            <div className="-rotate-6 overflow-hidden rounded-xl border border-[#CBD5E1] opacity-75">
              <img
                src="/samples/sekar-jagad-alam.jpg"
                alt="Foto kain miring sebelum dirapikan"
                className="h-28 w-24 object-cover brightness-75"
              />
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#0284C7]" strokeWidth={2.2} />
            <div className="relative overflow-hidden rounded-xl border-2 border-[#0284C7] shadow-md">
              <img
                src="/samples/sekar-jagad-alam.jpg"
                alt="Foto kain lurus siap katalog dua bahasa"
                className="h-32 w-28 object-cover"
              />
              <span className="absolute right-2 bottom-2 rounded-md bg-[#0284C7] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                ID / EN
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-[#0F172A]">Rapikan Input Berantakan</h3>
            <p className="text-sm leading-relaxed text-[#475569]">
              Meluruskan foto miring, menolak gambar buram, menulis filosofi dua bahasa, dan simulasi gaya Try-On.
            </p>
          </div>
        </GlassPanel>

        {/* Right: 0% AI Sacred Core */}
        <GlassPanel tone="elevated" className="flex flex-col justify-between gap-5 p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[#059669]">INTI 0% AI (DETERMINISTIK)</span>
            <span className="rounded-full bg-[#ECFDF5] px-3 py-0.5 font-mono text-[10.5px] font-bold text-[#059669]">
              Three.js + TypeScript
            </span>
          </div>

          <div className="grid h-[185px] grid-cols-12 gap-3 rounded-[20px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <div className="relative col-span-6 flex items-center justify-center overflow-hidden rounded-xl">
              <img
                src="/samples/wahyu-tumurun.jpg"
                alt="Tekstur asli batik tulis"
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-[3px] border-[#0F172A] shadow-lg">
                <img
                  src="/samples/wahyu-tumurun.jpg"
                  alt="Perbesaran piksel canting asli"
                  className="h-full w-full scale-150 object-cover"
                />
                <div className="absolute right-1 bottom-1 rounded-full bg-white p-1 text-[#0F172A] shadow-sm">
                  <Search className="h-3 w-3" strokeWidth={2.2} />
                </div>
              </div>
            </div>

            <div className="col-span-6 flex flex-col justify-between rounded-xl border border-white bg-white p-3 font-mono">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#0F172A]">
                <span>XL Sanggit</span>
                <span className="text-[#059669]">CUKUP</span>
              </div>
              <p className="text-2xl font-extrabold tabular-nums text-[#0F172A]">250 cm</p>
              <p className="rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-[10px] font-bold text-[#059669]">
                WA Krama &amp; Kit 0% AI
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-[#0F172A]">Kunci Keaslian &amp; Rumus</h3>
            <p className="text-sm leading-relaxed text-[#475569]">
              Piksel canting asli menempel di 3D tanpa karangan AI, disertai rumus potong pasti dan 4 poster Kit Jualan.
            </p>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 07: 3-MONOLITH GIANT TELEMETRY & AI ENGINEERING PROOF
   ========================================================================== */
export function Slide7AiRigorProof() {
  const sdlcSteps = [
    "01 Riset Giriloyo",
    "02 Spec & PRD",
    "03 Build Modular",
    "04 Eval 14→20",
    "05 PR + CI 85/85",
    "06 Live E2E & Tracer",
  ];

  return (
    <div className="space-y-4">
      <KeynoteHeading
        centered
        eyebrow="07 SDLC &amp; Bukti Rekayasa AI"
        title="Dibangun disiplin: teruji, bebas halusinasi, dan terlacak penuh."
      />

      {/* Compact SDLC Pipeline Strip (Zero-Slop Engineering Discipline) */}
      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="mx-auto flex max-w-[920px] flex-wrap items-center justify-center gap-1.5 px-3 py-2.5 sm:gap-2"
      >
        {sdlcSteps.map((step, idx) => (
          <React.Fragment key={step}>
            <span className="rounded-full border border-[#BAE6FD] bg-white/95 px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#0F172A] shadow-2xs">
              {step}
            </span>
            {idx < sdlcSteps.length - 1 && (
              <ArrowRight className="h-3 w-3 shrink-0 text-[#0284C7]" strokeWidth={2.2} />
            )}
          </React.Fragment>
        ))}
      </GlassPanel>

      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3">
        <GlassPanel
          tone="azure"
          className="flex flex-col items-center justify-between gap-3 p-5 text-center sm:p-6"
        >
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0284C7]">
            GOLDEN DATASET EVAL
          </span>
          <p className="font-mono text-[44px] font-extrabold leading-none tabular-nums text-[#0F172A] lg:text-[50px]">
            {EVAL_VERIFIED_METRICS.v2Score}
          </p>
          <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
            Naik dari {EVAL_VERIFIED_METRICS.v1Score} dengan 0% halusinasi pakem
          </p>
        </GlassPanel>

        <GlassPanel
          tone="emerald"
          className="flex flex-col items-center justify-between gap-3 p-5 text-center sm:p-6"
        >
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#059669]">
            VITEST + GITHUB CI
          </span>
          <p className="font-mono text-[44px] font-extrabold leading-none tabular-nums text-[#0F172A] lg:text-[50px]">
            {EVAL_VERIFIED_METRICS.unitTestsPassed}
          </p>
          <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
            Tes otomatis rumus, agent Telegram, kit 5 kartu &amp; keamanan
          </p>
        </GlassPanel>

        <GlassPanel
          tone="elevated"
          className="flex flex-col items-center justify-between gap-3 p-5 text-center sm:p-6"
        >
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">
            BIAYA SCAN PEMBELI
          </span>
          <p className="font-mono text-[44px] font-extrabold leading-none tabular-nums text-[#0284C7] lg:text-[50px]">
            Rp 0
          </p>
          <p className="text-xs font-bold text-[#0F172A] sm:text-sm">
            3D di browser, cache Blob Rp 0 &amp; batas anggaran harian AI
          </p>
        </GlassPanel>
      </div>

      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="mx-auto flex max-w-[860px] flex-col items-center justify-between gap-3 px-5 py-3 sm:flex-row"
      >
        <div className="flex items-center gap-2.5 text-xs font-semibold text-[#0F172A]">
          <Activity className="h-4 w-4 shrink-0 text-[#0284C7]" strokeWidth={2} />
          <span>
            Pelacak latensi &amp; biaya tersimpan di Vercel Blob (sensor API key otomatis) + 7/7 Live E2E lulus.
          </span>
        </div>
        <Link
          href="/api/traces"
          target="_blank"
          className="glacial-pill glass-interactive inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-bold text-[#0284C7]"
        >
          <span>/api/traces</span>
          <ExternalLink className="h-3 w-3" strokeWidth={2} />
        </Link>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 08: HERO ARBITRAGE CHART CENTERPIECE + 2 CALM ANCHOR CARDS
   ========================================================================== */
export function Slide8VillageEconomics() {
  return (
    <div className="space-y-4">
      <KeynoteHeading
        eyebrow="08 Ekonomi Desa Giriloyo"
        title="Pembeli hemat separuh ongkos jahit. Nilai tambahnya tinggal di desa."
      />

      <GlassPanel tone="elevated" className="p-4 sm:p-5">
        <div className="mx-auto max-w-[960px]">
          <TailorArbitrageChartSvg />
        </div>
      </GlassPanel>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <GlassPanel tone="azure" rounded="2xl" className="flex items-center justify-between gap-4 p-4 sm:px-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase text-[#0284C7]">KAIN TETAP UTUH</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
              Kain {FIELD_EVIDENCE.clothAvgPriceIdr} baru dipotong setelah pembeli sepakat (W2).
            </p>
          </div>
          <span className="shrink-0 font-mono text-2xl font-extrabold text-[#0284C7]">0% Stok</span>
        </GlassPanel>

        <GlassPanel tone="emerald" rounded="2xl" className="flex items-center justify-between gap-4 p-4 sm:px-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase text-[#059669]">
              KEBERLANJUTAN KOLEKTIF
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
              Kas Paguyuban &amp; {GSDI_VERIFIED_DATA.bumdesUnits} tanpa potong komisi reseller.
            </p>
          </div>
          <span className="shrink-0 font-mono text-2xl font-extrabold text-[#059669]">+44% Acuan</span>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 09: REGIONAL MAP + PILOT APPROVAL & LIVE DEMO LAUNCHPAD
   ========================================================================== */
export function Slide9ScaleAndDemo() {
  return (
    <div className="space-y-4">
      <KeynoteHeading
        eyebrow="09 Pilot Lapangan, Roadmap &amp; Tim"
        title="Diizinkan uji pajang di Giriloyo. Siap direplikasi ke sentra lain."
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left: Regional Replication Map */}
        <GlassPanel tone="emerald" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-xs font-bold text-[#059669]">
              REPLIKASI SENTRA KAIN LEMBARAN
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#0F172A]">
              Peta GSDI DIY - Klaten
            </span>
          </div>
          <div className="my-auto rounded-[18px] border border-white bg-white/95 p-2">
            <BatikBeltMapSvg />
          </div>
        </GlassPanel>

        {/* Right: Gallery Pilot Approval + Live App Launchpad */}
        <div className="flex flex-col justify-between gap-3.5 lg:col-span-6">
          <GlassPanel tone="azure" className="flex flex-1 flex-col justify-center gap-2 p-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[#0284C7]">
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
              <span>IZIN PILOT GALERI (10 DES 2026)</span>
            </div>
            <p className="text-lg font-extrabold leading-snug text-[#0F172A]">
              {FIELD_EVIDENCE.pilotCommitment.scope}
            </p>
            <p className="text-xs font-medium text-[#475569]">
              Bulan 1 pilot 14 hari → Bulan 2 stok live reseller &amp; embed web → Bulan 3 B2B &amp; replikasi Klaten/Kulon Progo.
            </p>
          </GlassPanel>

          <GlassPanel tone="elevated" className="flex flex-col justify-center gap-2.5 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F172A]">
                COBA APLIKASI LIVE SEKARANG
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#475569]">
                Tim: Faiz &amp; M. Faris
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/"
                target="_blank"
                className="glass-interactive inline-flex items-center gap-1.5 rounded-full bg-[#0284C7] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
              >
                <span>1. Galeri</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2} />
              </Link>
              <Link
                href="/reka/kain_wkr_001"
                target="_blank"
                className="glass-interactive inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
              >
                <span>2. Reka 3D</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2} />
              </Link>
              <Link
                href="/pasar/kain_wkr_001"
                target="_blank"
                className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#0F172A]"
              >
                <span>3. Kit Jualan</span>
                <ExternalLink className="h-3 w-3 text-[#0284C7]" strokeWidth={2} />
              </Link>
              <Link
                href="/api/traces"
                target="_blank"
                className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-bold text-[#0284C7]"
              >
                <span>Tracer</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2} />
              </Link>
            </div>
          </GlassPanel>
        </div>
      </div>

      {/* Single-Line Mandatory Honesty Disclosure */}
      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col gap-1.5 px-4 py-2.5 text-[11px] lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-start gap-2 text-[#0F172A]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" strokeWidth={2} />
          <span>
            <strong className="text-[#059669]">Teruji Live:</strong> Bot Telegram 5 Kartu + Promo, 3D, Try-On, Kit /pasar, Jahit WA, 85 tes &amp; 20 eval.
          </span>
        </div>
        <div className="text-[#475569] lg:border-l lg:border-[#CBD5E1] lg:pl-4">
          <strong className="text-[#E11D48]">Keterbukaan:</strong> Try-On simulasi gaya (detail mengacu ke 3D), Foto Clean AI menunggu billing, narasumber anonim (Rule 04).
        </div>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 10 (APPENDIX Q&A): TABEL SUMBER DATA & SITASI TERVERIFIKASI
   ========================================================================== */
const PRIMARY_CITATIONS = [
  {
    metric: "Rp 800 rb – 2,5 jt",
    detail: "Harga batik tulis manual (2–3 bln; 2× batik & 2× warna)",
    source: "W2 · 10 Des 2026",
  },
  {
    metric: "2,5 m × 1,05–1,10 m",
    detail: "Ukuran standar kain lembaran (cukup hingga XXL)",
    source: "W2 · 10 Des 2026",
  },
  {
    metric: "~100–125 ptg / bln",
    detail: "Penjualan galeri Paguyuban (Nov: 120; puncak ~200)",
    source: "W1 & W2 · 10 Des",
  },
  {
    metric: "~45.000 tamu / th",
    detail: "Kunjungan wisata (~4.000/bln; tahun ini menurun)",
    source: "W2 · 10 Des 2026",
  },
  {
    metric: "Rp 250 rb / baju",
    detail: "Jasa jahit mitra desa (vs Rp 500–700 rb di luar desa)",
    source: "W2 · 10 Des 2026",
  },
  {
    metric: "1 dari 35 pengurus",
    detail: "Penggerak digital harian; pola kaca fisik; izin uji 1–2 kain",
    source: "W1 & W2 · 10 Des",
  },
] as const;

const EXTERNAL_CITATIONS = [
  {
    tag: "BPS PODES 2024 / GSDI",
    metric: "315 UMKM batik · 25 penjahit · 18.563 jiwa · 16 dusun · Skor 95/100",
    source: "solidaritasdigital.id/#desa=3402090008 (Kalurahan Wukirsari)",
  },
  {
    tag: "PENGHARGAAN RESMI",
    metric: "Juara 1 ADWI 2023 & UN Tourism Best Tourism Villages 2024",
    source: "Kemenparekraf RI & UN Tourism (Cartagena, Kolombia)",
  },
  {
    tag: "GOOGLE (14 JUN 2023)",
    metric: "59% pembeli online kecewa beda ekspektasi; 42% tak terwakili model",
    source: "Google Official Blog — Virtual Try-On for Apparel Shopping",
  },
  {
    tag: "SHOPIFY OFFICIAL",
    metric: "+44% add-to-cart, +27% order (Rebecca Minkoff); rata-rata 3D/AR +94%",
    source: "Shopify Enterprise Case Study & Merchant AR/3D Benchmark",
  },
  {
    tag: "BUKTI SISTEM SANGGIT",
    metric: "20/20 Eval (0% halusinasi) · 85/85 Vitest CI · Rp 0/scan 3D & cache Blob",
    source: "evals/reports/latest-eval-report.json & /api/traces (live)",
  },
] as const;

export function Slide10DataSourcesAppendix() {
  return (
    <div className="space-y-4">
      <KeynoteHeading
        eyebrow="10 Lampiran Q&A · Sitasi & Verifikasi"
        title="Seluruh angka bersumber dari lapangan, data resmi, dan log terukur."
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left: Primary Field Interviews (10 Dec 2026) */}
        <GlassPanel tone="elevated" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#059669]">
              DATA PRIMER · WAWANCARA GIRILOYO (10 DES 2026)
            </span>
            <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#059669]">
              Rekaman Asli W1 &amp; W2
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white/90">
            {PRIMARY_CITATIONS.map((row) => (
              <div
                key={row.metric}
                className="grid grid-cols-12 items-center gap-2 px-3 py-2 text-xs"
              >
                <span className="col-span-4 font-mono text-[11.5px] font-extrabold text-[#0F172A]">
                  {row.metric}
                </span>
                <span className="col-span-6 text-[11.5px] leading-snug text-[#334155]">
                  {row.detail}
                </span>
                <span className="col-span-2 text-right font-mono text-[10px] font-semibold text-[#059669]">
                  {row.source}
                </span>
              </div>
            ))}
          </div>
        </GlassPanel>

        {/* Right: Secondary Official Data, Global Benchmarks & System Proof */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0284C7]">
              DATA RESMI, RISET ONLINE &amp; BUKTI SISTEM
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0284C7]">
              Dapat Diaudit
            </span>
          </div>

          <div className="space-y-2">
            {EXTERNAL_CITATIONS.map((item) => (
              <div
                key={item.tag}
                className="rounded-xl border border-white bg-white/90 px-3 py-2 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-extrabold tracking-[0.06em] text-[#0284C7]">
                    {item.tag}
                  </span>
                  <span className="truncate font-mono text-[9.5px] text-[#64748B]">
                    {item.source}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-[#0F172A]">
                  {item.metric}
                </p>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>

      {/* Footer Ethics & Verification Strip */}
      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col gap-1.5 px-4 py-2 text-[11px] lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-center gap-2 text-[#0F172A]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" strokeWidth={2} />
          <span>
            <strong className="text-[#0284C7]">Etika Rule 04:</strong> Nama &amp; kontak narasumber lapangan dianonimkan (W1 = Sekretaris Paguyuban, W2 = Pengurus Senior); rekaman asli tersedia untuk verifikasi juri.
          </span>
        </div>
        <span className="font-mono text-[10px] font-bold text-[#475569]">
          Pintasan Q&amp;A: tekan tombol 0 / End
        </span>
      </GlassPanel>
    </div>
  );
}

