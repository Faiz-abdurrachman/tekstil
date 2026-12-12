"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { animate, motion, useReducedMotion } from "framer-motion";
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
import { EXPO_OUT } from "../motion";
import { CountUp, GlassPanel, MaskedReveal } from "./GlassPrimitives";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((m) => m.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#FAF7F2]">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E2D6C5] border-t-[#8B5A2B]" />
          <span className="font-mono text-[11px] font-semibold text-[#525D6B]">
            Memuat 3D...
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
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EXPO_OUT }}
        className={`flex items-center gap-2.5 ${centered ? "justify-center" : ""}`}
      >
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, delay: 0.05, ease: EXPO_OUT }}
          className="h-[2px] w-6 origin-left rounded-full bg-[#8B5A2B]"
          aria-hidden="true"
        />
        <p className="glacial-eyebrow">{eyebrow}</p>
      </motion.div>
      <MaskedReveal delay={0.07}>
        <h2 className="glacial-h2">{title}</h2>
      </MaskedReveal>
    </div>
  );
}

/* ==========================================================================
   SLIDE 01: APPLE HERO + CLOTH-UNROLL 3D BATIK
   ========================================================================== */
export function Slide1AppleHook({ onNext }: { onNext: () => void }) {
  const [idx, setIdx] = useState(0);
  const reduced = useReducedMotion();
  const current = HERO_SWATCHES[idx];

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="space-y-6 lg:col-span-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EXPO_OUT }}
          className="flex items-center gap-2.5"
        >
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 0.06, ease: EXPO_OUT }}
            className="h-[2px] w-7 origin-left rounded-full bg-[#8B5A2B]"
            aria-hidden="true"
          />
          <p className="glacial-eyebrow">SANGGIT · KAMPUNG BATIK GIRILOYO, WUKIRSARI</p>
        </motion.div>

        <div className="space-y-1">
          <MaskedReveal delay={0.08}>
            <h1 className="glacial-h1">Batik tulis 3 bulan.</h1>
          </MaskedReveal>
          <MaskedReveal delay={0.18}>
            <p className="glacial-h1" style={{ color: "#8B5A2B" }}>
              Pembeli online ragu checkout.
            </p>
          </MaskedReveal>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28, ease: EXPO_OUT }}
          className="max-w-lg text-base font-medium leading-relaxed text-[#525D6B] sm:text-lg"
        >
          Kain tulis <strong className="text-[#142235]">Rp 800 rb - 2,5 jt</strong> di Giriloyo.
          Kunjungan <strong className="text-[#142235]">45.000 tamu/th</strong> sedang turun, jadi
          jualan online makin penting.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.36, ease: EXPO_OUT }}
          className="flex flex-wrap items-center gap-3 pt-1"
        >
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
        </motion.div>
      </div>

      {/* Cloth unroll clipPath reveal for the live 3D shirt */}
      <motion.div
        className="lg:col-span-6"
        initial={
          reduced
            ? { opacity: 0 }
            : { clipPath: "inset(0 18% 0 18% round 28px)", opacity: 0, scale: 0.96 }
        }
        animate={
          reduced
            ? { opacity: 1 }
            : { clipPath: "inset(0 0% 0 0% round 28px)", opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.68, delay: 0.14, ease: EXPO_OUT }}
      >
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
      </motion.div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 02: MASALAH PEMBELI (POLA KACA DROP ANIMATION + 59% COUNT-UP)
   ========================================================================== */
