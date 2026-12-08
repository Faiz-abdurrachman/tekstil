"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import {
  ArrowLeft,
  BookOpen,
  Box,
  Check,
  Download,
  Info,
  Loader2,
  Lock,
  QrCode,
  RotateCcw,
  RotateCw,
  Scissors,
  Shirt,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { TopNav } from "@/components/TopNav";
import {
  JellyButton,
  LiquidModal,
  LiquidTabBar,
} from "@/components/ui/LiquidPrimitives";
import { SystemAlertCard } from "@/components/ui/SystemAlertCard";
import { compositeGarmentOnBody } from "@/core/body-composite";
import type { FabricItem, FitStyle, GarmentModelType, PoseAngle, RekaConfig } from "@/core/types";
import { classifyClientError, type SystemErrorCode } from "@/lib/error-guide";
import { compressImageFileToDataUrl } from "@/lib/image-resize";
import { JELLY_SPRING, jellyPillProps } from "@/lib/jelly";
import { COMBO_SOLID_SWATCHES, GARMENT_MODELS } from "@/three/model-registry";
import type { GarmentCanvasHandle } from "@/three/GarmentCanvas";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((m) => m.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-[20px] bg-[#EEE5D8] text-sm text-[#5A4A3F]">
        <Loader2 className="h-6 w-6 animate-spin text-[#1E3A5F]" />
        Memuat model baju 3D...
      </div>
    ),
  }
);

const DEMO_MODELS = [
  {
    id: "pria",
    label: "Model Pria Full-Body",
    path: "/samples/model-pria.jpg",
    defaultModel: "kemeja_panjang" as GarmentModelType,
  },
  {
    id: "wanita",
    label: "Model Wanita Full-Body",
    path: "/samples/model-wanita.jpg",
    defaultModel: "tunik_dress" as GarmentModelType,
  },
];

