"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
  Ruler,
  Scissors,
  Send,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { JellyButton, LiquidTabBar } from "@/components/ui/LiquidPrimitives";
import { SystemAlertCard } from "@/components/ui/SystemAlertCard";
import { calculateFabricCutting, FIT_LABELS, MODEL_LABELS } from "@/core/cutting-engine";
import { formatTailorWaMessage } from "@/core/wa-formatter";
import type {
  FabricItem,
  FitStyle,
  GarmentModelType,
  GarmentSizeCode,
  RekaConfig,
  SizeMode,
  WaLanguage,
} from "@/core/types";
import { SAMPLE_TAILORS } from "@/data/sample-partners";
import { classifyClientError, type SystemErrorCode } from "@/lib/error-guide";
import { JELLY_SPRING, jellyPillProps } from "@/lib/jelly";
import { COMBO_SOLID_SWATCHES, GARMENT_MODELS } from "@/three/model-registry";
import type { GarmentCanvasHandle } from "@/three/GarmentCanvas";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((m) => m.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-[20px] bg-[#EEE5D8] text-xs text-[#5A4A3F]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1E3A5F]" />
        Memuat pratinjau 3D...
      </div>
    ),
  }
);

const SIZES: GarmentSizeCode[] = ["S", "M", "L", "XL", "XXL"];