export function Slide2BuyerProblem() {
  const reduced = useReducedMotion();

  return (
    <div className="space-y-7">
      <AppleHeading
        eyebrow="02 · Masalah Pembeli"
        title="Tahu dari online, tapi belinya tetap offline."
      />

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Pola Kaca drops gently over batik cloth vs flat cloth */}
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="elevated"
            rounded="3xl"
            className="flex h-full flex-col justify-between gap-5 p-6"
          >
            <div className="grid grid-cols-2 gap-4">
              {/* Real Field Photo: Pola Kaca Kemeja inside Galeri Giriloyo */}
              <div className="relative h-[225px] overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FAF7F2]">
                <motion.img
                  src="/dokumentasi/pola-kaca-galeri.jpg"
                  alt="Foto asli pola kaca kerangka kemeja di Galeri Paguyuban Giriloyo"
                  initial={reduced ? { scale: 1 } : { scale: 1.09, y: -6 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.14, ease: EXPO_OUT }}
                  className="h-full w-full object-cover object-[center_36%]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#13294B]/95 px-2.5 py-1 font-mono text-[9.5px] font-bold text-white shadow-xs">
                  FOTO GALERI · POLA KACA (1 MODEL)
                </span>
              </div>

              {/* Real Field Photo: Flat Raw Batik Cloth at Giriloyo */}
              <div className="relative h-[225px] overflow-hidden rounded-2xl border border-[#E5DACB] bg-[#FAF7F2]">
                <motion.img
                  src="/dokumentasi/kain-mentahan-galeri.jpg"
                  alt="Foto asli kain batik tulis lembaran datar di Giriloyo"
                  initial={reduced ? { scale: 1 } : { scale: 1.07 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.85, delay: 0.22, ease: EXPO_OUT }}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#8B5A2B]/95 px-2.5 py-1 font-mono text-[9.5px] font-bold text-white shadow-xs">
                  ONLINE · KAIN DATAR
                </span>
              </div>
            </div>

            <p className="text-lg font-bold leading-snug text-[#142235]">
              Di galeri ada pola kaca buat lihat bentukan kemeja. Di katalog online, pembeli cuma
              lihat kain datar.
            </p>
          </GlassPanel>
        </motion.div>

        {/* Right: Single Giant Google 59% CountUp */}
        <motion.div
          className="lg:col-span-5"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.54, delay: 0.22, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="azure"
            rounded="3xl"
            className="flex h-full flex-col justify-between p-7"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#8B5A2B]">
              GOOGLE OFFICIAL · 2023
            </span>

            <div className="my-auto py-4">
              <p className="text-[clamp(4.4rem,8vw,6.2rem)] font-black leading-none tracking-tight tabular-nums text-[#8B5A2B]">
                <CountUp to={59} duration={0.75} delay={0.22} suffix="%" />
              </p>
              <p className="mt-4 text-lg font-bold leading-snug text-[#142235]">
                Pembeli baju online kecewa karena hasil di badan beda dari fotonya.
              </p>
            </div>

            <p className="font-mono text-xs font-semibold text-[#525D6B]">
              Masih ragu juga: kain 2,5 m cukup buat XL atau XXL?
            </p>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 03: MASALAH PENJUAL (35-DOT WAVE STAGGER + SINGLE BRONZE PULSE)
   ========================================================================== */
export function Slide3SellerBottleneck() {
  const dots = Array.from({ length: 35 }, (_, i) => i);
  const reduced = useReducedMotion();

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center space-y-7 text-center">
      <AppleHeading
        eyebrow="03 · Masalah Penjual"
        title="Kendala utama di lapangan: promosi online."
        centered
      />

      <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.52, delay: 0.12, ease: EXPO_OUT }}
      >
        <GlassPanel
          tone="elevated"
          rounded="3xl"
          className="flex w-full flex-col items-center gap-6 px-8 py-9 sm:px-12"
        >
          <div className="flex items-baseline justify-center gap-3 font-mono">
            <motion.span
              initial={reduced ? { opacity: 1 } : { scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EXPO_OUT }}
              className="text-[clamp(4.2rem,8.5vw,6.5rem)] font-black leading-none tracking-tight text-[#8B5A2B]"
            >
              1
            </motion.span>
            <span className="text-4xl font-bold text-[#94A3B8] sm:text-5xl">/</span>
            <span className="text-[clamp(3.6rem,7vw,5.4rem)] font-black leading-none tracking-tight text-[#13294B]">
              <CountUp to={35} from={1} duration={0.68} delay={0.18} />
            </span>
          </div>

          <p className="max-w-xl text-xl font-bold leading-snug text-[#142235] sm:text-2xl">
            Baru 1 dari 35 pengurus yang rutin mengurus konten jualan harian.
          </p>

          {/* 35-dot wave stagger: dot 0 blooms bronze while 34 ripple in softly */}
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 pt-1 sm:gap-2"
            aria-label="1 dari 35 pengurus aktif digital"
          >
            {dots.map((d) =>
              d === 0 ? (
                <span key={d} className="relative flex h-3.5 w-3.5 items-center justify-center">
                  {!reduced && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-[#8B5A2B]/40"
                      initial={{ scale: 1, opacity: 0 }}
                      animate={{ scale: [1, 2.1, 1], opacity: [0.55, 0, 0.55] }}
                      transition={{ duration: 2.2, delay: 0.55, repeat: Infinity, ease: "easeInOut" }}
                    />
                  )}
                  <motion.span
                    initial={reduced ? { scale: 1 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.26, ease: EXPO_OUT }}
                    className="relative h-3.5 w-3.5 rounded-full bg-[#8B5A2B] ring-4 ring-[#8B5A2B]/25"
                  />
                </span>
              ) : (
                <motion.span
                  key={d}
                  initial={reduced ? { opacity: 1 } : { scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.28,
                    delay: reduced ? 0 : 0.16 + d * 0.013,
                    ease: EXPO_OUT,
                  }}
                  className="h-2.5 w-2.5 rounded-full bg-[#E5DDD0]"
                />
              )
            )}
          </div>

          <p className="font-mono text-xs font-semibold text-[#525D6B]">
            Mayoritas pembatik ibu-ibu · 315 UMKM batik Wukirsari · butuh cara promosi cepat
          </p>
        </GlassPanel>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 04: SOLUSI SANGGIT (BENANG CANTING SVG FLOW LINE + 3 PILLARS)
   ========================================================================== */