function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function RekaClient({ fabric }: { fabric: FabricItem }) {
  const canvasRef = useRef<GarmentCanvasHandle | null>(null);
  const tryOnCanvasRef = useRef<GarmentCanvasHandle | null>(null);
  const tryOnInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<"3d" | "tryon" | "cerita">("3d");
  const [lang, setLang] = useState<"id" | "en">("id");
  const [autoRotate, setAutoRotate] = useState(false);
  const [viewAngle3D, setViewAngle3D] = useState<PoseAngle | null>("front");

  const [config, setConfig] = useState<RekaConfig>({
    model_type: fabric.recommended_models[0] ?? "kemeja_panjang",
    fit_style: "regular",
    uv_offset_x: 0,
    uv_offset_y: 0,
    uv_scale: 1.15,
    sanggit_enabled: true,
    combo_solid_enabled: false,
    combo_color_hex: COMBO_SOLID_SWATCHES[0].hex,
  });

  // QR Modal
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrImg, setQrImg] = useState<string>("");

  // Expert Ephemeral Full-Body Try-On state (Multi-Angle + Neural VTON)
  const [buyerPhoto, setBuyerPhoto] = useState<string>("");
  const [isDraggingBuyer, setIsDraggingBuyer] = useState(false);
  const [poseAngle, setPoseAngle] = useState<PoseAngle>("front");
  const [last3DSnap, setLast3DSnap] = useState<string>("");
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [tryOnResult, setTryOnResult] = useState<{
    image?: string;
    mode?: "neural_vton" | "neural_image" | "vision_pose_3d_fitting";
    stylingAdvice?: string;
    fitNote?: string;
    notice?: string;
    badge?: string;
    modelUsed?: string;
    latencyMs?: number;
    warningCode?: SystemErrorCode;
    warningDetail?: string;
    errorCode?: SystemErrorCode;
    error?: string;
  } | null>(null);

  const fitStyle: FitStyle = config.fit_style ?? "regular";
  const setFitStyle = (next: FitStyle) =>
    setConfig((prev) => ({ ...prev, fit_style: next }));

  const jahitHref = useMemo(() => {
    const params = new URLSearchParams({
      model: config.model_type,
      fit: config.fit_style ?? "regular",
      ox: String(config.uv_offset_x),
      oy: String(config.uv_offset_y),
      sc: String(config.uv_scale),
      sg: config.sanggit_enabled ? "1" : "0",
      cb: config.combo_solid_enabled ? "1" : "0",
      cc: config.combo_color_hex,
    });
    return `/jahit/${fabric.id}?${params.toString()}`;
  }, [fabric.id, config]);

  const switchTab = (next: "3d" | "tryon" | "cerita") => {
    if (activeTab === "3d" && next === "tryon") {
      const snap = canvasRef.current?.captureCurrent();
      if (snap) setLast3DSnap(snap);
    }
    setActiveTab(next);
  };

  const handleSet3DAngle = (angle: PoseAngle) => {
    setAutoRotate(false);
    setViewAngle3D(angle);
    canvasRef.current?.setPresetAngle(angle);
  };

  const openQrModal = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/reka/${fabric.id}?src=qr_gallery`
        : `/reka/${fabric.id}`;
    const dataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: { dark: "#1E1510", light: "#FFFFFF" },
    });
    setQrImg(dataUrl);
    setQrModalOpen(true);
  };

  const processBuyerFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setTryOnResult({
        errorCode: "INVALID_PAYLOAD",
        error: "Berkas harus berupa foto gambar (JPG, PNG, atau WebP).",
      });
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, 1280, 0.86);
      setBuyerPhoto(compressed);
      setTryOnResult(null);
    } catch {
      setTryOnResult({
        errorCode: "INVALID_PAYLOAD",
        error: "Berkas gambar tidak dapat dibaca. Pilih atau seret foto JPG/PNG/WebP standar.",
      });
    }
  };

  useEffect(() => {
    if (activeTab !== "tryon") return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) {
            e.preventDefault();
            processBuyerFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [activeTab]);

  const handleBuyerPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processBuyerFile(file);
  };

  const handleBuyerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingBuyer) setIsDraggingBuyer(true);
  };

  const handleBuyerDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDraggingBuyer(false);
  };

  const handleBuyerDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingBuyer(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processBuyerFile(file);
  };

  const handleLoadDemoModel = async (samplePath: string, suggestedCut: GarmentModelType) => {
    try {
      const res = await fetch(samplePath);
      const blob = await res.blob();
      const dataUrl = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.readAsDataURL(blob);
      });
      setBuyerPhoto(dataUrl);
      setPoseAngle("front");
      setConfig((p) => ({ ...p, model_type: suggestedCut }));
      setTryOnResult(null);
    } catch (err) {
      setTryOnResult({
        errorCode: classifyClientError(err),
        error: "Gagal memuat foto sampel. Pastikan server lokal aktif.",
      });
    }
  };

  const handleClearBuyerPhoto = () => {
    setBuyerPhoto("");
    setTryOnResult(null);
    if (tryOnInputRef.current) tryOnInputRef.current.value = "";
  };

  const handleDownloadTryOn = () => {
    if (!tryOnResult?.image) return;
    const a = document.createElement("a");
    a.href = tryOnResult.image;
    a.download = `SANGGIT-TryOn-${fabric.code}-${config.model_type}-${fitStyle}-${poseAngle}.png`;
    a.click();
  };

  const handleRunTryOn = async (preferredEngine: "auto" | "leffa" | "idm_vton" = "auto") => {
    if (!buyerPhoto) return;
    setTryOnLoading(true);
    setTryOnResult(null);
    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      const transparentSnap =
        tryOnCanvasRef.current?.captureCurrent() ||
        canvasRef.current?.captureCurrent() ||
        last3DSnap ||
        undefined;
      const studioSnap =
        tryOnCanvasRef.current?.captureStudioJpeg() ||
        canvasRef.current?.captureStudioJpeg() ||
        undefined;

      const resp = await fetch("/api/try-on", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fabric_id: fabric.id,
          fabric_texture_base64: fabric.texture_image_url.startsWith("data:")
            ? fabric.texture_image_url
            : undefined,
          model_type: config.model_type,
          fit_style: fitStyle,
          pose_angle: poseAngle,
          preferred_engine: preferredEngine,
          sanggit_enabled: config.sanggit_enabled,
          combo_solid_enabled: config.combo_solid_enabled,
          combo_color_hex: config.combo_color_hex,
          garment_snapshot_base64: transparentSnap,
          garment_studio_base64: studioSnap,
          buyer_photo_base64: buyerPhoto,
        }),
      });
      const data = await resp.json();

      let finalImage: string | undefined = data.result_image_data_url;

      if (data.ok && data.mode === "vision_pose_3d_fitting" && data.landmarks) {
        const freshSnap =
          tryOnCanvasRef.current?.captureCurrent() || transparentSnap || last3DSnap;
        if (freshSnap) {
          finalImage = await compositeGarmentOnBody({
            buyerPhotoUrl: buyerPhoto,
            transparentGarmentPng: freshSnap,
            landmarks: data.landmarks,
            modelType: config.model_type,
            fitStyle,
          });
        }
      }

      setTryOnResult({
        image: finalImage,
        mode: data.mode,
        stylingAdvice: data.styling_advice_id,
        fitNote: data.fit_note_id,
        notice: data.ephemeral_notice,
        badge: data.transparency_badge,
        modelUsed: data.model_used,
        latencyMs: data.latency_ms,
        warningCode: data.warning_code,
        warningDetail: data.warning_detail,
        errorCode: data.ok
          ? undefined
          : data.error_code || classifyClientError(null, resp.status),
        error: data.ok
          ? finalImage
            ? undefined
            : "Model 3D belum selesai dimuat. Tunggu 1 detik lalu klik Coba Lagi."
          : data.error_message,
      });
    } catch (err) {
      setTryOnResult({
        errorCode: classifyClientError(err),
        error:
          "Gagal menghubungi server Try-On. Pastikan server berjalan dan koneksi internet aktif.",
      });
    } finally {
      setTryOnLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-28">
      <TopNav />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
        {/* Sub-header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="jelly-btn-glass jelly-interactive inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1E1510]"
              aria-label="Kembali ke galeri"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold tracking-wide text-[#9C5525]">
                {fabric.group_name} · {fabric.dusun}
              </p>
              <h1 className="font-editorial truncate text-xl font-semibold text-[#1E1510] sm:text-2xl">
                {fabric.motif_name}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LiquidTabBar
              layoutId="rekaLangBubble"
              activeId={lang}
              onChange={setLang}
              tabs={[
                { id: "id", label: "ID" },
                { id: "en", label: "EN" },
              ]}
            />
            <JellyButton variant="glass" onClick={openQrModal} className="h-10 px-3.5 text-xs">
              <QrCode className="h-4 w-4 text-[#9C5525]" />
              <span>QR Galeri</span>
            </JellyButton>
          </div>
        </div>

        {/* Sliding Liquid Glass Tab Switcher */}
        <LiquidTabBar
          layoutId="rekaMainTab"
          fullWidth
          activeId={activeTab}
          onChange={switchTab}
          tabs={[
            {
              id: "3d",
              label: "3D 360° (Akurat)",
              mobileLabel: "3D 360°",
              icon: <Box className="h-4 w-4 shrink-0 text-[#1E3A5F]" />,
            },
            {
              id: "tryon",
              label: "Try-On Badan (AI)",
              mobileLabel: "Try-On AI",
              icon: <Sparkles className="h-4 w-4 shrink-0 text-[#9C5525]" />,
            },
            {
              id: "cerita",
              label: lang === "id" ? "Cerita Kain" : "Craft Story",
              mobileLabel: lang === "id" ? "Cerita" : "Story",
              icon: <BookOpen className="h-4 w-4 shrink-0 text-[#1F7A4C]" />,
            },
          ]}
        />

        {/* TAB 1: INTERACTIVE 3D STAGE + CONTROLS */}
        {activeTab === "3d" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* 3D Viewport — Outer Liquid Glass Frame, Untransformed Inner WebGL Stage */}
            <div className="lg:col-span-7">
              <div className="liquid-glass p-2">
                <div className="relative z-10 h-[420px] w-full overflow-hidden rounded-[20px] border border-white/80 bg-[#EEE5D8] sm:h-[540px]">
                  <GarmentCanvas
                    ref={canvasRef}
                    textureUrl={fabric.texture_image_url}
                    config={config}
                    autoRotate={autoRotate}
                    className="rounded-[20px]"
                  />

                  {/* Top-left honesty badge */}
                  <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/85 bg-white/88 px-3 py-1 text-[11px] font-semibold text-[#1E1510] shadow-sm backdrop-blur-md">
                    Tekstur Asli{" "}
                    <span className="font-mono-num">
                      {fabric.length_cm}×{fabric.width_cm} cm
                    </span>
                    <span className="hidden sm:inline"> · 0% Halusinasi Motif</span>
                  </div>

                  {/* Top-right viewport controls */}
                  <div className="absolute right-3 top-3 flex flex-col gap-2">
                    <motion.button
                      type="button"
                      whileHover={jellyPillProps.whileHover}
                      whileTap={jellyPillProps.whileTap}
                      transition={JELLY_SPRING}
                      onClick={() => setAutoRotate((v) => !v)}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${
                        autoRotate ? "jelly-btn-primary" : "jelly-btn-glass text-[#1E1510]"
                      }`}
                      title="Putar otomatis 360°"
                    >
                      <RotateCw className="relative z-10 h-4 w-4" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={jellyPillProps.whileHover}
                      whileTap={jellyPillProps.whileTap}
                      transition={JELLY_SPRING}
                      onClick={() => canvasRef.current?.resetView()}
                      className="jelly-btn-glass inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1E1510]"
                      title="Reset sudut pandang"
                    >
                      <RotateCcw className="relative z-10 h-4 w-4" />
                    </motion.button>
                  </div>

                  {/* Bottom quick angle dock: Depan · Samping · Belakang */}
                  <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/30 bg-[#1E1510]/76 p-1 text-[11px] font-semibold text-[#FAF7F2] shadow-md backdrop-blur-md">
                    {(
                      [
                        { id: "front", label: "Depan" },
                        { id: "side", label: "Samping" },
                        { id: "back", label: "Belakang" },
                      ] as const
                    ).map((ang) => (
                      <button
                        key={ang.id}
                        type="button"
                        onClick={() => handleSet3DAngle(ang.id)}
                        className={`rounded-full px-3 py-1 transition ${
                          viewAngle3D === ang.id
                            ? "bg-white text-[#1E1510] shadow-sm"
                            : "text-[#FAF7F2]/90 hover:bg-white/15"
                        }`}
                      >
                        {ang.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Control Panel */}
            <div className="liquid-glass p-5 lg:col-span-5">
              <div className="relative z-10 space-y-5">
                {/* 4 Model Switcher */}
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    1. Pilih Model Baju (4 Model)
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    {GARMENT_MODELS.map((m) => {
                      const active = config.model_type === m.type;
                      return (
                        <motion.button
                          key={m.type}
                          type="button"
                          whileHover={jellyPillProps.whileHover}
                          whileTap={jellyPillProps.whileTap}
                          transition={JELLY_SPRING}
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              model_type: m.type as GarmentModelType,
                            }))
                          }
                          className={`flex h-12 items-center gap-2 rounded-full px-3.5 text-left text-xs font-semibold ${
                            active ? "jelly-btn-primary" : "jelly-btn-glass text-[#1E1510]"
                          }`}
                        >
                          <span className="relative z-10 flex min-w-0 items-center gap-2">
                            <Shirt className="h-4 w-4 shrink-0" />
                            <span className="truncate">{m.shortLabel}</span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Fit Selector affecting 3D mesh, Try-On, and Yardage Calculator */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      2. Gaya Jatuh Potongan (Fit)
                    </p>
                    <span className="font-mono-num text-[11px] font-semibold text-[#1E3A5F]">
                      {fitStyle === "slim"
                        ? "Ramping (-5 cm kain)"
                        : fitStyle === "relaxed"
                          ? "Longgar (+15 cm kain)"
                          : "Standar (0 cm)"}
                    </span>
                  </div>
                  <div className="mt-2">
                    <LiquidTabBar
                      layoutId="reka3dFitBubble"
                      fullWidth
                      activeId={fitStyle}
                      onChange={setFitStyle}
                      tabs={[
                        { id: "slim", label: "Slim Fit", mobileLabel: "Slim" },
                        { id: "regular", label: "Regular" },
                        { id: "relaxed", label: "Relaxed" },
                      ]}
                    />
                  </div>
                </div>

                {/* Motif Position & Scale Sliders */}
                <div className="liquid-subcard space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      3. Atur Letak Motif Sebelum Dipotong
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          uv_offset_x: 0,
                          uv_offset_y: 0,
                          uv_scale: 1.15,
                        }))
                      }
                      className="text-xs font-semibold text-[#9C5525] hover:underline"
                    >
                      Reset posisi
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A4A3F]">
                      <span>Geser Kiri / Kanan</span>
                      <span className="font-mono-num font-semibold text-[#1E1510]">
                        {Math.round(config.uv_offset_x * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-0.5}
                      max={0.5}
                      step={0.02}
                      value={config.uv_offset_x}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, uv_offset_x: Number(e.target.value) }))
                      }
                      className="mt-1 h-2 w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A4A3F]">
                      <span>Geser Atas / Bawah</span>
                      <span className="font-mono-num font-semibold text-[#1E1510]">
                        {Math.round(config.uv_offset_y * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-0.5}
                      max={0.5}
                      step={0.02}
                      value={config.uv_offset_y}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, uv_offset_y: Number(e.target.value) }))
                      }
                      className="mt-1 h-2 w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5A4A3F]">
                      <span>Skala Kepadatan Motif</span>
                      <span className="font-mono-num font-semibold text-[#1E1510]">
                        {Math.round(config.uv_scale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.7}
                      max={1.8}
                      step={0.05}
                      value={config.uv_scale}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, uv_scale: Number(e.target.value) }))
                      }
                      className="mt-1 h-2 w-full cursor-pointer"
                    />
                  </div>
                </div>

                {/* Sanggit & Solid Combo Toggles */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    4. Teknik Jahit & Kombinasi
                  </p>

                  <label className="liquid-subcard flex cursor-pointer items-start justify-between gap-3 p-3.5">
                    <div>
                      <span className="block text-sm font-semibold text-[#1E1510]">
                        Mode Sanggit (Simetri Kancing)
                      </span>
                      <span className="text-xs text-[#5A4A3F]">
                        Motif kiri dan kanan menyambung rapi di tengah depan (+20–25 cm kain).
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.sanggit_enabled}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, sanggit_enabled: e.target.checked }))
                      }
                      className="mt-1 h-5 w-5 accent-[#1E3A5F]"
                    />
                  </label>

                  <div className="liquid-subcard p-3.5">
                    <label className="flex cursor-pointer items-start justify-between gap-3">
                      <div>
                        <span className="block text-sm font-semibold text-[#1E1510]">
                          Kombinasi Lengan & Kerah Polos
                        </span>
                        <span className="text-xs text-[#5A4A3F]">
                          Gaya modern sekaligus hemat 25–45 cm kain untuk ukuran besar.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.combo_solid_enabled}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, combo_solid_enabled: e.target.checked }))
                        }
                        className="mt-1 h-5 w-5 accent-[#1E3A5F]"
                      />
                    </label>

                    {config.combo_solid_enabled && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {COMBO_SOLID_SWATCHES.map((s) => (
                          <button
                            key={s.hex}
                            type="button"
                            onClick={() =>
                              setConfig((p) => ({ ...p, combo_color_hex: s.hex }))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              config.combo_color_hex === s.hex
                                ? "border-[#1E3A5F] bg-white text-[#1E1510] shadow-sm"
                                : "border-white/70 bg-white/55 text-[#5A4A3F] hover:bg-white/80"
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: s.hex }}
                            />
                            {s.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EXPERT FULL-BODY VIRTUAL TRY-ON STUDIO */}
        {activeTab === "tryon" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <input
              ref={tryOnInputRef}
              type="file"
              accept="image/*"
              onChange={handleBuyerPhotoSelect}
              className="hidden"
            />

            {/* LEFT STAGE: FULL-BODY PHOTO OR INTERACTIVE BEFORE/AFTER SLIDER */}
            <div className="space-y-4 lg:col-span-6">
              {tryOnLoading ? (
                <div className="liquid-glass flex aspect-[3/4] w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className="relative z-10 flex flex-col items-center gap-3">
                    <div className="jelly-badge-indigo flex h-14 w-14 items-center justify-center rounded-full">
                      <Loader2 className="h-7 w-7 animate-spin text-[#1E3A5F]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1E1510]">
                        AI Sedang Memasangkan Batik Fotorealistik ke Badan Anda...
                      </p>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5A4A3F]">
                        Menghapus baju lama &amp; menjahit ulang siluet{" "}
                        {GARMENT_MODELS.find((m) => m.type === config.model_type)?.labelId} dengan
                        lipatan kain &amp; pencahayaan alami (±15–35 detik).
                      </p>
                    </div>
                  </div>
                </div>
              ) : tryOnResult?.image && buyerPhoto ? (
                <div
                  className="space-y-3"
                  onDragOver={handleBuyerDragOver}
                  onDragLeave={handleBuyerDragLeave}
                  onDrop={handleBuyerDrop}
                >
                  {/* Above-the-fold Engine Transparency Strip — NEVER hide fallback below the fold */}
                  {tryOnResult.mode === "vision_pose_3d_fitting" ? (
                    <div className="flex flex-col gap-2 rounded-2xl border border-[#B4690E]/35 bg-[#FEF9EC]/95 px-3.5 py-2.5 text-xs text-[#713F12] shadow-sm sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B4690E]" />
                        <p className="leading-snug">
                          <strong>Mode Cadangan Tempel 2D</strong> (GPU Neural AI sempat antre) —
                          baju lama belum terhapus penuh. Klik coba ulang untuk hasil menyatu alami.
                        </p>
                      </div>
                      <JellyButton
                        variant="primary"
                        onClick={() => handleRunTryOn("idm_vton")}
                        disabled={tryOnLoading}
                        className="h-8 shrink-0 px-3 text-[11px]"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>Coba AI Fotorealistik</span>
                      </JellyButton>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1F7A4C]/25 bg-[#ECFDF3]/92 px-3.5 py-2 text-xs text-[#14532D]">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#1F7A4C]" />
                        AI Fotorealistik Aktif · Baju Lama Diganti Penuh
                      </span>
                      {tryOnResult.modelUsed && (
                        <span className="font-mono-num rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#1E3A5F]">
                          {tryOnResult.modelUsed}
                        </span>
                      )}
                    </div>
                  )}

                  <div
                    className={`liquid-glass p-2 transition-all ${
                      isDraggingBuyer ? "ring-4 ring-[#1E3A5F]/20" : ""
                    }`}
                  >
                    <div className="relative z-10 overflow-hidden rounded-[20px]">
                      <BeforeAfterSlider
                        beforeSrc={buyerPhoto}
                        afterSrc={tryOnResult.image}
                        beforeLabel="Foto Badan Asli"
                        afterLabel={
                          tryOnResult.mode === "vision_pose_3d_fitting"
                            ? `Cadangan 2D · ${fabric.motif_name}`
                            : `AI Try-On · ${fabric.motif_name}`
                        }
                      />
                      {isDraggingBuyer && (
                        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#1E3A5F]/75 p-4 text-center text-white backdrop-blur-xs">
                          <Upload className="h-7 w-7" />
                          <p className="text-sm font-semibold">
                            Lepaskan foto untuk mengganti foto badan
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="liquid-subcard flex flex-col gap-2.5 px-3.5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-[#5A4A3F]">
                      Geser garis putih kiri-kanan untuk membandingkan.
                      {tryOnResult.latencyMs && (
                        <span className="font-mono-num ml-1.5 font-semibold text-[#1E1510]">
                          ({(tryOnResult.latencyMs / 1000).toFixed(1)} dtk)
                        </span>
                      )}
                    </span>
                    <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0 sm:items-center">
                      <JellyButton
                        variant="glass"
                        onClick={() => tryOnInputRef.current?.click()}
                        className="h-9 w-full px-2.5 text-xs sm:w-auto sm:px-3"
                      >
                        <Upload className="h-3.5 w-3.5 shrink-0" />
                        <span>Ganti</span>
                      </JellyButton>
                      <JellyButton
                        variant="glass"
                        onClick={handleClearBuyerPhoto}
                        className="h-9 w-full px-2.5 text-xs text-[#B42318] sm:w-auto sm:px-3"
                        title="Batalkan & hapus foto dari sesi"
                      >
                        <Trash2 className="h-3.5 w-3.5 shrink-0" />
                        <span>Batalkan</span>
                      </JellyButton>
                      <JellyButton
                        variant="primary"
                        onClick={handleDownloadTryOn}
                        className="h-9 w-full px-2.5 text-xs sm:w-auto sm:px-3.5"
                      >
                        <Download className="h-3.5 w-3.5 shrink-0" />
                        <span>Unduh</span>
                      </JellyButton>
                    </div>
                  </div>

                  {/* Live Gemini Vision Stylist & Tailoring Notes */}
                  {(tryOnResult.stylingAdvice || tryOnResult.fitNote) && (
                    <div className="liquid-glass p-4">
                      <div className="relative z-10">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#9C5525]">
                            <Sparkles className="h-3.5 w-3.5" />
                            Catatan Penjahit AI
                          </p>
                          {tryOnResult.modelUsed && (
                            <span className="jelly-badge-indigo font-mono-num rounded-full px-2.5 py-0.5 text-[10px] font-semibold">
                              {tryOnResult.modelUsed}
                            </span>
                          )}
                        </div>
                        {tryOnResult.stylingAdvice && (
                          <p className="mt-2.5 text-xs leading-relaxed text-[#1E1510]">
                            {tryOnResult.stylingAdvice}
                          </p>
                        )}
                        {tryOnResult.fitNote && (
                          <p className="mt-2 border-t border-[#E3D8CA]/70 pt-2 text-xs font-medium text-[#1E3A5F]">
                            Tips Potongan: {tryOnResult.fitNote}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : buyerPhoto ? (
                <div
                  className={`liquid-glass p-2 transition-all ${
                    isDraggingBuyer ? "ring-4 ring-[#1E3A5F]/20" : ""
                  }`}
                  onDragOver={handleBuyerDragOver}
                  onDragLeave={handleBuyerDragLeave}
                  onDrop={handleBuyerDrop}
                >
                  <div
                    className={`relative z-10 overflow-hidden rounded-[20px] border-2 bg-[#EEE5D8] transition-colors ${
                      isDraggingBuyer
                        ? "border-dashed border-[#1E3A5F]"
                        : "border-white/85"
                    }`}
                  >
                    <div className="relative flex max-h-[460px] w-full items-center justify-center bg-[#EEE5D8] sm:max-h-[520px]">
                      <img
                        src={buyerPhoto}
                        alt="Foto full-body pembeli"
                        className="max-h-[460px] w-full object-contain sm:max-h-[520px]"
                      />
                      {isDraggingBuyer && (
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1E3A5F]/75 p-4 text-center text-white backdrop-blur-xs">
                          <Upload className="h-7 w-7" />
                          <p className="text-sm font-semibold">
                            Lepaskan foto untuk mengganti foto badan
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Non-overlapping frosted preview footer bar */}
                    <div className="flex flex-col gap-2.5 border-t border-white/85 bg-white/85 px-3.5 py-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11px] font-medium text-[#5A4A3F]">
                        Foto siap dicoba · Seret foto baru ke sini untuk mengganti
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
                        <JellyButton
                          variant="glass"
                          onClick={() => tryOnInputRef.current?.click()}
                          className="h-9 w-full whitespace-nowrap px-2.5 text-[11px] sm:w-auto sm:px-3.5 sm:text-xs"
                        >
                          <Upload className="h-3.5 w-3.5 shrink-0" />
                          <span>Ganti Foto</span>
                        </JellyButton>
                        <JellyButton
                          variant="glass"
                          onClick={handleClearBuyerPhoto}
                          className="h-9 w-full whitespace-nowrap px-2.5 text-[11px] text-[#B42318] sm:w-auto sm:px-3.5 sm:text-xs"
                        >
                          <Trash2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Batalkan Foto</span>
                        </JellyButton>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={handleBuyerDragOver}
                  onDragLeave={handleBuyerDragLeave}
                  onDrop={handleBuyerDrop}
                  className={`liquid-glass flex min-h-[460px] w-full flex-col items-center justify-center p-5 text-center transition-all sm:aspect-[3/4] sm:p-6 ${
                    isDraggingBuyer ? "ring-4 ring-[#1E3A5F]/20" : ""
                  }`}
                >
                  <div
                    className={`relative z-10 flex w-full flex-col items-center gap-4 rounded-[20px] border-2 border-dashed p-4 transition-colors sm:p-5 ${
                      isDraggingBuyer
                        ? "border-[#1E3A5F] bg-[#EEF4FB]/85"
                        : "border-[#C7B6A2]/75 bg-white/35"
                    }`}
                  >
                    <div className="jelly-btn-primary flex h-14 w-14 items-center justify-center rounded-full text-white">
                      {isDraggingBuyer ? (
                        <Upload className="relative z-10 h-6 w-6" />
                      ) : (
                        <User className="relative z-10 h-7 w-7" />
                      )}
                    </div>
                    <div>
                      <h2 className="font-editorial text-xl font-semibold text-[#1E1510]">
                        {isDraggingBuyer
                          ? "Lepaskan Foto Badan di Sini"
                          : "Unggah Foto Badan Full-Body Anda"}
                      </h2>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5A4A3F]">
                        Seret &amp; lepas foto langsung ke sini, tempel (Ctrl+V), atau pilih file.
                        Berdiri menghadap kamera, 1 orang, pencahayaan terang.
                      </p>
                    </div>
                    <JellyButton
                      variant="primary"
                      onClick={() => tryOnInputRef.current?.click()}
                      className="min-h-[46px] w-full max-w-[260px] px-5 py-2.5 text-sm"
                    >
                      <Upload className="h-4 w-4 shrink-0" />
                      <span>Pilih / Ambil Foto Badan</span>
                    </JellyButton>

                    <div className="w-full border-t border-[#E3D8CA]/70 pt-4">
                      <p className="mb-2.5 text-[11px] font-semibold tracking-wide text-[#5A4A3F]">
                        Atau Uji Cepat 1-Klik Pakai Model Sampel Full-Body:
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {DEMO_MODELS.map((dm) => (
                          <motion.button
                            key={dm.id}
                            type="button"
                            whileHover={jellyPillProps.whileHover}
                            whileTap={jellyPillProps.whileTap}
                            transition={JELLY_SPRING}
                            onClick={() => handleLoadDemoModel(dm.path, dm.defaultModel)}
                            className="liquid-subcard flex min-w-0 cursor-pointer items-center gap-2 p-2 text-left sm:gap-2.5"
                          >
                            <img
                              src={dm.path}
                              alt={dm.label}
                              className="h-12 w-10 shrink-0 rounded-xl object-cover"
                            />
                            <span className="min-w-0 text-xs font-semibold leading-tight text-[#1E1510]">
                              {dm.label}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tryOnResult?.error && (
                <SystemAlertCard
                  code={tryOnResult.errorCode || "UNKNOWN_ERROR"}
                  customExplanation={tryOnResult.error}
                  actions={[
                    {
                      label: "Coba Lagi",
                      variant: "primary",
                      onClick: () => handleRunTryOn("auto"),
                      disabled: tryOnLoading || !buyerPhoto,
                    },
                    {
                      label: "Coba Engine Cadangan (IDM-VTON)",
                      onClick: () => handleRunTryOn("idm_vton"),
                      disabled: tryOnLoading || !buyerPhoto,
                    },
                    {
                      label: "Buka 3D 360° (0% AI)",
                      onClick: () => switchTab("3d"),
                    },
                  ]}
                />
              )}

              {tryOnResult?.image && tryOnResult.warningCode && (
                <SystemAlertCard
                  compact
                  code={tryOnResult.warningCode}
                  customTitle="Menampilkan Mode Cadangan Cepat (GPU Neural VTON Sedang Antre)"
                  actions={[
                    {
                      label: "Coba Engine VTON Lain (IDM-VTON)",
                      variant: "primary",
                      onClick: () => handleRunTryOn("idm_vton"),
                      disabled: tryOnLoading,
                    },
                    {
                      label: "Buka 3D 360° (Akurat 100%)",
                      onClick: () => switchTab("3d"),
                    },
                  ]}
                />
              )}
            </div>

            {/* RIGHT PANEL: CUT, FIT, MULTI-ANGLE, FABRIC COMBO & TRY-ON EXECUTION */}
            <div className="liquid-glass p-5 lg:col-span-6">
              <div className="relative z-10 space-y-5">
                {/* Dual Reference Strip: Input 2 (Raw Authentic Batik Cloth) + Input 3 (Live 3D Garment matching angle & fit!) */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="liquid-subcard flex items-center gap-3 p-2.5">
                    <img
                      src={fabric.texture_image_url}
                      alt={fabric.motif_name}
                      className="h-20 w-20 shrink-0 rounded-2xl border border-white/80 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold tracking-wide text-[#9C5525]">
                        Input 2 · Kain Asli
                      </p>
                      <p className="mt-0.5 truncate text-xs font-bold text-[#1E1510]">
                        {fabric.motif_name}
                      </p>
                      <p className="font-mono-num mt-0.5 text-[11px] text-[#5A4A3F]">
                        {fabric.length_cm}×{fabric.width_cm} cm
                      </p>
                      <p className="text-[11px] capitalize text-[#5A4A3F]">
                        Pewarna {fabric.dye_type}
                      </p>
                    </div>
                  </div>

                  <div className="liquid-subcard flex items-center gap-3 p-2.5">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/80">
                      <GarmentCanvas
                        ref={tryOnCanvasRef}
                        textureUrl={fabric.texture_image_url}
                        config={config}
                        hideShadows
                        interactive={false}
                        fixedPoseAngle={poseAngle}
                        className="rounded-2xl"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold tracking-wide text-[#1E3A5F]">
                        Input 3 · Pola 3D ({poseAngle === "front" ? "Depan" : poseAngle === "side" ? "Samping" : "Belakang"})
                      </p>
                      <p className="mt-0.5 truncate text-xs font-bold text-[#1E1510]">
                        {GARMENT_MODELS.find((m) => m.type === config.model_type)?.shortLabel}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5A4A3F]">
                        Fit: {fitStyle === "slim" ? "Slim (-5cm)" : fitStyle === "relaxed" ? "Relaxed (+15cm)" : "Regular"}
                      </p>
                      <p className="text-[11px] text-[#5A4A3F]">
                        {config.combo_solid_enabled ? "Kombinasi Polos" : config.sanggit_enabled ? "Full Batik · Sanggit" : "Full Batik"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Model Switcher when photo already loaded */}
                {buyerPhoto && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#5A4A3F]">Uji cepat model lain:</span>
                    <div className="flex gap-2">
                      {DEMO_MODELS.map((dm) => (
                        <JellyButton
                          key={dm.id}
                          variant="glass"
                          onClick={() => handleLoadDemoModel(dm.path, dm.defaultModel)}
                          className="h-8 px-3 text-xs"
                        >
                          {dm.id === "pria" ? "Model Pria" : "Model Wanita"}
                        </JellyButton>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4 Garment Cut Switcher */}
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    1. Pilih Potongan Baju (4 Model)
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    {GARMENT_MODELS.map((m) => {
                      const active = config.model_type === m.type;
                      return (
                        <motion.button
                          key={m.type}
                          type="button"
                          whileHover={jellyPillProps.whileHover}
                          whileTap={jellyPillProps.whileTap}
                          transition={JELLY_SPRING}
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              model_type: m.type as GarmentModelType,
                            }))
                          }
                          className={`flex h-11 items-center gap-2 rounded-full px-3.5 text-xs font-semibold ${
                            active ? "jelly-btn-primary" : "jelly-btn-glass text-[#1E1510]"
                          }`}
                        >
                          <span className="relative z-10 flex min-w-0 items-center gap-2">
                            <Shirt className="h-4 w-4 shrink-0" />
                            <span className="truncate">{m.shortLabel}</span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Fit Selector with Sliding Bubble (Synced to 3D Mesh + Neural VTON + Yardage Calculator!) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      2. Gaya Jatuh Potongan (Fit)
                    </p>
                    <span className="font-mono-num text-[11px] font-semibold text-[#1E3A5F]">
                      {fitStyle === "slim"
                        ? "Pas Badan (-5 cm kain)"
                        : fitStyle === "relaxed"
                          ? "Longgar (+15 cm kain)"
                          : "Standar Nyaman"}
                    </span>
                  </div>
                  <div className="mt-2">
                    <LiquidTabBar
                      layoutId="tryOnFitBubble"
                      fullWidth
                      activeId={fitStyle}
                      onChange={setFitStyle}
                      tabs={[
                        { id: "slim", label: "Slim Fit", mobileLabel: "Slim" },
                        { id: "regular", label: "Regular" },
                        { id: "relaxed", label: "Relaxed" },
                      ]}
                    />
                  </div>
                </div>

                {/* Multi-Angle Selector: Front / Side / Back */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      3. Sudut Foto Badan Anda
                    </p>
                    <span className="text-[11px] text-[#5A4A3F]">
                      Pola 3D otomatis berputar sesuai sudut
                    </span>
                  </div>
                  <div className="mt-2">
                    <LiquidTabBar
                      layoutId="tryOnAngleBubble"
                      fullWidth
                      activeId={poseAngle}
                      onChange={setPoseAngle}
                      tabs={[
                        { id: "front", label: "Tampak Depan", mobileLabel: "Depan" },
                        { id: "side", label: "Tampak Samping", mobileLabel: "Samping" },
                        { id: "back", label: "Tampak Belakang", mobileLabel: "Belakang" },
                      ]}
                    />
                  </div>
                </div>

                {/* Sanggit & Solid Combo Options */}
                <div className="space-y-2.5">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-[#1E1510]">
                          Pola Sanggit
                        </span>
                        <span className="text-[11px] text-[#5A4A3F]">Kancing depan simetris</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.sanggit_enabled}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, sanggit_enabled: e.target.checked }))
                        }
                        className="h-4 w-4 shrink-0 accent-[#1E3A5F]"
                      />
                    </label>

                    <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-[#1E1510]">
                          Kombinasi Polos
                        </span>
                        <span className="text-[11px] text-[#5A4A3F]">Lengan &amp; kerah polos</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.combo_solid_enabled}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, combo_solid_enabled: e.target.checked }))
                        }
                        className="h-4 w-4 shrink-0 accent-[#1E3A5F]"
                      />
                    </label>
                  </div>

                  {config.combo_solid_enabled && (
                    <div className="liquid-subcard flex flex-wrap gap-2 p-2.5">
                      {COMBO_SOLID_SWATCHES.map((s) => (
                        <button
                          key={s.hex}
                          type="button"
                          onClick={() =>
                            setConfig((p) => ({ ...p, combo_color_hex: s.hex }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                            config.combo_color_hex === s.hex
                              ? "border-[#1E3A5F] bg-white text-[#1E1510] shadow-sm"
                              : "border-white/70 bg-white/55 text-[#5A4A3F]"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: s.hex }}
                          />
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Primary CTA */}
                <JellyButton
                  variant="primary"
                  disabled={!buyerPhoto || tryOnLoading}
                  onClick={() => handleRunTryOn("auto")}
                  className="min-h-[48px] w-full py-2.5 text-sm"
                >
                  {tryOnLoading ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {tryOnLoading
                      ? "Memasangkan Batik Fotorealistik (~20–30 dtk)..."
                      : tryOnResult?.image
                        ? "Coba Ulang dengan Potongan / Sudut Baru"
                        : "Pakaikan Batik ke Foto Badan Saya"}
                  </span>
                </JellyButton>

                {/* Privacy & Honesty Notice (Rule 04) */}
                <div className="liquid-subcard space-y-2 p-3.5 text-xs leading-relaxed">
                  <p className="flex items-center gap-1.5 font-semibold text-[#1E3A5F]">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    Privasi Ephemeral (Rule 04)
                  </p>
                  <p className="text-[#5A4A3F]">
                    Foto badan Anda diproses sementara di memori server dan tidak pernah disimpan ke
                    database. Klik <strong>Batalkan Foto</strong> kapan saja.
                  </p>
                  <p className="flex items-start gap-1.5 border-t border-[#E3D8CA]/70 pt-2 text-[#713F12]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4690E]" />
                    <span>
                      {tryOnResult?.badge ||
                        "Full-Body AI Try-On mensimulasikan siluet dan kecocokan warna di tubuh; akurasi 100% guratan motif batik tulis tetap mengacu pada Pratinjau 3D 360°."}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BILINGUAL CRAFT STORY & AUTHENTICITY CARD */}
        {activeTab === "cerita" && (
          <div className="liquid-glass mx-auto max-w-2xl p-6">
            <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#9C5525]">
                    {lang === "id"
                      ? "Kartu Keaslian Batik Tulis"
                      : "Authentic Hand-Drawn Batik Card"}
                  </p>
                  <h2 className="font-editorial mt-0.5 text-2xl font-semibold text-[#1E1510]">
                    {fabric.motif_name}
                  </h2>
                </div>
                <span className="jelly-badge-sogan font-mono-num rounded-full px-3.5 py-1.5 text-sm font-semibold">
                  {formatRupiah(fabric.price_idr)}
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <div className="liquid-subcard p-3.5">
                  <p className="text-[11px] text-[#5A4A3F]">
                    {lang === "id" ? "Ukuran Riil Kain" : "Actual Dimensions"}
                  </p>
                  <p className="font-mono-num mt-0.5 text-sm font-semibold text-[#1E1510]">
                    {fabric.length_cm} × {fabric.width_cm} cm
                  </p>
                </div>
                <div className="liquid-subcard p-3.5">
                  <p className="text-[11px] text-[#5A4A3F]">
                    {lang === "id" ? "Pewarnaan" : "Dye Type"}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold capitalize text-[#1E1510]">
                    {lang === "id"
                      ? `Pewarna ${fabric.dye_type}`
                      : fabric.dye_type === "alam"
                        ? "Natural Plant Dye"
                        : "Synthetic Dye"}
                  </p>
                </div>
                <div className="liquid-subcard p-3.5">
                  <p className="text-[11px] text-[#5A4A3F]">
                    {lang === "id" ? "Sentra Perajin" : "Artisan Center"}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E1510]">{fabric.dusun}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1E1510]">
                {lang === "id" ? fabric.story_id : fabric.story_en}
              </p>

              <div className="liquid-subcard p-4">
                <p className="text-xs font-bold tracking-wide text-[#1E3A5F]">
                  {lang === "id"
                    ? "Kenapa Batik Tulis Berbeda dari Batik Printing Pabrik?"
                    : "Why Authentic Batik Tulis Differs from Factory Printed Cloth"}
                </p>
                <ul className="mt-2.5 space-y-2 text-xs text-[#5A4A3F]">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4C]" />
                    <span>
                      {lang === "id"
                        ? "Tembus kedua sisi kain karena memakai malam panas dengan canting, bukan cetak tinta permukaan."
                        : "Hot wax resists dye on both sides of the cloth—unlike surface-printed factory textiles."}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4C]" />
                    <span>
                      {lang === "id"
                        ? "Setiap lembar unik (hanya 1 potong) sehingga setiap pembelian menopang langsung perajin Wukirsari."
                        : "Each sheet is one-of-a-kind, directly supporting hand-batik artisans in Wukirsari."}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Extracted Palette */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#5A4A3F]">Palet Warna Kain:</span>
                {fabric.palette_hex.map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    className="h-6 w-6 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Frosted Conversion Dock */}
      <div className="liquid-dock-bottom fixed inset-x-0 bottom-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <div className="min-w-0">
            <p className="font-mono-num truncate text-[11px] text-[#5A4A3F] sm:text-xs">
              {fabric.length_cm}×{fabric.width_cm} cm · {fabric.code}
            </p>
            <p className="font-mono-num text-sm font-semibold text-[#1E1510] sm:text-base">
              {formatRupiah(fabric.price_idr)}
            </p>
          </div>
          <Link
            href={jahitHref}
            className="jelly-btn-sogan jelly-interactive inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold sm:h-12 sm:gap-2 sm:px-5 sm:text-sm"
          >
            <span className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2">
              <Scissors className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Cek Kain &amp; Jahit</span>
              <span className="hidden sm:inline">Cek Kecukupan Kain &amp; Pesan Jahit</span>
            </span>
          </Link>
        </div>
      </div>

      {/* Bouncy Liquid Glass QR Modal */}
      <LiquidModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        ariaLabel="QR Tag Galeri Fisik"
      >
        <div className="p-6 text-center">
          <div className="flex items-center justify-between gap-2">
            <span className="h-9 w-9 shrink-0" aria-hidden="true" />
            <p className="text-xs font-bold tracking-wide text-[#9C5525]">QR Tag Galeri Fisik</p>
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="jelly-btn-glass inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5A4A3F]"
              aria-label="Tutup modal QR"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <h3 className="font-editorial mt-1.5 text-xl font-semibold text-[#1E1510]">
            {fabric.motif_name}
          </h3>
          {qrImg && (
            <img
              src={qrImg}
              alt="QR Kain"
              className="mx-auto my-4 h-52 w-52 rounded-2xl border border-white bg-white p-2.5 shadow-sm"
            />
          )}
          <p className="text-xs leading-relaxed text-[#5A4A3F]">
            Scan QR ini dengan kamera HP di galeri untuk memutar baju 3D 360° tanpa instal
            aplikasi.
          </p>
        </div>
      </LiquidModal>
    </div>
  );
}
