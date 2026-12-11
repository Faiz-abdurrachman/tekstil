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
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Loader2,
  MessageCircle,
  Ruler,
  Send,
  Sparkles,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { BatikTumpalTrim, ParangDiagonalWatermark } from "@/components/ui/BatikOrnaments";
import { JellyButton, LiquidTabBar } from "@/components/ui/LiquidPrimitives";
import { SystemAlertCard } from "@/components/ui/SystemAlertCard";
import { calculateFabricCutting, FIT_LABELS, MODEL_LABELS } from "@/core/cutting-engine";
import type {
  FabricItem,
  FitStyle,
  GarmentModelType,
  GarmentSizeCode,
  RekaConfig,
  SizeMode,
  WaLanguage,
} from "@/core/types";
import { formatTailorWaMessage } from "@/core/wa-formatter";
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
      <div className="flex h-full w-full items-center justify-center rounded-[18px] bg-[#EEE5D8] text-xs text-[#5A4A3F]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1E3A5F]" />
        Memuat 3D...
      </div>
    ),
  }
);

const SIZES: GarmentSizeCode[] = ["S", "M", "L", "XL", "XXL"];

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
  const [showWaPreview, setShowWaPreview] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  const [exportingPng, setExportingPng] = useState(false);
  const [tgSending, setTgSending] = useState(false);
  const [tgFeedback, setTgFeedback] = useState<{
    type: "sent" | "share" | "error";
    text: string;
    errorCode?: SystemErrorCode;
    shareUrl?: string;
  } | null>(null);

  // 100% deterministic yardage math (0% AI)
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
    if (id === "enable_combo") setReka((p) => ({ ...p, combo_solid_enabled: true }));
    else if (id === "switch_short_sleeve") setReka((p) => ({ ...p, model_type: "kemeja_pendek" }));
    else if (id === "disable_sanggit") setReka((p) => ({ ...p, sanggit_enabled: false }));
    else if (id === "order_two_sheets") setOrderSheets(2);
  };

  const handleCopyWaMessage = async () => {
    await navigator.clipboard.writeText(waPreview.message);
    setCopiedWa(true);
    setTimeout(() => setCopiedWa(false), 2000);
  };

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

      ctx.fillStyle = "#FAF7F2";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#1E3A5F";
      ctx.fillRect(0, 0, canvas.width, 96);
      ctx.fillStyle = "#FAF7F2";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("SANGGIT — LEMBAR KERJA PENJAHIT (TECH PACK)", 40, 50);
      ctx.font = "16px sans-serif";
      ctx.fillStyle = "#D6E2F0";
      ctx.fillText(
        `Kalurahan Wukirsari · ${fabric.group_name} (${fabric.code}) · Mitra: ${selectedTailor.display_name}`,
        40,
        78
      );

      const loadImg = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          if (!src) return resolve(null);
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = src;
        });

      const [frontImg, backImg] = await Promise.all([loadImg(snaps.front), loadImg(snaps.back)]);

      const drawSnapBox = (x: number, title: string, img: HTMLImageElement | null) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E3D8CA";
        ctx.lineWidth = 2;
        ctx.fillRect(x, 126, 340, 410);
        ctx.strokeRect(x, 126, 340, 410);
        if (img) ctx.drawImage(img, x + 10, 140, 320, 345);
        ctx.fillStyle = "#241912";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText(title, x + 20, 518);
      };

      drawSnapBox(40, "Tampak Depan (3D Motif Asli)", frontImg);
      drawSnapBox(405, "Tampak Belakang (3D)", backImg);

      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#E3D8CA";
      ctx.fillRect(775, 126, 385, 410);
      ctx.strokeRect(775, 126, 385, 410);

      ctx.fillStyle = "#9C5525";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("SPESIFIKASI POTONG (0% AI)", 798, 162);

      const lines = [
        `Motif: ${fabric.motif_name}`,
        `Kain: ${fabric.length_cm * orderSheets} × ${fabric.width_cm} cm (${orderSheets} lbr)`,
        `Model: ${MODEL_LABELS[reka.model_type].id} (${FIT_LABELS[reka.fit_style ?? "regular"].id})`,
        `Ukuran: ${sizeMode === "custom" ? `Kustom (${cutting.effective_size})` : sizeCode}`,
        `Pola Sanggit: ${reka.sanggit_enabled ? "YA (+ekstra simetri)" : "Tidak"}`,
        `Kombinasi Polos: ${reka.combo_solid_enabled ? `YA (${reka.combo_color_hex})` : "Full Batik"}`,
        `Kebutuhan Kain: ${cutting.required_cm} cm`,
        `Kain Tersedia: ${cutting.available_cm} cm`,
      ];

      ctx.fillStyle = "#241912";
      ctx.font = "16px sans-serif";
      lines.forEach((line, idx) => ctx.fillText(line, 798, 206 + idx * 34));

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

      ctx.fillStyle = "#635449";
      ctx.font = "14px sans-serif";
      ctx.fillText(
        "Catatan: Periksa ulang kain fisik bersama penjahit sebelum menggunting. Dihasilkan oleh SANGGIT.",
        40,
        706
      );

      const link = document.createElement("a");
      link.download = `Pola-SANGGIT-${fabric.code}-${reka.model_type}-${cutting.effective_size}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExportingPng(false);
    }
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
          text: data.message_id || "Gagal mengirim ke Telegram.",
        });
        return;
      }
      if (data.mode === "bot_sent") {
        setTgFeedback({ type: "sent", text: data.message_id });
      } else if (data.telegram_share_url) {
        setTgFeedback({
          type: "share",
          errorCode: "TELEGRAM_UNAVAILABLE",
          text: "Membuka Telegram Share Link sebagai cadangan.",
          shareUrl: data.telegram_share_url,
        });
        window.open(data.telegram_share_url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setTgFeedback({
        type: "error",
        errorCode: classifyClientError(err),
        text: "Koneksi gagal saat menghubungi Telegram.",
      });
    } finally {
      setTgSending(false);
    }
  };

  const statusStyles =
    cutting.status === "cukup"
      ? {
          wrap: "border-[#1F7A4C]/35 bg-[#ECFDF3]/90",
          badge: "bg-[#1F7A4C] text-white",
          title: "text-[#14532D]",
          Icon: CheckCircle2,
        }
      : cutting.status === "pas"
        ? {
            wrap: "border-[#B4690E]/40 bg-[#FEF9EC]/90",
            badge: "bg-[#B4690E] text-white",
            title: "text-[#713F12]",
            Icon: AlertTriangle,
          }
        : {
            wrap: "border-[#B42318]/40 bg-[#FEF3F2]/90",
            badge: "bg-[#B42318] text-white",
            title: "text-[#7A271A]",
            Icon: AlertCircle,
          };

  const StatusIcon = statusStyles.Icon;

  return (
    <div className="relative min-h-screen pb-14">
      <TopNav />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        {/* Editorial Tailor Atelier Header */}
        <div className="flex items-center gap-3">
          <Link
            href={`/reka/${fabric.id}`}
            className="jelly-btn-glass jelly-interactive flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1D1612]"
            aria-label="Kembali ke Baju 3D"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B4A1E]">
              Lembar Ukur Penjahit · 0% AI
            </p>
            <h1 className="font-editorial truncate text-2xl font-semibold text-[#1D1612] sm:text-3xl">
              Cek Ukuran &amp; <em className="font-medium italic text-[#8B4A1E]">Pesan Jahit</em>
            </h1>
            <p className="font-mono-num truncate text-xs text-[#5C4E44]">
              {fabric.motif_name} · {fabric.length_cm * orderSheets}×{fabric.width_cm} cm
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* LEFT: Compact 3D Pedestal Summary + Download PNG */}
          <div className="space-y-3 lg:col-span-4">
            <div className="liquid-glass overflow-hidden">
              <BatikTumpalTrim height={5} />
              <div className="p-2.5">
                <div className="atelier-pedestal relative z-10 h-[270px] overflow-hidden rounded-[18px] sm:h-[310px]">
                  <ParangDiagonalWatermark
                    className="absolute -right-8 -bottom-8 h-56 w-56"
                    opacity={0.135}
                  />
                  <GarmentCanvas
                    ref={canvasRef}
                    textureUrl={fabric.texture_image_url}
                    config={reka}
                    autoRotate={false}
                    className="relative z-[1] !bg-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="liquid-subcard space-y-1.5 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5A4A3F]">Model</span>
                <span className="font-semibold text-[#1E1510]">
                  {MODEL_LABELS[reka.model_type].id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3F]">Pola Sanggit</span>
                <span className="font-semibold text-[#1E1510]">
                  {reka.sanggit_enabled ? "Aktif" : "Standar"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3F]">Kombinasi Polos</span>
                <span className="font-semibold text-[#1E1510]">
                  {reka.combo_solid_enabled ? "Ya (Hemat Kain)" : "Full Batik"}
                </span>
              </div>
            </div>

            <JellyButton
              variant="glass"
              disabled={exportingPng}
              onClick={handleDownloadTechPack}
              className="min-h-[42px] w-full text-xs"
            >
              {exportingPng ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>Unduh Pola Penjahit (PNG)</span>
            </JellyButton>
          </div>

          {/* RIGHT: Clean 3-Step Flow */}
          <div className="space-y-4 lg:col-span-8">
            {/* STEP 1: SIZE & QUICK OPTIONS */}
            <section className="liquid-glass space-y-4 p-5">
              <div className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#1D1612]">1. Pilih Ukuran Badan</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setSizeMode((m) => (m === "standard" ? "custom" : "standard"))
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-xs font-semibold text-[#1B3654] transition-colors hover:border-[#1B3654]"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    {sizeMode === "standard" ? "Pakai meteran sendiri" : "Kembali ke S–XXL"}
                  </button>
                </div>

                {sizeMode === "standard" ? (
                  <div className="grid grid-cols-5 gap-2">
                    {SIZES.map((sz) => (
                      <motion.button
                        key={sz}
                        type="button"
                        whileHover={jellyPillProps.whileHover}
                        whileTap={jellyPillProps.whileTap}
                        transition={JELLY_SPRING}
                        onClick={() => setSizeCode(sz)}
                        className={`h-11 rounded-full text-sm font-bold ${
                          sizeCode === sz ? "jelly-btn-sogan" : "jelly-btn-glass text-[#1D1612]"
                        }`}
                      >
                        <span className="relative z-10">{sz}</span>
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <span className="text-[11px] text-[#5C4E44]">Lingkar Dada (cm)</span>
                      <input
                        type="number"
                        value={chestCm}
                        onChange={(e) => setChestCm(Number(e.target.value) || 100)}
                        className="font-mono-num mt-1 h-10 w-full rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-sm font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5C4E44]">Panjang Baju (cm)</span>
                      <input
                        type="number"
                        value={lengthCm}
                        onChange={(e) => setLengthCm(Number(e.target.value) || 72)}
                        className="font-mono-num mt-1 h-10 w-full rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-sm font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5C4E44]">Lengan (cm)</span>
                      <input
                        type="number"
                        value={sleeveCm}
                        onChange={(e) => setSleeveCm(Number(e.target.value) || 60)}
                        className="font-mono-num mt-1 h-10 w-full rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-sm font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Compact Model + Toggles Row */}
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <select
                    value={reka.model_type}
                    onChange={(e) =>
                      setReka((p) => ({ ...p, model_type: e.target.value as GarmentModelType }))
                    }
                    className="h-10 rounded-[18px] border border-[#C5A059]/40 bg-[#FFFDF9] px-3 text-xs font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                  >
                    {GARMENT_MODELS.map((m) => (
                      <option key={m.type} value={m.type}>
                        {m.shortLabel}
                      </option>
                    ))}
                  </select>

                  <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs">
                    <span className="font-semibold text-[#1D1612]">Sanggit</span>
                    <input
                      type="checkbox"
                      checked={reka.sanggit_enabled}
                      onChange={(e) =>
                        setReka((p) => ({ ...p, sanggit_enabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#1B3654]"
                    />
                  </label>

                  <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs">
                    <span className="font-semibold text-[#1D1612]">Kombinasi Polos</span>
                    <input
                      type="checkbox"
                      checked={reka.combo_solid_enabled}
                      onChange={(e) =>
                        setReka((p) => ({ ...p, combo_solid_enabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#1B3654]"
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* STEP 2: DETERMINISTIC VERDICT (0% AI) */}
            <section className={`rounded-[24px] border-2 p-5 backdrop-blur-xl ${statusStyles.wrap}`}>
              <p className="font-mono-num mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5C4E44]">
                2. Hasil Cek Kecukupan Kain · 0% AI
              </p>
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${statusStyles.badge}`}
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
                  <p className="font-mono-num mt-2 text-xs font-semibold text-[#1E1510]">
                    Butuh {cutting.required_cm} cm · Kain tersedia {cutting.available_cm} cm (
                    {orderSheets} lembar)
                    {orderSheets === 2 && (
                      <button
                        type="button"
                        onClick={() => setOrderSheets(1)}
                        className="ml-2 font-sans text-xs font-semibold text-[#9C5525] underline"
                      >
                        Kembali ke 1 lembar
                      </button>
                    )}
                  </p>
                </div>
              </div>

              {cutting.suggestions.length > 0 && (
                <div className="mt-3.5 space-y-2 border-t border-black/10 pt-3">
                  <p className="text-xs font-bold text-[#1E1510]">Solusi Cepat (1 Klik):</p>
                  <div className="grid gap-2">
                    {cutting.suggestions.map((sug) => (
                      <button
                        key={sug.id}
                        type="button"
                        onClick={() => applySuggestion(sug.id)}
                        className="jelly-btn-glass flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A5F]">
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#9C5525]" />
                          {sug.label_id}
                        </span>
                        <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#1F7A4C]">
                          {sug.resulting_status === "cukup" ? "Jadi Cukup" : "Jadi Pas"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* STEP 3: SEND TO LOCAL WUKIRSARI TAILOR */}
            <section className="liquid-glass space-y-4 p-5">
              <div className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#1E1510]">
                    3. Kirim ke Penjahit Lokal Wukirsari
                  </h2>
                  <LiquidTabBar
                    layoutId="jahitWaLang"
                    activeId={waLang}
                    onChange={setWaLang}
                    tabs={[
                      { id: "id", label: "Indonesia" },
                      { id: "jv_krama", label: "Jawa Krama" },
                    ]}
                  />
                </div>

                {/* Tailor Picker */}
                <div className="grid gap-2 sm:grid-cols-3">
                  {SAMPLE_TAILORS.map((t) => {
                    const active = t.id === tailorId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTailorId(t.id)}
                        className={`rounded-2xl border p-3 text-left transition-all ${
                          active
                            ? "border-[#1E3A5F] bg-[#EEF4FB]/90 shadow-xs"
                            : "border-white/80 bg-white/60 hover:bg-white/85"
                        }`}
                      >
                        <p className="text-xs font-bold text-[#1E1510]">{t.display_name}</p>
                        <p className="mt-0.5 text-[11px] text-[#5A4A3F]">{t.dusun}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Primary WA CTA + Secondary Telegram / Copy */}
                <div className="space-y-2.5">
                  <a
                    href={waPreview.deepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jelly-interactive flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1F7A4C] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-8px_rgba(31,122,76,0.55)] transition-colors hover:bg-[#17613C]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>Kirim ke WhatsApp Penjahit</span>
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <JellyButton
                      variant="glass"
                      disabled={tgSending}
                      onClick={handleSendTelegram}
                      className="min-h-[40px] w-full text-xs"
                    >
                      {tgSending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5 text-[#1E3A5F]" />
                      )}
                      <span>Kirim Telegram</span>
                    </JellyButton>
                    <JellyButton
                      variant="glass"
                      onClick={handleCopyWaMessage}
                      className="min-h-[40px] w-full text-xs"
                    >
                      {copiedWa ? (
                        <Check className="h-3.5 w-3.5 text-[#1F7A4C]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedWa ? "Tersalin!" : "Salin Pesan"}</span>
                    </JellyButton>
                  </div>
                </div>

                {tgFeedback && (
                  <div className="pt-1">
                    {tgFeedback.type === "sent" ? (
                      <div className="rounded-2xl border border-[#1F7A4C]/30 bg-[#ECFDF3] p-3 text-xs font-medium text-[#14532D]">
                        {tgFeedback.text}
                      </div>
                    ) : (
                      <SystemAlertCard
                        compact
                        code={tgFeedback.errorCode ?? "TELEGRAM_UNAVAILABLE"}
                        customExplanation={tgFeedback.text}
                        actions={[
                          ...(tgFeedback.shareUrl
                            ? [
                                {
                                  label: "Buka Telegram Share Link",
                                  variant: "primary" as const,
                                  onClick: () =>
                                    window.open(
                                      tgFeedback.shareUrl,
                                      "_blank",
                                      "noopener,noreferrer"
                                    ),
                                },
                              ]
                            : []),
                          { label: "Coba Lagi", onClick: () => void handleSendTelegram() },
                        ]}
                      />
                    )}
                  </div>
                )}

                {/* Collapsible WA Message Preview */}
                <div className="border-t border-[#C5A059]/28 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowWaPreview((v) => !v)}
                    className="flex min-h-[38px] w-full items-center justify-between py-2 text-xs font-semibold text-[#5C4E44] hover:text-[#1D1612]"
                  >
                    <span>Lihat isi pesan untuk penjahit</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        showWaPreview ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {showWaPreview && (
                    <pre className="mt-2.5 whitespace-pre-wrap rounded-2xl border border-[#E3D8CA] bg-white/85 p-3 font-sans text-xs leading-relaxed text-[#1E1510]">
                      {waPreview.message}
                    </pre>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