export function Slide4SanggitSolution() {
  const reduced = useReducedMotion();
  const pillars = [
    {
      num: "01",
      role: "PENJUAL",
      title: "Bot: 5 Gambar & Promo",
      desc: "Kirim 1 foto kain lalu tekan tombol. Keluar 1 kain asli, 4 model baju, promo, dan caption IG, TikTok, WA, Shopee.",
      icon: MessageSquareText,
      tone: "elevated" as const,
      color: "text-[#13294B]",
      bg: "bg-[#13294B]/8",
    },
    {
      num: "02",
      role: "PEMBELI",
      title: "Link / QR ke 3D & Try-On",
      desc: "Pembeli online klik link, tamu galeri scan QR. Putar baju 3D 4 model (motif 100% asli) dan coba Try-On di HP.",
      icon: QrCode,
      tone: "azure" as const,
      color: "text-[#8B5A2B]",
      bg: "bg-[#8B5A2B]/12",
    },
    {
      num: "03",
      role: "PENJAHIT DESA",
      title: "Cek XXL ke WA Penjahit",
      desc: "Rumus potong 0% AI cek kain 2,5 m cukup sampai XXL, lalu kirim detail order ke WA penjahit desa.",
      icon: Scissors,
      tone: "emerald" as const,
      color: "text-[#0F766E]",
      bg: "bg-[#0F766E]/12",
    },
  ];

  return (
    <div className="space-y-6">
      <AppleHeading
        eyebrow="04 · Solusi SANGGIT"
        title="Dari 1 foto kain, materi promosi dan ruang coba 3D langsung jadi."
      />

      {/* Benang Canting animated SVG flow thread connecting the 3 pillars */}
      <div className="relative">
        <svg
          viewBox="0 0 1000 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none mb-2 hidden h-6 w-full lg:block"
        >
          <motion.path
            d="M 160 16 C 300 4, 380 28, 500 16 C 620 4, 700 28, 840 16"
            stroke="#8B5A2B"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 6"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 0.16, ease: EXPO_OUT }}
          />
          {[160, 500, 840].map((cx, i) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy={16}
              r={5}
              fill={i === 0 ? "#13294B" : i === 1 ? "#8B5A2B" : "#0F766E"}
              initial={{ scale: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.14 + i * 0.16, ease: EXPO_OUT }}
            />
          ))}
        </svg>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.num}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + idx * 0.12, ease: EXPO_OUT }}
              >
                <GlassPanel
                  tone={p.tone}
                  rounded="3xl"
                  className="flex h-full flex-col justify-between gap-6 p-6 sm:p-7"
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
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 05: DEMO LIVE (AUTO PEEK-SWEEP INTERACTIVE TRY-ON SLIDER)
   ========================================================================== */