function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function JahitClient({ fabric }: { fabric: FabricItem }) {
  const searchParams = useSearchParams();
  const canvasRef = useRef<GarmentCanvasHandle | null>(null);

  const initialModel =
    (searchParams.get("model") as GarmentModelType) ||
    fabric.recommended_models[0] ||
    "kemeja_panjang";
  const rawFit = searchParams.get("fit");
  const initialFit: FitStyle =
    rawFit === "slim" || rawFit === "relaxed" || rawFit === "regular" ? rawFit : "regular";

  const [reka, setReka] = useState<RekaConfig>({
    model_type: GARMENT_MODELS.some((m) => m.type === initialModel)
      ? initialModel
      : "kemeja_panjang",
    fit_style: initialFit,
    uv_offset_x: Number(searchParams.get("ox") ?? 0),
    uv_offset_y: Number(searchParams.get("oy") ?? 0),
    uv_scale: Number(searchParams.get("sc") ?? 1.15),
    sanggit_enabled: searchParams.get("sg") !== "0",
    combo_solid_enabled: searchParams.get("cb") === "1",
    combo_color_hex: searchParams.get("cc") || COMBO_SOLID_SWATCHES[0].hex,
  });

  const [sizeMode, setSizeMode] = useState<SizeMode>("standard");
  const [sizeCode, setSizeCode] = useState<GarmentSizeCode>("XL");
  const [chestCm, setChestCm] = useState<number>(112);
  const [lengthCm, setLengthCm] = useState<number>(74);
  const [sleeveCm, setSleeveCm] = useState<number>(62);

  const [tailorId, setTailorId] = useState<string>(SAMPLE_TAILORS[0].id);
  const [waLang, setWaLang] = useState<WaLanguage>("id");
  const [orderSheets, setOrderSheets] = useState<1 | 2>(1);
  const [exportingPng, setExportingPng] = useState(false);
  const [tgSending, setTgSending] = useState(false);
  const [tgFeedback, setTgFeedback] = useState<{
    type: "sent" | "share" | "error";
    text: string;
    errorCode?: SystemErrorCode;
    shareUrl?: string;
  } | null>(null);

  // 100% DETERMINISTIC CALCULATION (0ms offline, 0% AI!)
  const cutting = useMemo(
    () =>
      calculateFabricCutting({
        model_type: reka.model_type,
        fit_style: reka.fit_style ?? "regular",
        fabric_length_cm: fabric.length_cm * orderSheets,
        fabric_width_cm: fabric.width_cm,
        size_mode: sizeMode,
        size_code: sizeCode,
        custom_measurements:
          sizeMode === "custom"
            ? { chest_cm: chestCm, length_cm: lengthCm, sleeve_cm: sleeveCm }
            : null,
        sanggit_enabled: reka.sanggit_enabled,
        combo_solid_enabled: reka.combo_solid_enabled,
      }),
    [
      reka.model_type,
      reka.fit_style,
      reka.sanggit_enabled,
      reka.combo_solid_enabled,
      fabric.length_cm,
      fabric.width_cm,
      orderSheets,
      sizeMode,
      sizeCode,
      chestCm,
      lengthCm,
      sleeveCm,
    ]
  );

  const selectedTailor =
    SAMPLE_TAILORS.find((t) => t.id === tailorId) ?? SAMPLE_TAILORS[0];

  const sizeLabel =
    sizeMode === "custom"
      ? `Meteran Kustom (LD ${chestCm}cm, PB ${lengthCm}cm, PL ${sleeveCm}cm → ${cutting.effective_size})`
      : `Standar ${sizeCode}`;

  const waPreview = useMemo(
    () =>
      formatTailorWaMessage({
        order_code: `ORD-${fabric.code.replace("WKR-", "")}`,
        fabric: {
          ...fabric,
          length_cm: fabric.length_cm * orderSheets,
        },
        tailor: selectedTailor,
        reka,
        cutting,
        size_label: `${sizeLabel}${orderSheets === 2 ? " (2 Lembar Kain)" : ""}`,
        language: waLang,
      }),
    [fabric, orderSheets, selectedTailor, reka, cutting, sizeLabel, waLang]
  );

  const applySuggestion = (
    id: "enable_combo" | "switch_short_sleeve" | "order_two_sheets" | "disable_sanggit"
  ) => {
    if (id === "enable_combo") {
      setReka((p) => ({ ...p, combo_solid_enabled: true }));
    } else if (id === "switch_short_sleeve") {
      setReka((p) => ({ ...p, model_type: "kemeja_pendek" }));
    } else if (id === "disable_sanggit") {
      setReka((p) => ({ ...p, sanggit_enabled: false }));
    } else if (id === "order_two_sheets") {
      setOrderSheets(2);
    }
  };

  /**
   * Generates a crisp downloadable Tech Pack Mini PNG combining Front + Back 3D snapshots
   * + deterministic yardage measurements + Sanggit tailor notes.
   */
  const handleDownloadTechPack = async () => {
    setExportingPng(true);
    try {
      const snaps = canvasRef.current
        ? await canvasRef.current.captureFrontBack()
        : { front: "", back: "" };

      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 820;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = "#FAF7F2";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header bar
      ctx.fillStyle = "#1E3A5F";
      ctx.fillRect(0, 0, canvas.width, 96);
      ctx.fillStyle = "#FAF7F2";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("SANGGIT — LEMBAR KERJA PENJAHIT (TECH PACK MINI)", 40, 50);
      ctx.font = "16px sans-serif";
      ctx.fillStyle = "#D6E2F0";
      ctx.fillText(
        `Kalurahan Wukirsari · ${fabric.group_name} (${fabric.code}) · Mitra: ${selectedTailor.display_name}`,
        40,
        78
      );

      // Draw Front & Back 3D Snapshots
      const loadImg = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          if (!src) return resolve(null);
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = src;
        });

      const [frontImg, backImg] = await Promise.all([
        loadImg(snaps.front),
        loadImg(snaps.back),
      ]);

      // Cards for front/back
      const drawSnapBox = (x: number, title: string, img: HTMLImageElement | null) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E3D8CA";
        ctx.lineWidth = 2;
        ctx.fillRect(x, 126, 340, 410);
        ctx.strokeRect(x, 126, 340, 410);
        if (img) {
          ctx.drawImage(img, x + 10, 140, 320, 345);
        }
        ctx.fillStyle = "#241912";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText(title, x + 20, 518);
      };

      drawSnapBox(40, "Tampak Depan (3D Motif Asli)", frontImg);
      drawSnapBox(405, "Tampak Belakang (3D)", backImg);

      // Spec Panel Right
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#E3D8CA";
      ctx.fillRect(775, 126, 385, 410);
      ctx.strokeRect(775, 126, 385, 410);

      ctx.fillStyle = "#9C5525";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("SPESIFIKASI POTONG DETERMINISTIK", 798, 162);

      const lines = [
        `Motif: ${fabric.motif_name}`,
        `Kain: ${fabric.length_cm * orderSheets} × ${fabric.width_cm} cm (${orderSheets} lbr)`,
        `Model: ${MODEL_LABELS[reka.model_type].id} (${FIT_LABELS[reka.fit_style ?? "regular"].id})`,
        `Ukuran: ${sizeMode === "custom" ? `Kustom (${cutting.effective_size})` : sizeCode}`,
        `Pola Sanggit: ${reka.sanggit_enabled ? "YA (+ekstra simetri)" : "Tidak"}`,
        `Kombinasi Polos: ${reka.combo_solid_enabled ? `YA (${reka.combo_color_hex})` : "Full Batik"}`,
        `Geser Motif: X ${Math.round(reka.uv_offset_x * 100)}%, Y ${Math.round(reka.uv_offset_y * 100)}%`,
        `Skala Motif: ${Math.round(reka.uv_scale * 100)}%`,
        `Kebutuhan Kain: ${cutting.required_cm} cm`,
        `Kain Tersedia: ${cutting.available_cm} cm`,
      ];

      ctx.fillStyle = "#241912";
      ctx.font = "16px sans-serif";
      lines.forEach((line, idx) => {
        ctx.fillText(line, 798, 202 + idx * 30);
      });

      // Bottom Status Banner
      const bannerColor =
        cutting.status === "cukup"
          ? "#1F7A4C"
          : cutting.status === "pas"
            ? "#B4690E"
            : "#B42318";
      ctx.fillStyle = bannerColor;
      ctx.fillRect(40, 566, 1120, 88);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(`STATUS POTONG: ${cutting.headline_id}`, 68, 606);
      ctx.font = "16px sans-serif";
      ctx.fillText(cutting.summary_id.slice(0, 118), 68, 636);

      // Footer note
      ctx.fillStyle = "#635449";
      ctx.font = "14px sans-serif";
      ctx.fillText(
        "Catatan: Periksa ulang kondisi kain fisik bersama penjahit sebelum menggunting. Dihasilkan oleh SANGGIT (0% LLM Math).",
        40,
        706
      );

      const link = document.createElement("a");
      link.download = `TechPack-${fabric.code}-${reka.model_type}-${cutting.effective_size}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExportingPng(false);
    }
  };

  const statusStyles =
    cutting.status === "cukup"
      ? {
          wrap: "border-[#1F7A4C]/35 bg-[#ECFDF3]/85",
          badge: "bg-[#1F7A4C] text-white",
          title: "text-[#14532D]",
          Icon: CheckCircle2,
        }
      : cutting.status === "pas"
        ? {
            wrap: "border-[#B4690E]/40 bg-[#FEF9EC]/88",
            badge: "bg-[#B4690E] text-white",
            title: "text-[#713F12]",
            Icon: AlertTriangle,
          }
        : {
            wrap: "border-[#B42318]/40 bg-[#FEF3F2]/88",
            badge: "bg-[#B42318] text-white",
            title: "text-[#7A271A]",
            Icon: AlertCircle,
          };

  const handleSendTelegram = async () => {
    setTgSending(true);
    setTgFeedback(null);
    try {
      const frontSnap = canvasRef.current?.captureCurrent() || undefined;
      const resp = await fetch("/api/telegram/send-tech-pack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fabric_id: fabric.id,
          fabric_meta: {
            code: fabric.code,
            motif_name: fabric.motif_name,
            length_cm: fabric.length_cm,
            width_cm: fabric.width_cm,
            price_idr: fabric.price_idr,
            group_name: fabric.group_name,
            dusun: fabric.dusun,
            dye_type: fabric.dye_type,
            process_label: fabric.process_label,
          },
          tailor_id: tailorId,
          model_type: reka.model_type,
          fit_style: reka.fit_style ?? "regular",
          order_sheets: orderSheets,
          size_mode: sizeMode,
          size_code: sizeCode,
          measurements_cm:
            sizeMode === "custom"
              ? { chest_cm: chestCm, length_cm: lengthCm, sleeve_cm: sleeveCm }
              : null,
          uv_offset_x: reka.uv_offset_x,
          uv_offset_y: reka.uv_offset_y,
          uv_scale: reka.uv_scale,
          sanggit_enabled: reka.sanggit_enabled,
          combo_solid_enabled: reka.combo_solid_enabled,
          combo_color_hex: reka.combo_color_hex,
          wa_language: waLang,
          garment_front_snapshot_base64: frontSnap,
        }),
      });
      const data = await resp.json();
      if (!data.ok) {
        setTgFeedback({
          type: "error",
          errorCode: "TELEGRAM_UNAVAILABLE",
          text: data.message_id || "Gagal mengirim Tech Pack ke Telegram.",
        });
        return;
      }
      if (data.mode === "bot_sent") {
        setTgFeedback({ type: "sent", text: data.message_id });
      } else if (data.telegram_share_url) {
        setTgFeedback({
          type: "share",
          errorCode: "TELEGRAM_UNAVAILABLE",
          shareUrl: data.telegram_share_url,
          text: "Bot Telegram belum aktif penuh — pesanan siap dibuka langsung lewat Telegram Share Link atau WhatsApp.",
        });
        window.open(data.telegram_share_url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setTgFeedback({
        type: "error",
        errorCode: classifyClientError(err),
        text: "Koneksi gagal saat menghubungi layanan Telegram.",
      });
    } finally {
      setTgSending(false);
    }
  };

  const StatusIcon = statusStyles.Icon;

  return (
    <div className="relative min-h-screen pb-16">
      <TopNav />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/reka/${fabric.id}`}
              className="jelly-btn-glass jelly-interactive inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1E1510]"
              aria-label="Kembali ke pratinjau 3D"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold tracking-wide text-[#9C5525]">
                Kalkulator Deterministik (0% AI) · Penjahit Lokal Wukirsari
              </p>
              <h1 className="font-editorial truncate text-xl font-semibold text-[#1E1510] sm:text-2xl">
                Cek Kecukupan Kain & Pesan Jahit
              </h1>
            </div>
          </div>
          <span className="jelly-btn-glass font-mono-num max-w-full truncate rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#1E1510]">
            {fabric.motif_name} · {fabric.length_cm * orderSheets}×{fabric.width_cm} cm
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: LIVE 3D MIRROR + TECH PACK EXPORT */}
          <div className="space-y-4 lg:col-span-5">
            <div className="liquid-glass p-2">
              <div className="relative z-10 h-[340px] w-full overflow-hidden rounded-[20px] border border-white/80 bg-[#EEE5D8] sm:h-[400px]">
                <GarmentCanvas
                  ref={canvasRef}
                  textureUrl={fabric.texture_image_url}
                  config={reka}
                  className="rounded-[20px]"
                />
              </div>
            </div>

            <div className="liquid-glass p-5">
              <div className="relative z-10">
                <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                  Ringkasan Visual untuk Penjahit
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="liquid-subcard p-3">
                    <dt className="text-[#5A4A3F]">Model</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1510]">
                      {MODEL_LABELS[reka.model_type].short}
                    </dd>
                  </div>
                  <div className="liquid-subcard p-3">
                    <dt className="text-[#5A4A3F]">Pola Sanggit</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1510]">
                      {reka.sanggit_enabled ? "Ya (Simetris)" : "Standar"}
                    </dd>
                  </div>
                  <div className="liquid-subcard p-3">
                    <dt className="text-[#5A4A3F]">Kombinasi Polos</dt>
                    <dd className="mt-0.5 font-semibold text-[#1E1510]">
                      {reka.combo_solid_enabled ? "Aktif" : "Full Batik"}
                    </dd>
                  </div>
                  <div className="liquid-subcard p-3">
                    <dt className="text-[#5A4A3F]">Jumlah Kain</dt>
                    <dd className="font-mono-num mt-0.5 font-semibold text-[#1E1510]">
                      {orderSheets} Lbr ({fabric.length_cm * orderSheets} cm)
                    </dd>
                  </div>
                </dl>

                <JellyButton
                  variant="glass"
                  disabled={exportingPng}
                  onClick={handleDownloadTechPack}
                  className="mt-4 min-h-[44px] w-full py-2.5 text-xs text-[#1E3A5F]"
                >
                  {exportingPng ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 shrink-0" />
                  )}
                  <span>Unduh Lembar Kerja Penjahit (Tech Pack PNG)</span>
                </JellyButton>
              </div>
            </div>
          </div>

          {/* RIGHT: DETERMINISTIC CALCULATOR + TAILOR HANDOFF */}
          <div className="space-y-5 lg:col-span-7">
            {/* Step 1: Model, Size & Cutting Options */}
            <div className="liquid-glass p-5">
              <div className="relative z-10 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Model Baju
                    </label>
                    <select
                      value={reka.model_type}
                      onChange={(e) =>
                        setReka((p) => ({
                          ...p,
                          model_type: e.target.value as GarmentModelType,
                        }))
                      }
                      className="mt-1.5 h-12 w-full rounded-2xl border border-white/90 bg-white/75 px-3.5 text-sm font-semibold text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                    >
                      {GARMENT_MODELS.map((m) => (
                        <option key={m.type} value={m.type}>
                          {m.labelId}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Jumlah Lembar Kain
                    </label>
                    <div className="mt-1.5">
                      <LiquidTabBar
                        layoutId="jahitSheetsBubble"
                        fullWidth
                        activeId={String(orderSheets) as "1" | "2"}
                        onChange={(v) => setOrderSheets(v === "2" ? 2 : 1)}
                        tabs={[
                          { id: "1", label: `1 Lbr (${fabric.length_cm} cm)` },
                          { id: "2", label: `2 Lbr (${fabric.length_cm * 2} cm)` },
                        ]}
                      />
                    </div>
                  </div>
                </div>

                {/* Standard vs Custom Measurement Toggle */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Ukuran Badan Pembeli
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSizeMode((m) => (m === "standard" ? "custom" : "standard"))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] hover:underline"
                    >
                      <Ruler className="h-3.5 w-3.5" />
                      {sizeMode === "standard"
                        ? "Pakai 3 Angka Meteran"
                        : "Kembali ke Ukuran S–XXL"}
                    </button>
                  </div>

                  {sizeMode === "standard" ? (
                    <div className="mt-2.5 grid grid-cols-5 gap-2">
                      {SIZES.map((sz) => (
                        <motion.button
                          key={sz}
                          type="button"
                          whileHover={jellyPillProps.whileHover}
                          whileTap={jellyPillProps.whileTap}
                          transition={JELLY_SPRING}
                          onClick={() => setSizeCode(sz)}
                          className={`h-11 rounded-full text-sm font-bold ${
                            sizeCode === sz ? "jelly-btn-sogan" : "jelly-btn-glass text-[#1E1510]"
                          }`}
                        >
                          <span className="relative z-10">{sz}</span>
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-2.5 grid grid-cols-3 gap-3">
                      <div>
                        <span className="text-[11px] text-[#5A4A3F]">Lingkar Dada (cm)</span>
                        <input
                          type="number"
                          value={chestCm}
                          onChange={(e) => setChestCm(Number(e.target.value) || 100)}
                          className="font-mono-num mt-1 h-11 w-full rounded-2xl border border-white/90 bg-white/75 px-3 text-sm font-semibold shadow-inner focus:border-[#1E3A5F] focus:outline-none"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] text-[#5A4A3F]">Panjang Baju (cm)</span>
                        <input
                          type="number"
                          value={lengthCm}
                          onChange={(e) => setLengthCm(Number(e.target.value) || 72)}
                          className="font-mono-num mt-1 h-11 w-full rounded-2xl border border-white/90 bg-white/75 px-3 text-sm font-semibold shadow-inner focus:border-[#1E3A5F] focus:outline-none"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] text-[#5A4A3F]">Panjang Lengan (cm)</span>
                        <input
                          type="number"
                          value={sleeveCm}
                          onChange={(e) => setSleeveCm(Number(e.target.value) || 60)}
                          className="font-mono-num mt-1 h-11 w-full rounded-2xl border border-white/90 bg-white/75 px-3 text-sm font-semibold shadow-inner focus:border-[#1E3A5F] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Gaya Jatuh Potongan (Fit) — synced with 3D & cutting math */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Gaya Jatuh Potongan (Fit)
                    </label>
                    <span className="font-mono-num text-[11px] font-semibold text-[#1E3A5F]">
                      {FIT_LABELS[reka.fit_style ?? "regular"].deltaLabel}
                    </span>
                  </div>
                  <div className="mt-2">
                    <LiquidTabBar
                      layoutId="jahitFitBubble"
                      fullWidth
                      activeId={reka.fit_style ?? "regular"}
                      onChange={(f) => setReka((p) => ({ ...p, fit_style: f as FitStyle }))}
                      tabs={[
                        { id: "slim", label: "Slim Fit (-5 cm)", mobileLabel: "Slim -5" },
                        { id: "regular", label: "Regular", mobileLabel: "Regular" },
                        { id: "relaxed", label: "Relaxed (+15 cm)", mobileLabel: "Relaxed +15" },
                      ]}
                    />
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#1E1510]">
                        Pola Sanggit (+{cutting.sanggit_extra_cm || 25} cm)
                      </span>
                      <span className="text-[11px] text-[#5A4A3F]">
                        Motif kiri-kanan kancing nyambung
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={reka.sanggit_enabled}
                      onChange={(e) =>
                        setReka((p) => ({ ...p, sanggit_enabled: e.target.checked }))
                      }
                      className="h-5 w-5 shrink-0 accent-[#1E3A5F]"
                    />
                  </label>

                  <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#1E1510]">
                        Kombinasi Polos (Hemat Kain)
                      </span>
                      <span className="text-[11px] text-[#5A4A3F]">
                        Lengan/kerah kain polos serasi
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={reka.combo_solid_enabled}
                      onChange={(e) =>
                        setReka((p) => ({ ...p, combo_solid_enabled: e.target.checked }))
                      }
                      className="h-5 w-5 shrink-0 accent-[#1E3A5F]"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* TRAFFIC LIGHT DETERMINISTIC CUTTING VERDICT */}
            <div
              className={`rounded-[26px] border-2 p-5 shadow-md backdrop-blur-xl transition-colors ${statusStyles.wrap}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm ${statusStyles.badge}`}
                >
                  <StatusIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`font-mono-num text-base font-bold ${statusStyles.title}`}>
                    {cutting.headline_id}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1E1510]/85">
                    {cutting.summary_id}
                  </p>

                  {/* Transparent Deterministic Breakdown */}
                  <div className="font-mono-num mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#1E1510]">
                    <span className="rounded-full border border-white/80 bg-white/85 px-3 py-1">
                      Dasar {cutting.effective_size}: {cutting.base_cm} cm
                    </span>
                    {cutting.fit_extra_cm !== 0 && (
                      <span
                        className={`rounded-full border border-white/80 bg-white/85 px-3 py-1 ${
                          cutting.fit_extra_cm < 0 ? "text-[#1F7A4C]" : "text-[#9C5525]"
                        }`}
                      >
                        Fit {FIT_LABELS[cutting.fit_style].id}:{" "}
                        {cutting.fit_extra_cm > 0
                          ? `+${cutting.fit_extra_cm}`
                          : cutting.fit_extra_cm}{" "}
                        cm
                      </span>
                    )}
                    {cutting.sanggit_extra_cm > 0 && (
                      <span className="rounded-full border border-white/80 bg-white/85 px-3 py-1">
                        Sanggit: +{cutting.sanggit_extra_cm} cm
                      </span>
                    )}
                    {cutting.width_correction_cm > 0 && (
                      <span className="rounded-full border border-white/80 bg-white/85 px-3 py-1">
                        Kain Sempit (&lt;110cm): +{cutting.width_correction_cm} cm
                      </span>
                    )}
                    {cutting.combo_saving_cm > 0 && (
                      <span className="rounded-full border border-white/80 bg-white/85 px-3 py-1 text-[#1F7A4C]">
                        Kombinasi Polos: -{cutting.combo_saving_cm} cm
                      </span>
                    )}
                    <span className="rounded-full bg-[#1E1510] px-3 py-1 text-white">
                      Butuh: {cutting.required_cm} cm / Kain {cutting.available_cm} cm
                    </span>
                  </div>
                </div>
              </div>

              {/* Instant 1-Click Safe Solutions if PAS or KURANG */}
              {cutting.suggestions.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-black/10 pt-3.5">
                  <p className="text-xs font-bold text-[#1E1510]">
                    Solusi Instan (1 Klik — Langsung Perbarui Baju 3D):
                  </p>
                  <div className="grid gap-2">
                    {cutting.suggestions.map((sug) => (
                      <motion.button
                        key={sug.id}
                        type="button"
                        whileHover={{ scale: 1.01, y: -1 }}
                        whileTap={{ scaleX: 1.02, scaleY: 0.97 }}
                        transition={JELLY_SPRING}
                        onClick={() => applySuggestion(sug.id)}
                        className="jelly-btn-glass flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left sm:px-4"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A5F]">
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#9C5525]" />
                            <span className="leading-snug">{sug.label_id}</span>
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-[#5A4A3F]">
                            {sug.detail_id}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            sug.resulting_status === "cukup"
                              ? "jelly-badge-mint"
                              : sug.resulting_status === "pas"
                                ? "jelly-badge-amber"
                                : "jelly-badge-danger"
                          }`}
                        >
                          {sug.resulting_status === "cukup"
                            ? "Jadi Cukup"
                            : sug.resulting_status === "pas"
                              ? "Jadi Pas"
                              : "Masih Kurang"}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Local Tailor Partner Selection & WhatsApp / Telegram Handoff */}
            <div className="liquid-glass p-5">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="jelly-badge-indigo flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-[#1E1510]">
                    Sambungkan ke Penjahit Lokal Wukirsari (25 Usaha Pakaian Jadi)
                  </h2>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Pilih Penjahit Mitra (Sampel Anonim)
                    </label>
                    <select
                      value={tailorId}
                      onChange={(e) => setTailorId(e.target.value)}
                      className="mt-1.5 h-12 w-full rounded-2xl border border-white/90 bg-white/75 px-3 text-xs font-semibold text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                    >
                      {SAMPLE_TAILORS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.display_name} — {t.specialty}
                        </option>
                      ))}
                    </select>
                    <p className="font-mono-num mt-1.5 text-[11px] text-[#5A4A3F]">
                      Estimasi jasa: {formatRupiah(selectedTailor.est_fee_min_idr)} –{" "}
                      {formatRupiah(selectedTailor.est_fee_max_idr)} ({selectedTailor.est_days})
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Bahasa Pesan WhatsApp (Sopan)
                    </label>
                    <div className="mt-1.5">
                      <LiquidTabBar
                        layoutId="jahitWaLangBubble"
                        fullWidth
                        activeId={waLang}
                        onChange={setWaLang}
                        tabs={[
                          { id: "id", label: "Indonesia" },
                          { id: "jv_krama", label: "Jawa Krama" },
                        ]}
                      />
                    </div>
                  </div>
                </div>

                {/* Preview WA Message */}
                <div className="liquid-subcard p-4">
                  <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#5A4A3F]">
                    Pratinjau Pesan WhatsApp Terstruktur
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#1E1510]">
                    {waPreview.message}
                  </pre>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={waPreview.deepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jelly-interactive relative inline-flex min-h-[48px] w-full items-center justify-center gap-2 overflow-hidden rounded-full border border-white/40 bg-gradient-to-br from-[#28965E] via-[#1F7A4C] to-[#155937] px-4 py-2.5 text-center text-xs font-semibold text-white shadow-[inset_0_2px_2px_rgba(255,255,255,0.45),0_10px_22px_-6px_rgba(31,122,76,0.46)] sm:text-sm"
                  >
                    <MessageCircle className="relative z-10 h-4 w-4 shrink-0" />
                    <span className="relative z-10">Kirim via WhatsApp</span>
                  </a>
                  <JellyButton
                    variant="primary"
                    disabled={tgSending}
                    onClick={handleSendTelegram}
                    className="min-h-[48px] w-full py-2.5 text-xs sm:text-sm"
                  >
                    {tgSending ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 shrink-0" />
                    )}
                    <span>Kirim Tech Pack ke Telegram</span>
                  </JellyButton>
                </div>

                {tgFeedback &&
                  (tgFeedback.type === "sent" ? (
                    <p className="jelly-badge-mint rounded-2xl px-4 py-2.5 text-xs font-medium">
                      {tgFeedback.text}
                    </p>
                  ) : (
                    <SystemAlertCard
                      compact
                      code={tgFeedback.errorCode || "TELEGRAM_UNAVAILABLE"}
                      customExplanation={tgFeedback.text}
                      actions={[
                        ...(tgFeedback.shareUrl
                          ? [
                              {
                                label: "Buka Telegram Share Link",
                                variant: "primary" as const,
                                onClick: () =>
                                  window.open(tgFeedback.shareUrl, "_blank", "noopener,noreferrer"),
                              },
                            ]
                          : []),
                        {
                          label: "Coba Kirim Ulang",
                          onClick: handleSendTelegram,
                          disabled: tgSending,
                        },
                      ]}
                    />
                  ))}

                <JellyButton
                  variant="glass"
                  onClick={handleDownloadTechPack}
                  className="min-h-[44px] w-full py-2.5 text-xs text-[#1E1510]"
                >
                  <Scissors className="h-4 w-4 shrink-0 text-[#9C5525]" />
                  <span>Unduh Lembar Kerja Penjahit (PNG Depan + Belakang)</span>
                </JellyButton>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
