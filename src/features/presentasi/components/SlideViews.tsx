"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ExternalLink,
  Layers,
  MessageSquareText,
  QrCode,
  Rotate3d,
  Scissors,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { GarmentModelType, RekaConfig } from "@/core/types";
import { DemoPhoneFrame } from "@/components/DemoPhoneFrame";
import {
  AI_KIT_COST_PER_NEW_FABRIC_IDR,
  COST_VOLUME_PRESETS,
  DEMO_CHANNELS,
  ROADMAP_STATIONS,
  SOLUTION_STATIONS,
  WORKER_MONTHLY_BASE_IDR,
} from "@/data/presentation-slides";
import { AGAR_SPRING, EXPO_OUT } from "../motion";
import { CountUp, GlassPanel, MaskedReveal } from "./GlassPrimitives";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((m) => m.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#FAF7F2]">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#E2D6C5] border-t-[#8B5A2B]" />
          <span className="font-mono text-[10px] font-semibold text-[#525D6B]">
            Memuat 3D Live...
          </span>
        </div>
      </div>
    ),
  }
);

const LIVE_SWATCHES = [
  { name: "Wahyu Tumurun", img: "/samples/wahyu-tumurun.jpg" },
  { name: "Sido Mukti", img: "/samples/sido-mukti-indigo.jpg" },
  { name: "Sekar Jagad", img: "/samples/sekar-jagad-alam.jpg" },
] as const;

const LIVE_MODELS: { id: GarmentModelType; label: string }[] = [
  { id: "kemeja_panjang", label: "Kemeja Pjg" },
  { id: "kemeja_pendek", label: "Kemeja Pdk" },
  { id: "outer_modern", label: "Outer" },
  { id: "tunik_dress", label: "Tunik" },
];

const CAPTURE_SCREENS = [
  {
    id: "reka",
    label: "Studio 3D",
    caption: "/reka/kain_wkr_001 · Putar 360° (0% AI)",
    src: "/presentasi/capture-reka-3d.png",
  },
  {
    id: "jahit",
    label: "Cek Jahit",
    caption: "/jahit/kain_wkr_001 · Rumus potong S-XXL",
    src: "/presentasi/capture-jahit.png",
  },
  {
    id: "katalog",
    label: "Katalog",
    caption: "/ · Katalog Batik Tulis Giriloyo",
    src: "/presentasi/capture-katalog.png",
  },
] as const;

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

function SlideHeading({
  eyebrow,
  title,
  accentTitle,
}: {
  eyebrow: string;
  title: string;
  accentTitle?: string;
}) {
  return (
    <div className="max-w-4xl space-y-1.5">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: EXPO_OUT }}
        className="flex items-center gap-2.5"
      >
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.44, delay: 0.04, ease: EXPO_OUT }}
          className="h-[2px] w-6 origin-left rounded-full bg-[#8B5A2B]"
          aria-hidden="true"
        />
        <p className="glacial-eyebrow">{eyebrow}</p>
      </motion.div>
      <MaskedReveal delay={0.06}>
        <h2 className="glacial-h2">
          {title}
          {accentTitle ? (
            <span className="text-[#8B5A2B]"> {accentTitle}</span>
          ) : null}
        </h2>
      </MaskedReveal>
    </div>
  );
}

/* ==========================================================================
   SLIDE 01: LATAR BELAKANG MASALAH (STEPPED REVEAL: KAIN DATAR -> KERAGUAN)
   ========================================================================== */