export function Slide5DemoTryOn() {
  const reduced = useReducedMotion();
  const [pos, setPos] = useState(reduced ? 50 : 38);
  const userTouchedRef = useRef(false);
  const sweepRef = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => {
      if (userTouchedRef.current) return;
      sweepRef.current = animate(38, [38, 66, 50], {
        duration: 1.15,
        ease: EXPO_OUT,
        onUpdate: (latest) => {
          if (!userTouchedRef.current) setPos(Math.round(latest));
        },
      });
    }, 320);

    return () => {
      window.clearTimeout(timer);
      sweepRef.current?.stop();
    };
  }, [reduced]);

  const handleManualMove = (nextVal: number) => {
    userTouchedRef.current = true;
    sweepRef.current?.stop();
    setPos(nextVal);
  };

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EXPO_OUT }}
          className="flex items-center gap-2.5"
        >
          <span className="h-[2px] w-6 rounded-full bg-[#8B5A2B]" aria-hidden="true" />
          <p className="glacial-eyebrow">05 · Demo Live</p>
        </motion.div>

        <div className="space-y-1">
          <MaskedReveal delay={0.07}>
            <h2 className="glacial-h1">Lihat di badan</h2>
          </MaskedReveal>
          <MaskedReveal delay={0.16}>
            <p className="glacial-h1" style={{ color: "#8B5A2B" }}>
              sebelum kain dipotong.
            </p>
          </MaskedReveal>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.24, ease: EXPO_OUT }}
          className="text-base font-medium leading-relaxed text-[#525D6B]"
        >
          Geser foto di kanan untuk lihat hasilnya, atau buka langsung aplikasinya sekarang.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.32, ease: EXPO_OUT }}
          className="flex flex-wrap gap-3 pt-1"
        >
          <Link
            href="/reka/kain_wkr_001?mode=mobile"
            target="_blank"
            className="glass-interactive inline-flex items-center gap-2 rounded-full bg-[#13294B] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(19,41,75,0.45)] hover:bg-[#1E3B68]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Buka Studio 3D (Mode HP)</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/jahit/kain_wkr_001?mode=mobile"
            target="_blank"
            className="glacial-pill glass-interactive inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-[#142235]"
          >
            <span>Cek Jahit XXL</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#8B5A2B]" />
          </Link>
        </motion.div>
      </div>

      <motion.div
        className="lg:col-span-7"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.56, delay: 0.14, ease: EXPO_OUT }}
      >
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
              onPointerDown={() => {
                userTouchedRef.current = true;
                sweepRef.current?.stop();
              }}
              onChange={(e) => handleManualMove(Number(e.target.value))}
              onPointerUp={(e) => e.currentTarget.blur()}
              onMouseUp={(e) => e.currentTarget.blur()}
              onTouchEnd={(e) => e.currentTarget.blur()}
              aria-label="Geser perbandingan sebelum dan sesudah Try-On"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 06: PROSES 0% KE 100%, 6 FASE SDLC & ORKESTRASI MULTI-MODEL AI
   ========================================================================== */
const SDLC_PHASES = [
  { num: "01", label: "Plan", sub: "Giriloyo" },
  { num: "02", label: "Design", sub: "4x UI" },
  { num: "03", label: "Implement", sub: "3D & Bot" },
  { num: "04", label: "Test", sub: "20/20 & 93" },
  { num: "05", label: "Deploy", sub: "Vercel" },
  { num: "06", label: "Maintain", sub: "Traces" },
] as const;

const AI_WORKFLOW_ROLES = [
  {
    phase: "Plan",
    model: "GPT 6.2 Sol",
    note: "Riset primer & pangkas fitur rumit jadi bot tombol",
    tone: "bg-[#FBF3E8] text-[#8B5A2B]",
  },
  {
    phase: "Build",
    model: "DeepSeek v4.1 Flash",
    note: "Eksekusi kode 3D Three.js, Try-On & Bot 5 Kartu",
    tone: "bg-[#EEF3F9] text-[#13294B]",
  },
  {
    phase: "QA",
    model: "Gemini Neon xHigh",
    note: "Audit lintas-model, keamanan, E2E & fix bug",
    tone: "bg-[#E6F6F4] text-[#0F766E]",
  },
] as const;

const AI_FIX_PROOFS = [
  {
    label: "1. Klaim pewarna sintetis (G8)",
    fix: "Dikunci deterministik + unit test",
  },
  {
    label: "2. Outer AI kepanjangan",
    fix: "Perbaikan prompt & cache v3",
  },
  {
    label: "3. Overflow 113px & dock 720p",
    fix: "Audit Playwright jadi 0px",
  },
] as const;

