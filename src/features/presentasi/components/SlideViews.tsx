"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeftRight,
  ExternalLink,
  MessageSquareText,
  QrCode,
  Scissors,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { RekaConfig } from "@/core/types";
import { GlassPanel } from "./GlassPrimitives";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((m) => m.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#FAF7F2]">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E2D6C5] border-t-[#8B5A2B]" />
          <span className="font-mono text-[11px] font-semibold text-[#525D6B]">
            Memuat 3D…
          </span>
        </div>
      </div>
    ),
  }
);

const SLIDE1_CONFIG: RekaConfig = {
  model_type: "kemeja_panjang",
  fit_style: "regular",
  uv_offset_x: 0,
  uv_offset_y: 0,
  uv_scale: 1,
  sanggit_enabled: true,
  combo_solid_enabled: false,
  combo_color_hex: "#1C1917",
};

const HERO_SWATCHES = [
  { name: "Wahyu Tumurun", img: "/samples/wahyu-tumurun.jpg" },
  { name: "Sido Mukti", img: "/samples/sido-mukti-indigo.jpg" },
  { name: "Sekar Jagad", img: "/samples/sekar-jagad-alam.jpg" },
] as const;

function AppleHeading({
  eyebrow,
  title,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mx-auto max-w-4xl space-y-2 text-center" : "max-w-4xl space-y-2"}>
      <p className="glacial-eyebrow">{eyebrow}</p>
      <h2 className="glacial-h2">{title}</h2>
    </div>
  );
}

/* ==========================================================================
   SLIDE 01: APPLE HERO — 1 STATEMENT + GIANT LIVE 3D BATIK
   ========================================================================== */