export function Slide1ProblemHook({
  beat,
  onAdvance,
}: {
  beat: number;
  onAdvance: () => void;
}) {
  const reduced = useReducedMotion();
  const showDoubt = beat >= 1;

  return (
    <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
      <div className="space-y-5 lg:col-span-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EXPO_OUT }}
          className="flex items-center gap-2.5"
        >
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.46, delay: 0.05, ease: EXPO_OUT }}
            className="h-[2px] w-7 origin-left rounded-full bg-[#8B5A2B]"
            aria-hidden="true"
          />
          <p className="glacial-eyebrow">
            01 · LATAR BELAKANG · KAMPUNG BATIK GIRILOYO, WUKIRSARI
          </p>
        </motion.div>

        <div className="space-y-1">
          <MaskedReveal delay={0.06}>
            <h1 className="glacial-h1">Batik tulis 3 bulan.</h1>
          </MaskedReveal>
          <MaskedReveal delay={0.14}>
            <p className="glacial-h1" style={{ color: "#8B5A2B" }}>
              Ditemukan online, tapi sulit dibeli jarak jauh.
            </p>
          </MaskedReveal>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.22, ease: EXPO_OUT }}
          className="max-w-lg text-[15px] font-medium leading-relaxed text-[#525D6B] sm:text-base"
        >
          Selembar batik tulis Giriloyo dijual{" "}
          <strong className="text-[#142235]">Rp 800 rb – 2,5 jt</strong>{" "}
          (2,5 × 1,10 m). Saat kunjungan{" "}
          <strong className="text-[#142235]">~45.000 wisatawan/th</strong>{" "}
          melandai, penjualan online menjadi penopang utama—namun pembeli hanya
          melihat foto lembaran kain datar.
        </motion.p>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <div className="rounded-2xl border border-[#E7DAC7] bg-white/80 px-3.5 py-2.5">
            <p className="font-mono text-base font-extrabold tabular-nums text-[#142235] sm:text-lg">
              2–3 bln
            </p>
            <p className="text-[11px] font-medium text-[#525D6B]">Proses canting & warna</p>
          </div>
          <div className="rounded-2xl border border-[#E7DAC7] bg-white/80 px-3.5 py-2.5">
            <p className="font-mono text-base font-extrabold tabular-nums text-[#8B5A2B] sm:text-lg">
              ~100–125
            </p>
            <p className="text-[11px] font-medium text-[#525D6B]">Lembar terjual / bln</p>
          </div>
          <div className="rounded-2xl border border-[#E7DAC7] bg-white/80 px-3.5 py-2.5">
            <p className="font-mono text-base font-extrabold tabular-nums text-[#13294B] sm:text-lg">
              UN 2024
            </p>
            <p className="text-[11px] font-medium text-[#525D6B]">Best Tourism Village</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onAdvance}
            className="glass-interactive inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#13294B] px-5 py-2.5 text-xs font-bold text-white shadow-[0_14px_30px_-10px_rgba(19,41,75,0.42)] hover:bg-[#1E3B68] sm:text-sm"
          >
            <span>{showDoubt ? "Lihat Bukti Lapangan" : "Kenapa Pembeli Ragu?"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-[11px] font-semibold text-[#8B5A2B]">
            Wawancara langsung · 10 Des 2026
          </span>
        </div>
      </div>

      {/* Right: Authentic flat cloth inside minimal browser frame (harness .shot style) */}
      <motion.div
        className="lg:col-span-6"
        initial={
          reduced
            ? { opacity: 0 }
            : { clipPath: "inset(0 16% 0 16% round 28px)", opacity: 0, scale: 0.97 }
        }
        animate={
          reduced
            ? { opacity: 1 }
            : { clipPath: "inset(0 0% 0 0% round 28px)", opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.62, delay: 0.12, ease: EXPO_OUT }}
      >
        <GlassPanel tone="elevated" rounded="3xl" className="overflow-hidden p-3.5 sm:p-4">
          {/* Minimal browser chrome */}
          <div className="mb-2.5 flex items-center justify-between rounded-xl bg-[#F5EFE6] px-3 py-1.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[#D9C7B0]" />
              <span className="h-2 w-2 rounded-full bg-[#D9C7B0]" />
              <span className="h-2 w-2 rounded-full bg-[#D9C7B0]" />
            </div>
            <span className="font-mono text-[10.5px] font-semibold text-[#525D6B]">
              katalog-online · foto-kain-datar.jpg
            </span>
            <span className="font-mono text-[10px] font-bold text-[#8B5A2B]">
              Rp 800 rb – 2,5 jt
            </span>
          </div>

          <div className="relative h-[285px] w-full overflow-hidden rounded-[20px] border border-[#E5DACB] bg-[#FAF7F2] sm:h-[330px]">
            <img
              src="/dokumentasi/kain-mentahan-galeri.jpg"
              alt="Foto asli lembaran kain batik tulis mentahan di Galeri Giriloyo"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#142235]/80 via-[#142235]/35 to-transparent"
            />

            <span className="absolute top-3 left-3 rounded-full bg-[#142235]/85 px-3 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
              FOTO ASLI GALERI GIRILOYO · KAIN 2,5 × 1,10 M
            </span>

            {/* Stepped Beat 2: Buyer hesitation callout overlay */}
            <AnimatePresence>
              {showDoubt ? (
                <motion.div
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.36, ease: EXPO_OUT }}
                  className="absolute right-3 bottom-3 left-3 rounded-2xl border border-white/25 bg-white/95 p-3.5 shadow-xl backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#BE123C]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#BE123C]" />
                        Hambatan Checkout Jarak Jauh
                      </span>
                      <p className="text-xs font-bold leading-snug text-[#142235] sm:text-[13px]">
                        &ldquo;Kalau kain 2,5 meter ini dijahit jadi kemeja atau tunik,
                        jatuh motifnya di badan seperti apa?&rdquo;
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-white"
                >
                  <p className="text-xs font-semibold">
                    Yang dilihat pembeli online hari ini: hanya lembaran datar.
                  </p>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[10px] font-bold">
                    Tekan →
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 02: DATA TEMUAN LAPANGAN (POLA KACA HIGHLIGHT + 3 BUKTI INTERAKTIF)
   ========================================================================== */
const FIELD_TABS = [
  { id: "pembeli", label: "Sisi Pembeli" },
  { id: "penjual", label: "Sisi Penjual" },
  { id: "penjahit", label: "Sisi Penjahit" },
] as const;

export function Slide2FieldData({ beat }: { beat: number }) {
  const [activeTab, setActiveTab] = useState<(typeof FIELD_TABS)[number]["id"]>("pembeli");
  const showHardData = beat >= 1;

  return (
    <div className="space-y-5">
      <SlideHeading
        eyebrow="02 · DATA TEMUAN LAPANGAN (WAWANCARA GIRILOYO · 10 DES 2026)"
        title="Kebutuhannya nyata."
        accentTitle="Di galeri sudah ada pola kaca."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Real Field Photo of Pola Kaca with animated harness highlight box */}
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-6"
        >
          <div className="grid grid-cols-12 gap-3">
            {/* Pola Kaca main evidence photo */}
            <div className="relative col-span-7 h-[225px] overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FAF7F2] sm:h-[250px]">
              <img
                src="/dokumentasi/pola-kaca-galeri.jpg"
                alt="Foto asli pola kaca kerangka kemeja di Galeri Paguyuban Giriloyo"
                className="h-full w-full object-cover object-left"
              />
              {/* Harness-style highlight box framing the physical stencil */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.25, ease: EXPO_OUT }}
                aria-hidden="true"
                className="harness-hl pointer-events-none absolute top-[18%] left-[12%] h-[58%] w-[64%] rounded-xl"
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-[#13294B]/90 px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-white">
                GALERI FISIK · POLA KACA
              </span>
              <span className="absolute right-2.5 bottom-2.5 left-2.5 rounded-xl bg-black/65 px-2.5 py-1.5 text-[10.5px] font-semibold text-white backdrop-blur-xs">
                Baru 1 model kemeja & hanya ada di galeri
              </span>
            </div>

            {/* Flat online cloth comparison */}
            <div className="relative col-span-5 h-[225px] overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FAF7F2] sm:h-[250px]">
              <img
                src="/dokumentasi/kain-mentahan-galeri.jpg"
                alt="Foto kain batik tulis lembaran datar untuk katalog online"
                className="h-full w-full object-cover"
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-[#8B5A2B]/92 px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-white">
                ONLINE
              </span>
              <span className="absolute right-2.5 bottom-2.5 left-2.5 rounded-xl bg-black/65 px-2.5 py-1.5 text-[10.5px] font-semibold text-white backdrop-blur-xs">
                Hanya foto kain datar
              </span>
            </div>
          </div>

          <p className="text-xs font-medium leading-relaxed text-[#475569] sm:text-[13px]">
            <strong className="text-[#142235]">Bukti dari pengurus (W1 &amp; W2):</strong>{" "}
            Web desa (<span className="font-mono text-[#8B5A2B]">batikgiriloyo.id</span>) sudah ramai
            sebagai pintu survei, tapi transaksi dominan offline. Pengurus sampai membeli pola kaca
            fisik agar tamu bisa membayangkan bajunya—alat ini belum ada di HP pembeli online.
          </p>
        </GlassPanel>

        {/* Right: 3 Verified Giriloyo Data Pillars + Interactive Focus Tabs */}
        <GlassPanel
          tone="azure"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8B5A2B]">
              3 TEMUAN KERAS · GIRILOYO &amp; GSDI
            </span>
            <div className="flex items-center gap-1 rounded-full border border-[#E5D5C0] bg-white/85 p-0.5">
              {FIELD_TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                      active
                        ? "bg-[#13294B] text-white"
                        : "text-[#525D6B] hover:text-[#142235]"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Compact Data Blocks */}
          <div className="space-y-3">
            {/* Metric 1: 1/35 pengurus with 35-dot matrix */}
            <motion.div
              animate={{
                opacity: showHardData || activeTab === "penjual" ? 1 : 0.45,
                scale: activeTab === "penjual" ? 1.01 : 1,
              }}
              transition={{ duration: 0.3, ease: EXPO_OUT }}
              onClick={() => setActiveTab("penjual")}
              className={`cursor-pointer rounded-2xl border p-3.5 transition-colors ${
                activeTab === "penjual"
                  ? "border-[#8B5A2B] bg-white shadow-sm"
                  : "border-[#EADBC8] bg-white/80"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-2xl font-extrabold tabular-nums text-[#8B5A2B]">
                    1 <span className="text-sm font-bold text-[#525D6B]">dari 35 pengurus</span>
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#475569]">
                    Mayoritas ibu pembatik senior; baru 1 pengurus muda rutin pegang konten online.
                  </p>
                </div>
                <div
                  className="grid shrink-0 grid-cols-7 gap-1"
                  aria-label="Visualisasi 1 dari 35 pengurus"
                >
                  {Array.from({ length: 35 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2 w-2 rounded-full ${
                        i === 0 ? "bg-[#BE123C] ring-2 ring-[#BE123C]/30" : "bg-[#DFD3C1]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Metric 2: Tailoring cost Rp 250k vs Rp 500-700k */}
            <motion.div
              animate={{
                opacity: showHardData || activeTab === "penjahit" ? 1 : 0.45,
                scale: activeTab === "penjahit" ? 1.01 : 1,
              }}
              transition={{ duration: 0.3, ease: EXPO_OUT }}
              onClick={() => setActiveTab("penjahit")}
              className={`cursor-pointer rounded-2xl border p-3.5 transition-colors ${
                activeTab === "penjahit"
                  ? "border-[#0F766E] bg-white shadow-sm"
                  : "border-[#EADBC8] bg-white/80"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-mono text-xl font-extrabold tabular-nums text-[#0F766E]">
                  Rp 250 rb{" "}
                  <span className="text-xs font-semibold text-[#525D6B]">
                    vs Rp 500–700 rb di luar desa
                  </span>
                </p>
                <span className="font-mono text-[10px] font-bold text-[#0F766E]">HEMAT ~50%</span>
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-20 font-mono text-[10px] font-bold text-[#0F766E]">
                    Desa (25)
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFE7DB]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: showHardData ? "40%" : "25%" }}
                      transition={{ duration: 0.55, ease: EXPO_OUT }}
                      className="h-full rounded-full bg-[#0F766E]"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 font-mono text-[10px] font-bold text-[#525D6B]">
                    Luar Desa
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFE7DB]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: showHardData ? "92%" : "60%" }}
                      transition={{ duration: 0.65, delay: 0.08, ease: EXPO_OUT }}
                      className="h-full rounded-full bg-[#94A3B8]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Metric 3: GSDI ratio + boutique AI gap */}
            <motion.div
              animate={{
                opacity: showHardData || activeTab === "pembeli" ? 1 : 0.45,
                scale: activeTab === "pembeli" ? 1.01 : 1,
              }}
              transition={{ duration: 0.3, ease: EXPO_OUT }}
              onClick={() => setActiveTab("pembeli")}
              className={`cursor-pointer rounded-2xl border p-3.5 transition-colors ${
                activeTab === "pembeli"
                  ? "border-[#13294B] bg-white shadow-sm"
                  : "border-[#EADBC8] bg-white/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-[#13294B]">
                  315 usaha batik : 25 penjahit
                </p>
                <span className="rounded-full bg-[#EEF3F9] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#13294B]">
                  GSDI 3402090008 · 95/100
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#475569]">
                Butik mitra di Jakarta sudah memakai AI untuk visualisasi kain jadi baju; pengrajin
                desa butuh alat serupa yang cukup diklik tanpa rumit.
              </p>
            </motion.div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 03: SOLUSI SANGGIT — INTERACTIVE SVG FLOW MAP (HARNESS STYLE)
   ========================================================================== */
export function Slide3SolutionFlow({
  beat,
  onSelectBeat,
}: {
  beat: number;
  onSelectBeat: (b: number) => void;
}) {
  const activeIdx = Math.min(SOLUTION_STATIONS.length - 1, Math.max(0, beat));
  const current = SOLUTION_STATIONS[activeIdx];
  const progressPct = ((activeIdx + 1) / SOLUTION_STATIONS.length) * 100;

  return (
    <div className="space-y-5">
      <SlideHeading
        eyebrow="03 · SOLUSI SANGGIT · 1 FOTO KAIN, 2 SISI TERJAWAB"
        title="Bot membantu penjual promosi."
        accentTitle="3D membantu pembeli yakin."
      />

      {/* Interactive 4-Station Flow Track (harness actSVG inspired) */}
      <GlassPanel tone="elevated" rounded="3xl" className="p-5 sm:p-6">
        <div className="relative">
          {/* Connecting SVG track line visible on md+ */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 32"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-[26px] right-[12%] left-[12%] hidden h-8 w-[76%] md:block"
          >
            <line
              x1="0"
              y1="16"
              x2="1000"
              y2="16"
              stroke="#E6D8C3"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="16"
              x2={Math.round((activeIdx / (SOLUTION_STATIONS.length - 1)) * 1000)}
              y2="16"
              stroke="#8B5A2B"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="harness-flow-dash"
            />
          </svg>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {SOLUTION_STATIONS.map((station, idx) => {
              const isCurrent = idx === activeIdx;
              const isReached = idx <= activeIdx;
              const isBuyer = station.pin === "buyer";
              const accentBg = isBuyer ? "bg-[#0F766E]" : "bg-[#8B5A2B]";
              const accentRing = isBuyer ? "ring-[#0F766E]/25" : "ring-[#8B5A2B]/25";

              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => onSelectBeat(idx)}
                  className={`group relative flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                    isCurrent
                      ? "border-[#8B5A2B] bg-white shadow-[0_14px_30px_-14px_rgba(139,90,43,0.3)]"
                      : isReached
                        ? "border-[#E5D7C4] bg-[#FCF9F4]"
                        : "border-[#EFE7DB] bg-white/60 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-extrabold text-white transition-transform ${
                        isReached ? accentBg : "bg-[#C7B7A2]"
                      } ${isCurrent ? `scale-110 ring-4 ${accentRing}` : ""}`}
                    >
                      {station.step}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold ${
                        isBuyer
                          ? "bg-[#E6F6F4] text-[#0F766E]"
                          : "bg-[#FBF3E8] text-[#8B5A2B]"
                      }`}
                    >
                      {isBuyer ? "PIN 01 · Pembeli" : "PIN 02 · Penjual"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-extrabold text-[#142235]">{station.short}</p>
                  <p className="mt-0.5 font-mono text-[10.5px] font-semibold text-[#525D6B]">
                    {station.owner}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Station Spotlight */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EXPO_OUT }}
            className="mt-5 grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#EADBC8] bg-[#FCF9F4] p-4 sm:p-5 lg:grid-cols-12"
          >
            <div className="space-y-1.5 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-[#8B5A2B]">
                  TAHAP {current.step} / 04
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#13294B]">
                  {current.metric}
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#142235] sm:text-xl">
                {current.title}
              </h3>
              <p className="text-sm font-medium leading-relaxed text-[#475569]">
                {current.detail}
              </p>
            </div>

            <div className="flex flex-col gap-2 lg:col-span-4 lg:items-end">
              <div className="w-full max-w-[240px] space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10.5px] font-bold text-[#525D6B]">
                  <span>Alur Kain SANGGIT</span>
                  <span>{Math.round(progressPct)}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8DEC8]">
                  <motion.div
                    className="h-full rounded-full bg-[#8B5A2B]"
                    animate={{ width: `${progressPct}%` }}
                    transition={AGAR_SPRING}
                  />
                </div>
              </div>
              <p className="font-mono text-[10.5px] font-semibold text-[#525D6B]">
                Klik tahap lain atau tekan → untuk melangkah
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </GlassPanel>

      {/* Honest Guardrail Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7DAC7] bg-white/75 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#142235]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" />
          <span>
            <strong className="text-[#0F766E]">Prinsip jujur:</strong> 3D memakai{" "}
            <strong>100% piksel kain asli (0% AI)</strong> agar motif canting tidak berubah; nama
            pakem selalu dikonfirmasi pengrajin.
          </span>
        </div>
        <span className="font-mono text-[10.5px] font-bold text-[#8B5A2B]">
          Menempel di alur WA &amp; web desa
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 04: LIVE DEMO STAGE (BOT TELEGRAM CUE + HYBRID DEMOPHONEFRAME 3D)
   ========================================================================== */
export function Slide4LiveDemoStage() {
  const [channelId, setChannelId] = useState<(typeof DEMO_CHANNELS)[number]["id"]>("instagram");
  const [phoneMode, setPhoneMode] = useState<"capture" | "live3d">("capture");
  const [captureId, setCaptureId] = useState<(typeof CAPTURE_SCREENS)[number]["id"]>("reka");
  const [modelType, setModelType] = useState<GarmentModelType>("kemeja_panjang");
  const [swatchIdx, setSwatchIdx] = useState(0);

  const activeChannel =
    DEMO_CHANNELS.find((c) => c.id === channelId) ?? DEMO_CHANNELS[0];
  const activeCapture =
    CAPTURE_SCREENS.find((s) => s.id === captureId) ?? CAPTURE_SCREENS[0];
  const activeSwatch = LIVE_SWATCHES[swatchIdx];

  const liveConfig: RekaConfig = {
    model_type: modelType,
    fit_style: "regular",
    uv_offset_x: 0,
    uv_offset_y: 0,
    uv_scale: 1,
    sanggit_enabled: true,
    combo_solid_enabled: false,
    combo_color_hex: "#1C1917",
  };

  return (
    <div className="space-y-4">
      <SlideHeading
        eyebrow="04 · DEMO LIVE · BOT PENJUAL & LAYAR 3D PEMBELI"
        title="Satu kain yang sama."
        accentTitle="Siap jual di Telegram, siap putar di 3D."
      />

      <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        {/* Left (6 cols): Clean Seller Telegram Bot Live Demo Cue (no 5 PNG cards embedded) */}
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#13294B] text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#8B5A2B]">
                  SISI PENJUAL · DEMO LIVE TELEGRAM
                </p>
                <p className="text-xs font-extrabold text-[#142235]">
                  Bot Berbasis Tombol (Tanpa Ketik Kode / Prompt)
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#FBF3E8] px-2.5 py-1 font-mono text-[10px] font-bold text-[#8B5A2B]">
              Demo langsung di Telegram
            </span>
          </div>

          {/* 3-step live demo trigger track */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-[#EADBC8] bg-[#FCF9F4] p-3">
              <span className="font-mono text-[10px] font-extrabold text-[#8B5A2B]">LANGKAH 1</span>
              <p className="mt-1 text-xs font-extrabold text-[#142235]">Pilih Kain &amp; Promo</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#525D6B]">
                Diskon tombol 0 / 5 / 10 / 15%, harga web tetap aman.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EADBC8] bg-[#FCF9F4] p-3">
              <span className="font-mono text-[10px] font-extrabold text-[#8B5A2B]">LANGKAH 2</span>
              <p className="mt-1 text-xs font-extrabold text-[#142235]">Generate 5 Kartu</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#525D6B]">
                1 kain asli + 4 model baju simulasi + QR 3D.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EADBC8] bg-[#FCF9F4] p-3">
              <span className="font-mono text-[10px] font-extrabold text-[#0F766E]">LANGKAH 3</span>
              <p className="mt-1 text-xs font-extrabold text-[#142235]">Siap Posting</p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#525D6B]">
                Format &amp; caption terpisah per kanal jualan.
              </p>
            </div>
          </div>

          {/* Multi-platform output selector */}
          <div className="space-y-2.5 rounded-2xl border border-[#E7DAC7] bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#13294B]">
                <MessageSquareText className="h-3.5 w-3.5 text-[#8B5A2B]" />
                Output Multi-Platform
              </span>
              <div className="flex flex-wrap gap-1">
                {DEMO_CHANNELS.map((ch) => {
                  const active = ch.id === activeChannel.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChannelId(ch.id)}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                        active
                          ? "bg-[#8B5A2B] text-white"
                          : "bg-[#F5EFE6] text-[#525D6B] hover:text-[#142235]"
                      }`}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#142235]">{activeChannel.deliverable}</span>
              <span className="ml-2 shrink-0 rounded-md bg-[#EEF3F9] px-2 py-0.5 font-mono text-[10px] font-bold text-[#13294B]">
                {activeChannel.ratio}
              </span>
            </div>

            <p className="rounded-xl bg-[#FAF7F2] px-3 py-2 text-[11.5px] leading-relaxed text-[#475569]">
              &ldquo;{activeChannel.captionSample}&rdquo;
            </p>
          </div>

          {/* Direct action links for live browser jump */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/reka/kain_wkr_001?mode=mobile"
              target="_blank"
              className="glass-interactive inline-flex items-center gap-1.5 rounded-full bg-[#13294B] px-4 py-2 text-xs font-bold text-white"
            >
              <Rotate3d className="h-3.5 w-3.5" />
              <span>Buka Studio 3D</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Link
              href="/jahit/kain_wkr_001?mode=mobile"
              target="_blank"
              className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#0F766E]"
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>Buka Cek Jahit XXL</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Link
              href="/pasar/kain_wkr_001?mode=mobile"
              target="_blank"
              className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-[#8B5A2B]"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>Kit Web /pasar</span>
            </Link>
          </div>
        </GlassPanel>

        {/* Right (6 cols): Hybrid DemoPhoneFrame (Zero-Lag Capture default + 1-click Live 3D) */}
        <div className="flex flex-col items-center gap-3 lg:col-span-6">
          {/* Top Hybrid Mode Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-full border border-[#E5D5C0] bg-white/90 p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setPhoneMode("capture")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10.5px] font-bold transition-colors ${
                  phoneMode === "capture"
                    ? "bg-[#13294B] text-white"
                    : "text-[#525D6B] hover:text-[#142235]"
                }`}
              >
                <Smartphone className="h-3 w-3" />
                <span>Capture Web (0 Lag)</span>
              </button>
              <button
                type="button"
                onClick={() => setPhoneMode("live3d")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10.5px] font-bold transition-colors ${
                  phoneMode === "live3d"
                    ? "bg-[#8B5A2B] text-white"
                    : "text-[#525D6B] hover:text-[#142235]"
                }`}
              >
                <Rotate3d className="h-3 w-3" />
                <span>3D Live Interaktif</span>
              </button>
            </div>

            {phoneMode === "capture" ? (
              <div className="inline-flex items-center gap-1 rounded-full border border-[#E5D5C0] bg-white/80 p-1">
                {CAPTURE_SCREENS.map((screen) => (
                  <button
                    key={screen.id}
                    type="button"
                    onClick={() => setCaptureId(screen.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                      captureId === screen.id
                        ? "bg-[#0F766E] text-white"
                        : "text-[#525D6B] hover:text-[#142235]"
                    }`}
                  >
                    {screen.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="inline-flex items-center gap-1 rounded-full border border-[#E5D5C0] bg-white/80 p-1">
                {LIVE_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModelType(m.id)}
                    className={`cursor-pointer rounded-full px-2 py-1 font-mono text-[10px] font-bold transition-colors ${
                      modelType === m.id
                        ? "bg-[#8B5A2B] text-white"
                        : "text-[#525D6B] hover:text-[#142235]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* DemoPhoneFrame sized proportionally so it never clips on 720p projectors */}
          <div
            className="flex items-center justify-center"
            style={{ "--phone-w": "min(204px, 24vh)" } as React.CSSProperties}
          >
            <DemoPhoneFrame>
              {phoneMode === "capture" ? (
                <div className="relative h-full w-full bg-[#FAF6F0]">
                  <img
                    src={activeCapture.src}
                    alt={`Tangkapan layar ${activeCapture.label} SANGGIT`}
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute right-2 bottom-2 left-2 rounded-xl bg-[#142235]/84 px-2.5 py-1.5 text-center font-mono text-[9px] font-semibold text-white backdrop-blur-xs">
                    {activeCapture.caption}
                  </div>
                </div>
              ) : (
                <div className="relative flex h-full w-full flex-col bg-[#FAF7F2]">
                  <div className="relative min-h-0 flex-1">
                    <GarmentCanvas
                      textureUrl={activeSwatch.img}
                      config={liveConfig}
                      autoRotate
                      className="h-full w-full"
                    />
                    <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 font-mono text-[9px] font-bold text-[#0F766E] shadow-xs">
                      3D LIVE · 0% AI
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E8DEC8] bg-white/95 px-2.5 py-2">
                    <span className="truncate font-mono text-[9.5px] font-bold text-[#142235]">
                      {activeSwatch.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {LIVE_SWATCHES.map((sw, idx) => (
                        <button
                          key={sw.name}
                          type="button"
                          onClick={() => setSwatchIdx(idx)}
                          aria-label={`Pilih motif ${sw.name}`}
                          className={`h-5 w-5 cursor-pointer overflow-hidden rounded-full border ${
                            idx === swatchIdx
                              ? "scale-110 border-[#8B5A2B] ring-2 ring-[#8B5A2B]/30"
                              : "border-[#D9C7B0] opacity-75"
                          }`}
                        >
                          <img src={sw.img} alt={sw.name} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </DemoPhoneFrame>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 05: PERAN AI, BUKTI MUTU & KALKULATOR BIAYA INTERAKTIF
   ========================================================================== */
export function Slide5AiCostProof({ beat }: { beat: number }) {
  const [monthlyFabrics, setMonthlyFabrics] = useState<number>(100);
  const aiMonthlyIdr = monthlyFabrics * AI_KIT_COST_PER_NEW_FABRIC_IDR;
  const totalWithWorkerIdr = aiMonthlyIdr + WORKER_MONTHLY_BASE_IDR;
  const pctOfOneFabric = Math.min(100, Math.round((totalWithWorkerIdr / 1200000) * 100));
  const highlightCalc = beat >= 1;

  return (
    <div className="space-y-5">
      <SlideHeading
        eyebrow="05 · PERAN AI, PENGUJIAN & BIAYA NYATA"
        title="AI hanya di bagian yang tepat."
        accentTitle="Biayanya terukur sejak hari pertama."
      />

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: AI vs 0% AI Discipline + Verification Proof */}
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-6"
        >
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#BFE5DF] bg-[#F2FBF9] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-extrabold text-[#0F766E]">
                  <Layers className="h-3.5 w-3.5" />
                  0% AI · DETERMINISTIK &amp; RP 0 / SCAN
                </span>
                <span className="font-mono text-[10px] font-bold text-[#0F766E]">BROWSER</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#142235]">
                Pratinjau 3D Three.js (<strong>100% piksel kain asli</strong>), rumus potong
                sanggit S–XXL, dan template caption dasar. Bebas halusinasi motif.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E7DAC7] bg-[#FCF9F4] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-extrabold text-[#8B5A2B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI TERKENDALI · GUARDRAIL &amp; CACHE
                </span>
                <span className="font-mono text-[10px] font-bold text-[#8B5A2B]">TERBATAS</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#142235]">
                Cek foto buram/gelap &amp; draf cerita (Gemini Vision), plus 4 ilustrasi baju
                promosi Telegram (OpenRouter) dengan label simulasi, cache Blob, &amp; budget guard.
              </p>
            </div>
          </div>

          {/* Engineering Proof Strip */}
          <div className="space-y-2.5 rounded-2xl border border-[#E5DACB] bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#13294B]">
                BUKTI PENGUJIAN &amp; OBSERVABILITAS
              </span>
              <Link
                href="/api/traces"
                target="_blank"
                className="inline-flex items-center gap-1 rounded-full bg-[#EEF3F9] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#13294B] hover:bg-[#DCE7F5]"
              >
                <span>/api/traces</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#FAF7F2] px-2 py-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-[#0F766E]">
                  <CountUp to={20} from={14} duration={0.6} />/20
                </p>
                <p className="text-[10.5px] font-semibold text-[#525D6B]">Golden Eval</p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] px-2 py-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-[#13294B]">
                  <CountUp to={93} duration={0.6} />/93
                </p>
                <p className="text-[10.5px] font-semibold text-[#525D6B]">Unit Test CI</p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] px-2 py-2">
                <p className="font-mono text-lg font-extrabold tabular-nums text-[#8B5A2B]">0%</p>
                <p className="text-[10.5px] font-semibold text-[#525D6B]">Salah Pakem</p>
              </div>
            </div>
          </div>
        </GlassPanel>

        {/* Right: Transparent Interactive Cost Calculator */}
        <GlassPanel
          tone="azure"
          rounded="3xl"
          className={`flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-6 transition-all ${
            highlightCalc ? "ring-2 ring-[#8B5A2B]/35" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#8B5A2B]">
              RINCIAN BIAYA TERUKUR (DES 2026)
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E]">
              Dari usage.cost nyata
            </span>
          </div>

          <div className="divide-y divide-[#EFE7DB] overflow-hidden rounded-2xl border border-[#EADBC8] bg-white">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-[#142235]">3D 360° &amp; Cek Jahit Pembeli</span>
              <span className="font-mono font-extrabold text-[#0F766E]">Rp 0 / scan</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-[#142235]">Analisis Foto (Gemini Vision)</span>
              <span className="font-mono font-extrabold text-[#0F766E]">
                Rp 0 <span className="font-normal text-[#525D6B]">(Free 500/hr)</span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-[#142235]">
                4 Foto Baju AI Telegram (1× kain baru)
              </span>
              <span className="font-mono font-extrabold text-[#8B5A2B]">Rp 2.604 / kain</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-[#142235]">
                Ganti Promo / Story / Shopee (Cache)
              </span>
              <span className="font-mono font-extrabold text-[#0F766E]">Rp 0</span>
            </div>
          </div>

          {/* Interactive Monthly Estimator */}
          <div className="space-y-2.5 rounded-2xl border border-[#DFCEB8] bg-white/95 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#142235]">
                Simulasi kain baru / bulan:
              </span>
              <div className="flex items-center gap-1">
                {COST_VOLUME_PRESETS.map((vol) => {
                  const active = monthlyFabrics === vol;
                  return (
                    <button
                      key={vol}
                      type="button"
                      onClick={() => setMonthlyFabrics(vol)}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold transition-colors ${
                        active
                          ? "bg-[#13294B] text-white"
                          : "bg-[#F5EFE6] text-[#525D6B] hover:text-[#142235]"
                      }`}
                    >
                      {vol}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="font-mono text-2xl font-extrabold tabular-nums text-[#142235]">
                  {formatRupiah(aiMonthlyIdr)}
                  <span className="text-xs font-semibold text-[#525D6B]"> / bln AI</span>
                </p>
                <p className="text-[11px] font-medium text-[#525D6B]">
                  + worker ringan (~Rp 65 rb) ={" "}
                  <strong className="text-[#142235]">{formatRupiah(totalWithWorkerIdr)}/bln</strong>
                </p>
              </div>
              <span className="rounded-xl bg-[#E6F6F4] px-2.5 py-1 font-mono text-[10.5px] font-extrabold text-[#0F766E]">
                ≈ {pctOfOneFabric}% harga 1 kain
              </span>
            </div>

            <div className="space-y-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE7DB]">
                <motion.div
                  className="h-full rounded-full bg-[#0F766E]"
                  animate={{ width: `${pctOfOneFabric}%` }}
                  transition={AGAR_SPRING}
                />
              </div>
              <p className="text-[10.5px] font-medium text-[#525D6B]">
                Perbandingan terhadap 1 lembar batik tulis tengah (Rp 1.200.000). Rentang jual
                Giriloyo Rp 800 rb – 2,5 jt.
              </p>
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 06: KELANJUTAN PROYEK GIRILOYO (3-STATION TRANSIT ROADMAP)
   ========================================================================== */
export function Slide6RoadmapGiriloyo({
  beat,
  onSelectBeat,
}: {
  beat: number;
  onSelectBeat: (b: number) => void;
}) {
  const activeIdx = Math.min(ROADMAP_STATIONS.length - 1, Math.max(0, beat));
  const station = ROADMAP_STATIONS[activeIdx];

  return (
    <div className="space-y-4">
      <SlideHeading
        eyebrow="06 · KELANJUTAN PROYEK · DARI IZIN PILOT KE EKOSISTEM DESA"
        title="Dimulai dari 1–2 kain ber-QR"
        accentTitle="di Galeri Giriloyo."
      />

      {/* 3-Station Transit Rail (harness routeSVG inspired) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-8"
        >
          {/* Horizontal station tabs */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[18px] right-[16%] left-[16%] hidden h-[2px] bg-[#E8DEC8] sm:block"
            />
            <div className="grid grid-cols-3 gap-2.5">
              {ROADMAP_STATIONS.map((st, idx) => {
                const isActive = idx === activeIdx;
                const isDone = idx <= activeIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectBeat(idx)}
                    className={`relative flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition-all ${
                      isActive
                        ? "border-[#0F766E] bg-white shadow-sm"
                        : "border-[#EADBC8] bg-[#FCF9F4] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10.5px] font-extrabold text-white ${
                          isDone ? "bg-[#0F766E]" : "bg-[#C7B7A2]"
                        }`}
                      >
                        {st.step}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-[#8B5A2B]">
                        {st.horizon}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs font-extrabold text-[#142235]">
                      {st.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Station Detail */}
          <AnimatePresence mode="wait">
            <motion.div
              key={station.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: EXPO_OUT }}
              className="space-y-3 rounded-2xl border border-[#E7DAC7] bg-[#FCF9F4] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-extrabold tracking-[0.08em] text-[#0F766E]">
                  {station.tag}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#8B5A2B]">
                  {station.badge}
                </span>
              </div>

              <h3 className="text-base font-extrabold text-[#142235] sm:text-lg">
                {station.title}
              </h3>

              <ul className="space-y-1.5">
                {station.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2 text-xs font-medium leading-relaxed text-[#334155] sm:text-[13px]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </GlassPanel>

        {/* Right: Field Location Proof Photos + Direct Links */}
        <GlassPanel
          tone="emerald"
          rounded="3xl"
          className="flex flex-col justify-between gap-3.5 p-4 sm:p-5 lg:col-span-4"
        >
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0F766E]">
            LOKASI PILOT · GIRILOYO
          </span>

          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
            <div className="relative h-[112px] overflow-hidden rounded-2xl border border-[#C6E5DF] bg-white">
              <img
                src="/dokumentasi/plang-giriloyo.jpg"
                alt="Plang lokasi Sentra Batik Tulis Giriloyo Wukirsari"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1.5 left-2 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[9.5px] font-bold text-white">
                Kampung Batik Giriloyo
              </span>
            </div>
            <div className="relative h-[112px] overflow-hidden rounded-2xl border border-[#C6E5DF] bg-white">
              <img
                src="/dokumentasi/galeri-rak-giriloyo.jpg"
                alt="Rak pajangan kain batik tulis di Galeri Paguyuban Giriloyo"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1.5 left-2 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[9.5px] font-bold text-white">
                Rak Galeri · Uji 1–2 Kain QR
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <Link
              href="/"
              target="_blank"
              className="glass-interactive flex w-full items-center justify-center gap-1.5 rounded-full bg-[#13294B] px-4 py-2 font-mono text-[11px] font-bold text-white"
            >
              <span>sanggit-wukirsari.vercel.app</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <p className="text-center font-mono text-[10.5px] font-bold text-[#475569]">
              Tim SANGGIT · Faiz &amp; M. Faris
            </p>
          </div>
        </GlassPanel>
      </div>

      {/* Honest Live Status Footer */}
      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col items-center justify-between gap-2 px-4 py-2 text-[11px] sm:flex-row"
      >
        <div className="flex items-center gap-2 text-[#142235]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
          <span>
            <strong className="text-[#0F766E]">Live hari ini:</strong> Bot 5 Kartu + Promo, 3D
            360°, Try-On, Cek Jahit WA, Kit /pasar, /api/traces.{" "}
            <strong className="text-[#8B5A2B]">Tahap lanjut:</strong> Foto Clean AI (billing
            Gemini) &amp; stok live (Bulan 2).
          </span>
        </div>
        <span className="shrink-0 font-mono text-[10.5px] font-bold text-[#8B5A2B]">
          Sumber Q&amp;A: tekan 0
        </span>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 07 (LAMPIRAN Q&A): SUMBER DATA & TAUTAN LANGSUNG TERVERIFIKASI
   ========================================================================== */
const PRIMARY_CITATIONS = [
  {
    metric: "Rp 800 rb – 2,5 jt",
    detail: "Harga batik tulis manual (2–3 bln; 2× batik & 2× warna)",
    source: "W2 · 10 Des",
  },
  {
    metric: "2,5 m × 1,05–1,10 m",
    detail: "Ukuran standar kain lembaran (cukup sampai XXL)",
    source: "W2 · 10 Des",
  },
  {
    metric: "~100–125 ptg / bln",
    detail: "Penjualan galeri Paguyuban (Nov: 120; puncak ~200)",
    source: "W1 & W2",
  },
  {
    metric: "~45.000 tamu / th",
    detail: "Kunjungan wisata (~4.000/bln; tahun ini melandai)",
    source: "W2 · 10 Des",
  },
  {
    metric: "Rp 250 rb / baju",
    detail: "Jasa jahit mitra desa (vs Rp 500–700 rb di luar desa)",
    source: "W2 · 10 Des",
  },
  {
    metric: "1 dari 35 pengurus",
    detail: "Penggerak digital harian; pola kaca fisik; izin uji 1–2 kain",
    source: "W1 & W2",
  },
] as const;

const EXTERNAL_CITATIONS = [
  {
    tag: "BPS PODES 2024 / GSDI",
    metric: "315 UMKM batik · 25 penjahit · 18.563 jiwa · 16 dusun · Skor 95/100",
    sourceLabel: "solidaritasdigital.id/#desa=3402090008",
    href: "https://solidaritasdigital.id/#desa=3402090008",
  },
  {
    tag: "UN TOURISM 2024",
    metric: "Desa Wukirsari terpilih Best Tourism Villages 2024 (Kolombia) & Juara 1 ADWI 2023",
    sourceLabel: "tourism-villages.unwto.org/wukirsari",
    href: "https://tourism-villages.unwto.org/en/villages/wukirsari-indonesia/",
  },
  {
    tag: "GOOGLE OFFICIAL (14 JUN 2023)",
    metric: "59% pembeli online kecewa beda ekspektasi; 42% kurang terwakili model",
    sourceLabel: "blog.google/ai-virtual-try-on-google-shopping",
    href: "https://blog.google/products-and-platforms/products/shopping/ai-virtual-try-on-google-shopping/",
  },
  {
    tag: "SHOPIFY OFFICIAL (3D & AR)",
    metric: "+44% add-to-cart, +27% order (Rebecca Minkoff); rata-rata konversi 3D/AR +94%",
    sourceLabel: "shopify.com/blog/ar-shopping",
    href: "https://www.shopify.com/blog/ar-shopping",
  },
] as const;

export function Slide7DataSourcesAppendix() {
  return (
    <div className="space-y-4">
      <div className="max-w-4xl space-y-1.5">
        <p className="glacial-eyebrow">07 · Lampiran Q&amp;A (Sumber Data &amp; Tautan Langsung)</p>
        <h2 className="glacial-h2">
          Semua angka berasal dari lapangan, data resmi, dan log sistem.
        </h2>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <GlassPanel
          tone="elevated"
          className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F766E]">
              DATA PRIMER · WAWANCARA GIRILOYO (10 DES 2026)
            </span>
            <Link
              href="/studi-kasus"
              target="_blank"
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E6F6F4] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E] transition-colors hover:bg-[#D1EFEA]"
            >
              <span>Buka Ringkasan</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#EFE7DB] overflow-hidden rounded-2xl border border-[#EFE7DB] bg-white">
            {PRIMARY_CITATIONS.map((row) => (
              <div
                key={row.metric}
                className="grid grid-cols-12 items-center gap-2 px-3 py-2 text-xs"
              >
                <span className="col-span-4 font-mono text-[11.5px] font-extrabold text-[#142235]">
                  {row.metric}
                </span>
                <span className="col-span-5 text-[11.5px] leading-snug text-[#475569] sm:col-span-6">
                  {row.detail}
                </span>
                <span className="col-span-3 whitespace-nowrap text-right font-mono text-[10px] font-semibold text-[#0F766E] sm:col-span-2">
                  {row.source}
                </span>
              </div>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel
          tone="azure"
          className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#8B5A2B]">
              SUMBER RESMI, RISET ONLINE &amp; BUKTI SISTEM
            </span>
            <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#8B5A2B]">
              Klik untuk buka
            </span>
          </div>

          <div className="space-y-2">
            {EXTERNAL_CITATIONS.map((item) => (
              <a
                key={item.tag}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-xl border border-[#EFE7DB] bg-white/95 px-3 py-2 transition-all hover:border-[#8B5A2B]/55 hover:bg-white hover:shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-extrabold tracking-[0.06em] text-[#8B5A2B]">
                    {item.tag}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1 font-mono text-[9.5px] font-semibold text-[#13294B] underline-offset-2 group-hover:text-[#8B5A2B] group-hover:underline">
                    <span className="truncate">{item.sourceLabel}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-[#142235]">
                  {item.metric}
                </p>
              </a>
            ))}

            <div className="rounded-xl border border-[#EFE7DB] bg-white/95 px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-extrabold tracking-[0.06em] text-[#0F766E]">
                  BUKTI SISTEM SANGGIT
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://github.com/Faiz-abdurrachman/tekstil/blob/main/evals/reports/latest-eval-report.json"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#13294B] underline-offset-2 hover:text-[#8B5A2B] hover:underline"
                  >
                    <span>Eval 20/20 (GitHub)</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                  <Link
                    href="/api/traces"
                    target="_blank"
                    className="inline-flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#0F766E] underline-offset-2 hover:underline"
                  >
                    <span>/api/traces</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </Link>
                </div>
              </div>
              <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-[#142235]">
                20/20 Eval (0% salah motif) · 93/93 Vitest CI · Rp 2.604/kain baru · Rp 0/scan 3D
              </p>
            </div>
          </div>
        </GlassPanel>
      </div>

      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col gap-1.5 px-4 py-2 text-[11px] lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-center gap-2 text-[#142235]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#8B5A2B]" />
          <span>
            <strong className="text-[#8B5A2B]">Rule 04:</strong> Narasumber lapangan dianonimkan
            (W1 = Sekretaris Paguyuban, W2 = Pengurus Senior). Rekaman asli tersedia saat Q&amp;A.
          </span>
        </div>
        <span className="font-mono text-[10px] font-bold text-[#525D6B]">
          Pintasan Q&amp;A: tekan 0 / End
        </span>
      </GlassPanel>
    </div>
  );
}