export function Slide6ProofAndAiRigor() {
  const reduced = useReducedMotion();

  return (
    <div className="space-y-4">
      <AppleHeading
        eyebrow="06 · Proses 0% ke 100% & AI Tepat Guna"
        title="Dibangun 0% ke 100% dengan 6 fase SDLC. 3D tetap 0% AI."
        centered
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Why 3D & 0% AI */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.08, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="azure"
            rounded="3xl"
            className="flex h-full flex-col justify-between gap-2.5 px-5 py-5 text-center"
          >
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8B5A2B]">
              WHY 3D · 0% AI (SHOPIFY)
            </span>
            <p className="font-mono text-[clamp(2.6rem,4.6vw,3.8rem)] font-black leading-none tracking-tight tabular-nums text-[#8B5A2B]">
              +94%
            </p>
            <p className="text-xs font-semibold leading-snug text-[#142235] sm:text-[13px]">
              Konversi rata-rata produk 3D/AR (<strong>+44% add-to-cart</strong>). 3D pakai 100%
              piksel kain asli, <strong>Rp 0 / scan</strong>.
            </p>
          </GlassPanel>
        </motion.div>

        {/* Card 2: Multi-Model AI Orchestration */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.16, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="elevated"
            rounded="3xl"
            className="flex h-full flex-col justify-between gap-2 px-5 py-4"
          >
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#13294B]">
              ORKESTRASI 3 MODEL AI
            </span>
            <div className="space-y-1.5">
              {AI_WORKFLOW_ROLES.map((item) => (
                <div
                  key={item.phase}
                  className="rounded-xl border border-[#EFE7DB] bg-[#FCF9F4] px-2.5 py-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-extrabold uppercase ${item.tone}`}
                    >
                      {item.phase}
                    </span>
                    <span className="font-mono text-[11px] font-extrabold text-[#142235]">
                      {item.model}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#525D6B]">{item.note}</p>
                </div>
              ))}
            </div>
          </GlassPanel>
        </motion.div>

        {/* Card 3: Real Iterations & Quality Proof */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.24, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="emerald"
            rounded="3xl"
            className="flex h-full flex-col justify-between gap-2.5 px-5 py-5 text-center"
          >
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              ITERASI &amp; BUKTI MUTU
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-white/85 px-2 py-2">
                <p className="font-mono text-2xl font-black tabular-nums text-[#0F766E]">20/20</p>
                <p className="text-[10.5px] font-bold text-[#525D6B]">Eval (0% halu)</p>
              </div>
              <div className="rounded-2xl bg-white/85 px-2 py-2">
                <p className="font-mono text-2xl font-black tabular-nums text-[#13294B]">93/93</p>
                <p className="text-[10.5px] font-bold text-[#525D6B]">Unit Test CI</p>
              </div>
            </div>
            <p className="text-xs font-semibold leading-snug text-[#142235] sm:text-[13px]">
              <strong>62 commit · 16 PR</strong> · <strong>4x iterasi UI</strong> (desktop ke HP)
              &amp; <strong>4x iterasi deck</strong>.
            </p>
          </GlassPanel>
        </motion.div>
      </div>

      {/* Strip 1: Full 6-Phase SDLC (matching Day 2 Workshop) + /api/traces */}
      <GlassPanel
        tone="subtle"
        rounded="2xl"
        className="flex flex-col items-center justify-between gap-2.5 px-4 py-2.5 sm:flex-row"
      >
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
          <span className="mr-1 font-mono text-[10px] font-extrabold uppercase text-[#8B5A2B]">
            SDLC 6 FASE
          </span>
          {SDLC_PHASES.map((phase, i) => (
            <React.Fragment key={phase.num}>
              <motion.span
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.28 + i * 0.05, ease: EXPO_OUT }}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                  i >= 3 ? "bg-[#E6F6F4] text-[#0F766E]" : "bg-[#F5EBDC] text-[#142235]"
                }`}
              >
                <span>{phase.label}</span>
                <span className="font-normal opacity-75">({phase.sub})</span>
              </motion.span>
              {i < SDLC_PHASES.length - 1 && (
                <span className="font-mono text-[10px] text-[#94A3B8]" aria-hidden="true">
                  &gt;
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        <Link
          href="/api/traces"
          target="_blank"
          className="glacial-pill glass-interactive inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold text-[#8B5A2B]"
        >
          <span>/api/traces</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </GlassPanel>

      {/* Strip 2: 3 Concrete AI Failures Caught & Fixed (K2 25% Rubric) */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {AI_FIX_PROOFS.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-2 rounded-2xl border border-[#E6DAC8] bg-white/88 px-3.5 py-2 text-[11px]"
          >
            <span className="font-bold text-[#142235]">{item.label}</span>
            <span className="shrink-0 font-mono text-[10px] font-bold text-[#0F766E]">
              {item.fix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 07: DAMPAK DESA, BIAYA PRODUKSI BISNIS & IZIN PILOT
   ========================================================================== */
const BUSINESS_COST_MODES = {
  pilot: {
    label: "Pilot 1 Galeri",
    total: "Rp 325 rb",
    badge: "0,27% omzet · ≈ 27% harga 1 kain",
    rows: [
      { item: "3D 360°, Cek Jahit & Try-On HF publik", cost: "Rp 0" },
      { item: "4 Kartu Baju AI Telegram (100 x Rp 2.604)", cost: "Rp 260.400" },
      { item: "Worker Bot 24 Jam (VPS 1 GB)", cost: "Rp 65.000" },
      { item: "Web Vercel Hobby + Blob + Gemini Vision Free", cost: "Rp 0" },
    ],
  },
  production: {
    label: "Bisnis Penuh (WA + GPU)",
    total: "~Rp 1,19 jt",
    badge: "< 1% omzet · ≈ 1 lembar kain",
    rows: [
      { item: "4 Kartu AI + Vision Paid (100 kain baru)", cost: "Rp 262.400" },
      { item: "Try-On GPU Cepat fal.ai (~300 try-on/bln)", cost: "Rp 360.000" },
      { item: "WhatsApp Business Cloud API (chat masuk Rp 0)", cost: "Rp 120.000" },
      { item: "Vercel Pro + VPS + Domain .id (turun 45 rb di 10 sentra)", cost: "Rp 450.000" },
    ],
  },
} as const;

export function Slide7ImpactAndPilot() {
  const [costMode, setCostMode] = useState<"pilot" | "production">("pilot");
  const activeCost = BUSINESS_COST_MODES[costMode];

  return (
    <div className="space-y-4">
      <AppleHeading
        eyebrow="07 · Dampak Desa, Biaya Bisnis & Pilot"
        title="Jahit hemat di desa, biaya bisnisnya terukur."
        centered
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Left: Village Impact + Giriloyo Pilot Permission & Real Photos */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="emerald"
            rounded="3xl"
            className="flex h-full flex-col justify-between gap-2.5 p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
                  JAHIT MITRA DESA WUKIRSARI
                </span>
                <p className="mt-1 font-mono text-[clamp(2.2rem,4vw,3.1rem)] font-black leading-none tracking-tight text-[#0F766E]">
                  Rp 250 rb
                </p>
                <p className="mt-1 text-xs font-bold text-[#142235] sm:text-sm">
                  Separuh tarif luar desa (Rp 500-700 rb) · 25 penjahit lokal lewat WA.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] font-extrabold text-[#0F766E]">
                Izin Pilot 10 Des
              </span>
            </div>

            <div className="rounded-2xl border border-[#BFE5DF] bg-white/85 px-3.5 py-2">
              <p className="text-xs font-extrabold text-[#142235]">
                Langkah terdekat: uji pajang 1-2 kain ber-QR di Galeri Giriloyo, lalu migrasi bot
                ke WhatsApp API.
              </p>
            </div>

            {/* Real Field Documentation Strip (10 Des 2026) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative h-[86px] overflow-hidden rounded-2xl border border-[#D4E9E5] bg-[#FAF7F2]">
                <img
                  src="/dokumentasi/plang-giriloyo.jpg"
                  alt="Gerbang Kampung Batik Giriloyo Wukirsari"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-black/65 to-transparent"
                />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-bold text-white">
                  Kampung Batik Giriloyo
                </span>
              </div>
              <div className="relative h-[86px] overflow-hidden rounded-2xl border border-[#D4E9E5] bg-[#FAF7F2]">
                <img
                  src="/dokumentasi/galeri-rak-giriloyo.jpg"
                  alt="Rak pajangan kain tulis di Galeri Paguyuban Giriloyo"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-black/65 to-transparent"
                />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-bold text-white">
                  Rak Galeri · Uji 1-2 Kain QR
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/"
                target="_blank"
                className="glass-interactive inline-flex items-center gap-1.5 rounded-full bg-[#13294B] px-3.5 py-1.5 font-mono text-[11px] font-bold text-white"
              >
                <span>sanggit-wukirsari.vercel.app</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
              <span className="font-mono text-[11px] font-bold text-[#525D6B]">
                Tim: Faiz &amp; M. Faris
              </span>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Right: Transparent Production & Business Cost Breakdown (Pilot vs Full Business) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: EXPO_OUT }}
        >
          <GlassPanel
            tone="elevated"
            rounded="3xl"
            className="flex h-full flex-col justify-between gap-2.5 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8B5A2B]">
                BIAYA BISNIS (100 KAIN / BLN)
              </span>
              <div className="inline-flex rounded-full border border-[#E6D7C3] bg-[#FAF6F0] p-0.5">
                <button
                  type="button"
                  onClick={() => setCostMode("pilot")}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                    costMode === "pilot"
                      ? "bg-[#13294B] text-white"
                      : "text-[#525D6B] hover:text-[#142235]"
                  }`}
                >
                  Pilot Galeri
                </button>
                <button
                  type="button"
                  onClick={() => setCostMode("production")}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                    costMode === "production"
                      ? "bg-[#8B5A2B] text-white"
                      : "text-[#525D6B] hover:text-[#142235]"
                  }`}
                >
                  Bisnis Penuh (WA+GPU)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[clamp(2.1rem,3.8vw,2.9rem)] font-black leading-none tracking-tight tabular-nums text-[#142235]">
                {activeCost.total}
                <span className="text-xs font-bold text-[#525D6B]"> / bln</span>
              </p>
              <span className="rounded-full bg-[#E6F6F4] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#0F766E]">
                {activeCost.badge}
              </span>
            </div>

            <div className="divide-y divide-[#EFE7DB] overflow-hidden rounded-2xl border border-[#EADBC8] bg-white">
              {activeCost.rows.map((row) => (
                <div
                  key={row.item}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-[11.5px]"
                >
                  <span className="font-semibold text-[#142235]">{row.item}</span>
                  <span
                    className={`shrink-0 font-mono font-extrabold ${
                      row.cost === "Rp 0" ? "text-[#0F766E]" : "text-[#8B5A2B]"
                    }`}
                  >
                    {row.cost}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#EADBC8] bg-[#FCF9F4] px-3.5 py-2 text-[11px] leading-snug text-[#475569]">
              <strong className="text-[#142235]">Skema balik modal:</strong> iuran ringan BUMDes
              Rp 200-350 rb/bln, atau fee Rp 15 rb x 22 order jahit desa/bln. Siap replikasi ke
              Tenun Lurik Klaten &amp; Batik Kulon Progo.
            </div>
          </GlassPanel>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.28, ease: EXPO_OUT }}
      >
        <GlassPanel
          tone="subtle"
          rounded="2xl"
          className="flex flex-col items-center justify-between gap-2 px-5 py-2 text-[11px] sm:flex-row"
        >
          <div className="flex items-center gap-2 text-[#142235]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
            <span>
              <strong className="text-[#0F766E]">Live hari ini:</strong> Bot 5 Kartu + Promo, 3D,
              Try-On, Jahit WA, Kit /pasar, /api/traces.{" "}
              <strong className="text-[#8B5A2B]">Tahap lanjut:</strong> migrasi WA API &amp;
              billing Foto Clean.
            </span>
          </div>
          <span className="font-mono text-[10.5px] font-bold text-[#8B5A2B]">
            Sumber data: tekan 0
          </span>
        </GlassPanel>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
   SLIDE 08 (LAMPIRAN Q&A): SUMBER DATA & TAUTAN LANGSUNG TERVERIFIKASI
   ========================================================================== */
const PRIMARY_CITATIONS = [
  {
    metric: "Rp 800 rb - 2,5 jt",
    detail: "Harga batik tulis manual (2-3 bln; 2x batik & 2x warna)",
    source: "W2 · 10 Des",
  },
  {
    metric: "2,5 m x 1,05-1,10 m",
    detail: "Ukuran standar kain lembaran (cukup sampai XXL)",
    source: "W2 · 10 Des",
  },
  {
    metric: "~100-125 ptg / bln",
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
    detail: "Jasa jahit mitra desa (vs Rp 500-700 rb di luar desa)",
    source: "W2 · 10 Des",
  },
  {
    metric: "1 dari 35 pengurus",
    detail: "Penggerak digital harian; pola kaca fisik; izin uji 1-2 kain",
    source: "W1 & W2",
  },
] as const;

const EXTERNAL_CITATIONS: {
  tag: string;
  metric: string;
  links: { label: string; href: string }[];
}[] = [
  {
    tag: "BPS PODES 2024 / GSDI",
    metric: "315 UMKM batik · 25 penjahit · 18.563 jiwa · 16 dusun · Skor 95/100",
    links: [
      {
        label: "solidaritasdigital.id/#desa=3402090008",
        href: "https://solidaritasdigital.id/#desa=3402090008",
      },
    ],
  },
  {
    tag: "UN TOURISM 2024",
    metric: "Desa Wukirsari terpilih Best Tourism Villages 2024 (Kolombia) & Juara 1 ADWI 2023",
    links: [
      {
        label: "tourism-villages.unwto.org/wukirsari",
        href: "https://tourism-villages.unwto.org/en/villages/wukirsari-indonesia/",
      },
    ],
  },
  {
    tag: "GOOGLE OFFICIAL (14 JUN 2023)",
    metric: '59% ("fifty-nine percent") kecewa beda ekspektasi; 42% kurang terwakili model',
    links: [
      {
        label: "blog.google/ai-virtual-try-on",
        href: "https://blog.google/products-and-platforms/products/shopping/ai-virtual-try-on-google-shopping/",
      },
    ],
  },
  {
    tag: "SHOPIFY OFFICIAL (3D & AR)",
    metric: "+44% add-to-cart, +27% order (Rebecca Minkoff); rata-rata konversi 3D +94%",
    links: [
      {
        label: "shopify.com/ar (+44%)",
        href: "https://www.shopify.com/blog/ar-shopping",
      },
      {
        label: "changelog.shopify.com (+94%)",
        href: "https://changelog.shopify.com/posts/shop-adds-3d-and-augmented-reality-ar-previews",
      },
    ],
  },
];

export function Slide8DataSourcesAppendix() {
  return (
    <div className="space-y-4">
      <div className="max-w-4xl space-y-1.5">
        <p className="glacial-eyebrow">08 · Lampiran Q&amp;A (Sumber Data &amp; Tautan Langsung)</p>
        <h2 className="glacial-h2">
          Semua angka berasal dari lapangan, data resmi, dan log sistem.
        </h2>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left: Primary Field Data */}
        <GlassPanel tone="elevated" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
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

        {/* Right: Clickable External Sources & System Evidence */}
        <GlassPanel tone="azure" className="flex flex-col justify-between gap-2.5 p-4 lg:col-span-6">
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
              <div
                key={item.tag}
                className="rounded-xl border border-[#EFE7DB] bg-white/95 px-3 py-2 transition-all hover:border-[#8B5A2B]/55 hover:bg-white hover:shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-extrabold tracking-[0.06em] text-[#8B5A2B]">
                    {item.tag}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {item.links.map((lnk) => (
                      <a
                        key={lnk.href}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1 font-mono text-[9.5px] font-semibold text-[#13294B] underline-offset-2 hover:text-[#8B5A2B] hover:underline"
                      >
                        <span className="truncate">{lnk.label}</span>
                        <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-[#142235]">
                  {item.metric}
                </p>
              </div>
            ))}

            {/* System Evidence Card with direct links to both Eval Report JSON & live /api/traces */}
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
                20/20 Eval (0% salah motif) · 93/93 Vitest CI · 62 commit · 16 PR · Rp 2.604/kain AI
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
            <strong className="text-[#8B5A2B]">Rule 04:</strong> Narasumber lapangan dianonimkan (W1 = Sekretaris Paguyuban, W2 = Pengurus Senior). Rekaman asli tersedia saat Q&amp;A.
          </span>
        </div>
        <span className="font-mono text-[10px] font-bold text-[#525D6B]">
          Pintasan Q&amp;A: tekan 0 / End
        </span>
      </GlassPanel>
    </div>
  );
}