export function Slide1AppleHook({ onNext }: { onNext: () => void }) {
  const [idx, setIdx] = useState(0);
  const current = HERO_SWATCHES[idx];

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="space-y-6 lg:col-span-6">
        <p className="glacial-eyebrow">SANGGIT · KAMPUNG BATIK GIRILOYO, WUKIRSARI</p>

        <h1 className="glacial-h1">
          Tiga bulan ditulis tangan.{" "}
          <span className="text-[#8B5A2B]">Terhenti di foto datar.</span>
        </h1>

        <p className="max-w-lg text-base font-medium leading-relaxed text-[#525D6B] sm:text-lg">
          Kain tulis <strong className="text-[#142235]">Rp 800 rb – 2,5 jt</strong>. Kunjungan{" "}
          <strong className="text-[#142235]">45.000 tamu/th</strong> sedang turun — jualan online
          kini penopang utama.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onNext}
            className="glass-interactive inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#13294B] px-6 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(19,41,75,0.45)] hover:bg-[#1E3B68]"
          >
            <span>Lihat Masalahnya</span>
          </button>
          <span className="font-mono text-xs font-semibold text-[#8B5A2B]">
            UN Tourism Best Village 2024
          </span>
        </div>
      </div>

      <div className="lg:col-span-6">
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col items-center justify-between p-4 sm:p-5"
        >
          <div className="relative h-[320px] w-full overflow-hidden rounded-[22px] bg-[#FAF7F2] sm:h-[365px]">
            <GarmentCanvas
              textureUrl={current.img}
              config={SLIDE1_CONFIG}
              autoRotate
              className="h-full w-full"
            />
            <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 font-mono text-[10.5px] font-bold text-[#0F766E] shadow-xs">
              LIVE 3D · 0% AI
            </span>
          </div>

          <div className="mt-3.5 flex w-full items-center justify-between gap-3 px-1">
            <span className="text-xs font-bold text-[#142235]">{current.name}</span>
            <div className="flex items-center gap-2">
              {HERO_SWATCHES.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Ganti motif ${s.name}`}
                  className={`h-8 w-8 cursor-pointer overflow-hidden rounded-full border-2 transition-transform ${
                    i === idx
                      ? "scale-110 border-[#8B5A2B] ring-2 ring-[#8B5A2B]/25"
                      : "border-white opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={s.img} alt={s.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 02: MASALAH PEMBELI — POLA KACA OFFLINE VS 59% GOOGLE
   ========================================================================== */
export function Slide2BuyerProblem() {
  return (
    <div className="space-y-7">
      <AppleHeading
        eyebrow="02 · Masalah Pembeli"
        title="Tahu dari online. Transaksi tetap offline."
      />

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Pola Kaca (Offline) vs Kain Datar (Online) */}
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col justify-between gap-5 p-6 lg:col-span-7"
        >
          <div className="grid grid-cols-2 gap-4">
            {/* Offline Pola Kaca visual */}
            <div className="relative h-[220px] overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FAF7F2]">
              <img
                src="/samples/wahyu-tumurun.jpg"
                alt="Kain batik di balik pola kaca"
                className="h-full w-full object-cover"
              />
              {/* Clean translucent glass shirt cutout overlay */}
              <svg
                viewBox="0 0 200 220"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <mask id="shirt-cutout">
                    <rect width="200" height="220" fill="white" />
                    <path
                      d="M78,34 L100,48 L122,34 L152,48 L178,96 L154,110 L140,84 L140,192 L60,192 L60,84 L46,110 L22,96 L48,48 Z"
                      fill="black"
                    />
                  </mask>
                </defs>
                <rect
                  width="200"
                  height="220"
                  fill="rgba(255,255,255,0.78)"
                  mask="url(#shirt-cutout)"
                />
                <path
                  d="M78,34 L100,48 L122,34 L152,48 L178,96 L154,110 L140,84 L140,192 L60,192 L60,84 L46,110 L22,96 L48,48 Z"
                  fill="none"
                  stroke="#13294B"
                  strokeWidth="2.5"
                />
              </svg>
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#13294B] px-3 py-1 font-mono text-[10px] font-bold text-white">
                OFFLINE · POLA KACA (1 MODEL)
              </span>
            </div>

            {/* Online Flat Cloth */}
            <div className="relative h-[220px] overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FAF7F2]">
              <img
                src="/samples/sido-mukti-indigo.jpg"
                alt="Foto kain datar di katalog online"
                className="h-full w-full object-cover opacity-90"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#8B5A2B] px-3 py-1 font-mono text-[10px] font-bold text-white">
                ONLINE · KAIN DATAR
              </span>
            </div>
          </div>

          <p className="text-lg font-bold leading-snug text-[#142235]">
            Di galeri ada pola kaca kemeja. Di HP pembeli online, cuma kain mentahan datar.
          </p>
        </GlassPanel>

        {/* Right: Single Giant Google Stat */}
        <GlassPanel
          tone="azure"
          rounded="3xl"
          className="flex flex-col justify-between p-7 lg:col-span-5"
        >
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#8B5A2B]">
            GOOGLE OFFICIAL · 2023
          </span>

          <div className="my-auto py-4">
            <p className="text-[clamp(4.4rem,8vw,6.2rem)] font-black leading-none tracking-tight tabular-nums text-[#8B5A2B]">
              59%
            </p>
            <p className="mt-4 text-lg font-bold leading-snug text-[#142235]">
              Pembeli fashion online kecewa saat baju di badan beda dari foto datar.
            </p>
          </div>

          <p className="font-mono text-xs font-semibold text-[#525D6B]">
            Ditambah ragu: cukup nggak untuk XL / XXL?
          </p>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 03: MASALAH PENJUAL — GIANT 1 / 35 HERO VISUAL (ZERO BUTIK JAKARTA)
   ========================================================================== */
export function Slide3SellerBottleneck() {
  const dots = Array.from({ length: 35 }, (_, i) => i);

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center space-y-7 text-center">
      <AppleHeading
        eyebrow="03 · Masalah Penjual"
        title="Kendala terbesar warga: promosi online."
        centered
      />

      <GlassPanel
        tone="elevated"
        rounded="3xl"
        className="flex w-full flex-col items-center gap-6 px-8 py-9 sm:px-12"
      >
        <div className="flex items-baseline justify-center gap-3 font-mono">
          <span className="text-[clamp(4.2rem,8.5vw,6.5rem)] font-black leading-none tracking-tight text-[#8B5A2B]">
            1
          </span>
          <span className="text-4xl font-bold text-[#94A3B8] sm:text-5xl">/</span>
          <span className="text-[clamp(3.6rem,7vw,5.4rem)] font-black leading-none tracking-tight text-[#13294B]">
            35
          </span>
        </div>

        <p className="max-w-xl text-xl font-bold leading-snug text-[#142235] sm:text-2xl">
          Baru satu dari 35 pengurus yang rutin memegang konten promosi digital harian.
        </p>

        {/* Clean minimalist 35-dot visual (1 bronze + 34 muted in one sleek row) */}
        <div
          className="flex flex-wrap items-center justify-center gap-1.5 pt-1 sm:gap-2"
          aria-label="1 dari 35 pengurus aktif digital"
        >
          {dots.map((d) => (
            <span
              key={d}
              className={
                d === 0
                  ? "h-3.5 w-3.5 rounded-full bg-[#8B5A2B] ring-4 ring-[#8B5A2B]/25"
                  : "h-2.5 w-2.5 rounded-full bg-[#E5DDD0]"
              }
            />
          ))}
        </div>

        <p className="font-mono text-xs font-semibold text-[#525D6B]">
          Mayoritas pembatik ibu-ibu · 315 UMKM batik Wukirsari · butuh alat promosi instan
        </p>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 04: SOLUSI SANGGIT — 3 CLEAN APPLE PILLARS
   ========================================================================== */
export function Slide4SanggitSolution() {
  const pillars = [
    {
      num: "01",
      role: "PENJUAL",
      title: "Bot → 5 Gambar & Promo",
      desc: "Kirim 1 foto kain, klik tombol → 1 kain asli + 4 baju, promo, & caption IG, TikTok, WA, Shopee.",
      icon: MessageSquareText,
      tone: "elevated" as const,
      color: "text-[#13294B]",
      bg: "bg-[#13294B]/8",
    },
    {
      num: "02",
      role: "PEMBELI",
      title: "Link / QR → 3D & Try-On",
      desc: "Online klik link, tamu galeri scan QR → putar 3D 360° (4 model, motif 100% asli) & Try-On tanpa app.",
      icon: QrCode,
      tone: "azure" as const,
      color: "text-[#8B5A2B]",
      bg: "bg-[#8B5A2B]/12",
    },
    {
      num: "03",
      role: "PENJAHIT DESA",
      title: "Cek XXL → WA Penjahit",
      desc: "Rumus pasti 0% AI cek kain 2,5 m cukup hingga XXL lalu kirim pesanan ke WA penjahit desa.",
      icon: Scissors,
      tone: "emerald" as const,
      color: "text-[#0F766E]",
      bg: "bg-[#0F766E]/12",
    },
  ];

  return (
    <div className="space-y-7">
      <AppleHeading
        eyebrow="04 · Solusi SANGGIT"
        title="Satu foto kain. Promosi penjual & ruang coba 3D langsung jadi."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <GlassPanel
              key={p.num}
              tone={p.tone}
              rounded="3xl"
              className="flex flex-col justify-between gap-6 p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono text-xs font-extrabold tracking-[0.14em] ${p.color}`}>
                  {p.num} · {p.role}
                </span>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${p.bg} ${p.color}`}>
                  <Icon className="h-6 w-6" strokeWidth={1.9} />
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-[#142235]">
                  {p.title}
                </h3>
                <p className="text-sm font-medium leading-relaxed text-[#525D6B]">{p.desc}</p>
              </div>
            </GlassPanel>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 05: DEMO LIVE — INTERACTIVE TRY-ON SLIDER
   ========================================================================== */
export function Slide5DemoTryOn() {
  const [pos, setPos] = useState(52);

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <p className="glacial-eyebrow">05 · Demo Live</p>

        <h2 className="glacial-h1">
          Coba di badan.{" "}
          <span className="text-[#8B5A2B]">Sebelum dipotong.</span>
        </h2>

        <p className="text-base font-medium leading-relaxed text-[#525D6B]">
          Geser perbandingan di kanan — atau langsung uji aplikasi live di HP sekarang.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/reka/kain_wkr_001"
            target="_blank"
            className="glass-interactive inline-flex items-center gap-2 rounded-full bg-[#13294B] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(19,41,75,0.45)] hover:bg-[#1E3B68]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Buka Studio 3D Live</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/jahit/kain_wkr_001"
            target="_blank"
            className="glacial-pill glass-interactive inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-[#142235]"
          >
            <span>Cek Jahit XXL</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#8B5A2B]" />
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7">
        <GlassPanel tone="elevated" rounded="3xl" className="p-3 sm:p-4">
          <div className="relative h-[370px] w-full select-none overflow-hidden rounded-[22px] bg-[#EFE9DF] sm:h-[430px]">
            <img
              src="/samples/model-pria.jpg"
              alt="Foto asli pembeli sebelum Try-On"
              className="pointer-events-none h-full w-full object-cover object-top"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
            >
              <img
                src="/samples/tryon-pria-wahyu.jpg"
                alt="Hasil Try-On Batik Wahyu Tumurun"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div
              className="pointer-events-none absolute inset-y-0 w-[3px] bg-white shadow-[0_0_16px_rgba(0,0,0,0.45)]"
              style={{ left: `${pos}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#13294B] text-white shadow-lg">
                <ArrowLeftRight className="h-4 w-4" />
              </div>
            </div>

            <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#13294B]/85 px-3 py-1 text-xs font-bold text-white">
              Foto Asli
            </span>
            <span className="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-[#8B5A2B] px-3 py-1 text-xs font-bold text-white">
              Try-On · Wahyu Tumurun
            </span>

            <input
              type="range"
              min={8}
              max={92}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              onPointerUp={(e) => e.currentTarget.blur()}
              onMouseUp={(e) => e.currentTarget.blur()}
              onTouchEnd={(e) => e.currentTarget.blur()}
              aria-label="Geser perbandingan sebelum dan sesudah Try-On"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 06: BUKTI & AI TEPAT GUNA — 3 GIANT APPLE NUMBERS + SDLC STRIP
   ========================================================================== */
export function Slide6ProofAndAiRigor() {
  const stats = [
    {
      eyebrow: "KONVERSI 3D · SHOPIFY",
      num: "+94%",
      desc: "Rata-rata konversi produk 3D/AR (+44% add-to-cart)",
      tone: "azure" as const,
      color: "text-[#8B5A2B]",
    },
    {
      eyebrow: "EVAL & CI OTOMATIS",
      num: "20 / 20",
      desc: "0% halusinasi pakem · 85 / 85 tes lulus di GitHub CI",
      tone: "emerald" as const,
      color: "text-[#0F766E]",
    },
    {
      eyebrow: "BIAYA SCAN 3D PEMBELI",
      num: "Rp 0",
      desc: "3D & rumus potong 0% AI · Cache Blob Rp 0",
      tone: "elevated" as const,
      color: "text-[#13294B]",
    },
  ];

  return (
    <div className="space-y-6">
      <AppleHeading
        eyebrow="06 · Mengapa 3D & AI Tepat Guna"
        title="3D & rumus potong nol persen AI. Teruji dan terlacak."
        centered
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {stats.map((s) => (
          <GlassPanel
            key={s.eyebrow}
            tone={s.tone}
            rounded="3xl"
            className="flex flex-col items-center justify-center gap-3 px-6 py-8 text-center"
          >
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#525D6B]">
              {s.eyebrow}
            </span>
            <p className={`font-mono text-[clamp(3rem,5.2vw,4.4rem)] font-black leading-none tracking-tight tabular-nums ${s.color}`}>
              {s.num}
            </p>
            <p className="max-w-[240px] text-sm font-semibold leading-snug text-[#142235]">
              {s.desc}
            </p>
          </GlassPanel>
        ))}
      </div>

      {/* Single clean SDLC & Tracer bar */}
      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col items-center justify-between gap-3 px-5 py-3 sm:flex-row"
      >
        <span className="font-mono text-[11px] font-semibold text-[#525D6B]">
          SDLC: Riset Giriloyo → Spec → Build → Eval 14 ke 20 → CI 85/85 → Live E2E
        </span>
        <Link
          href="/api/traces"
          target="_blank"
          className="glacial-pill glass-interactive inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-[#8B5A2B]"
        >
          <span>/api/traces</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 07: DAMPAK DESA & IZIN PILOT — CLEAN KEYNOTE FINALE
   ========================================================================== */
export function Slide7ImpactAndPilot() {
  return (
    <div className="space-y-6">
      <AppleHeading
        eyebrow="07 · Dampak Desa & Langkah Selanjutnya"
        title="Nilai tambah tinggal di desa."
        centered
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <GlassPanel
          tone="emerald"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-7 sm:p-8"
        >
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            JAHIT MITRA DESA WUKIRSARI
          </span>
          <div>
            <p className="font-mono text-[clamp(3.2rem,5.8vw,4.8rem)] font-black leading-none tracking-tight text-[#0F766E]">
              Rp 250 rb
            </p>
            <p className="mt-3 text-lg font-bold text-[#142235]">
              Separuh tarif luar desa (Rp 500–700 rb/baju).
            </p>
          </div>
          <p className="text-sm font-medium text-[#525D6B]">
            25 penjahit lokal desa ikut menerima order terstruktur lewat WhatsApp.
          </p>
        </GlassPanel>

        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex flex-col justify-between gap-4 p-7 sm:p-8"
        >
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#8B5A2B]">
            IZIN PILOT GALERI (10 DES 2026)
          </span>
          <div>
            <p className="text-3xl font-black leading-tight tracking-tight text-[#142235] sm:text-4xl">
              Uji pajang 1–2 kain ber-QR di Galeri Giriloyo.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#525D6B]">
              Siap direplikasi ke Tenun Lurik Klaten &amp; Batik Kulon Progo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/"
              target="_blank"
              className="glass-interactive inline-flex items-center gap-1.5 rounded-full bg-[#13294B] px-4 py-2 font-mono text-xs font-bold text-white"
            >
              <span>sanggit-wukirsari.vercel.app</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <span className="font-mono text-xs font-bold text-[#525D6B]">
              Tim: Faiz &amp; M. Faris
            </span>
          </div>
        </GlassPanel>
      </div>

      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col items-center justify-between gap-2 px-5 py-2.5 text-[11px] sm:flex-row"
      >
        <div className="flex items-center gap-2 text-[#142235]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
          <span>
            <strong className="text-[#0F766E]">Live:</strong> Bot 5 Kartu + Promo, 3D, Try-On, Jahit WA, Kit /pasar, /api/traces ·{" "}
            <strong className="text-[#8B5A2B]">Jujur:</strong> Foto Clean AI menunggu billing.
          </span>
        </div>
        <span className="font-mono text-[10.5px] font-bold text-[#8B5A2B]">
          Q&amp;A Sumber Data: tekan 0
        </span>
      </GlassPanel>
    </div>
  );
}

/* ==========================================================================
   SLIDE 08 (LAMPIRAN Q&A): SUMBER DATA & SITASI TERVERIFIKASI
   ========================================================================== */
const PRIMARY_CITATIONS = [
  {
    metric: "Rp 800 rb – 2,5 jt",
    detail: "Harga batik tulis manual (2–3 bln; 2× batik & 2× warna)",
    source: "W2 · 10 Des",
  },
  {
    metric: "2,5 m × 1,05–1,10 m",
    detail: "Ukuran standar kain lembaran (cukup hingga XXL)",
    source: "W2 · 10 Des",
  },
  {
    metric: "~100–125 ptg / bln",
    detail: "Penjualan galeri Paguyuban (Nov: 120; puncak ~200)",
    source: "W1 & W2",
  },
  {
    metric: "~45.000 tamu / th",
    detail: "Kunjungan wisata (~4.000/bln; tahun ini menurun)",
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
    source: "solidaritasdigital.id/#desa=3402090008",
  },
  {
    tag: "PENGHARGAAN RESMI",
    metric: "Juara 1 ADWI 2023 & UN Tourism Best Tourism Villages 2024",
    source: "Kemenparekraf RI & UN Tourism (Kolombia)",
  },
  {
    tag: "GOOGLE (14 JUN 2023)",
    metric: "59% pembeli online kecewa beda ekspektasi; 42% tak terwakili model",
    source: "Google Official Blog — Virtual Try-On",
  },
  {
    tag: "SHOPIFY OFFICIAL",
    metric: "+44% add-to-cart, +27% order (Rebecca Minkoff); rata-rata 3D/AR +94%",
    source: "Shopify Enterprise 3D/AR Benchmark",
  },
  {
    tag: "BUKTI SISTEM SANGGIT",
    metric: "20/20 Eval (0% halusinasi) · 85/85 Vitest CI · Rp 0/scan 3D & cache Blob",
    source: "latest-eval-report.json & /api/traces",
  },
] as const;

export function Slide8DataSourcesAppendix() {
  return (
    <div className="space-y-4">
      <AppleHeading
        eyebrow="08 · Lampiran Q&A — Sumber Data & Sitasi"
        title="Semua angka bersumber dari lapangan, data resmi, dan log terukur."
      />

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <GlassPanel tone="elevated" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F766E]">
              DATA PRIMER · WAWANCARA GIRILOYO (10 DES 2026)
            </span>
            <span className="shrink-0 rounded-full bg-[#E6F6F4] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E]">
              W1 &amp; W2
            </span>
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
                <span className="col-span-6 text-[11.5px] leading-snug text-[#475569]">
                  {row.detail}
                </span>
                <span className="col-span-2 whitespace-nowrap text-right font-mono text-[10px] font-semibold text-[#0F766E]">
                  {row.source}
                </span>
              </div>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel tone="azure" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#8B5A2B]">
              DATA RESMI, RISET ONLINE &amp; BUKTI SISTEM
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#8B5A2B]">
              Terverifikasi
            </span>
          </div>

          <div className="space-y-2">
            {EXTERNAL_CITATIONS.map((item) => (
              <div
                key={item.tag}
                className="rounded-xl border border-[#EFE7DB] bg-white/95 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-extrabold tracking-[0.06em] text-[#8B5A2B]">
                    {item.tag}
                  </span>
                  <span className="truncate font-mono text-[9.5px] text-[#64748B]">
                    {item.source}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-[#142235]">
                  {item.metric}
                </p>
              </div>
            ))}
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
            <strong className="text-[#8B5A2B]">Rule 04:</strong> Narasumber lapangan dianonimkan (W1 = Sekretaris Paguyuban, W2 = Pengurus Senior); rekaman asli tersedia untuk verifikasi juri.
          </span>
        </div>
        <span className="font-mono text-[10px] font-bold text-[#525D6B]">
          Pintasan Q&amp;A: tekan 0 / End
        </span>
      </GlassPanel>
    </div>
  );
}
