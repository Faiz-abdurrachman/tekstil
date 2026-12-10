"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ChevronDown,
  Download,
  Loader2,
  QrCode,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { TopNav } from "@/components/TopNav";
import {
  BatikTumpalTrim,
  KawungCornerWatermark,
  ParangDiagonalWatermark,
} from "@/components/ui/BatikOrnaments";
import { JellyButton, LiquidModal, LiquidTabBar } from "@/components/ui/LiquidPrimitives";
import { SystemAlertCard } from "@/components/ui/SystemAlertCard";
import { compositeGarmentOnBody } from "@/core/body-composite";
import type { FabricItem, FitStyle, GarmentModelType, RekaConfig } from "@/core/types";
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
      <div className="flex h-full w-full items-center justify-center rounded-[20px] bg-[#EEE5D8] text-xs text-[#5A4A3F]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1E3A5F]" />
        Memuat baju 3D...
      </div>
    ),
  }
);

type DemoModelId = "pria" | "wanita";

const DEMO_MODELS: Array<{
  id: DemoModelId;
  label: string;
  path: string;
  defaultModel: GarmentModelType;
}> = [
  {
    id: "pria",
    label: "Contoh Pria",
    path: "/samples/model-pria.jpg",
    defaultModel: "kemeja_panjang",
  },
  {
    id: "wanita",
    label: "Contoh Wanita",
    path: "/samples/model-wanita.jpg",
    defaultModel: "tunik_dress",
  },
];

// Calibrated body landmarks for built-in full-body demo photos so even emergency
// offline/no-API 3D overlay aligns cleanly below the collarbone and matches real shoulder width.
const DEMO_MODEL_LANDMARKS: Record<
  DemoModelId,
  Parameters<typeof compositeGarmentOnBody>[0]["landmarks"]
> = {
  pria: {
    person_detected: true,
    detected_angle: "front",
    neck_base: [0.5, 0.278],
    shoulder_left: [0.358, 0.302],
    shoulder_right: [0.642, 0.302],
    hip_left: [0.39, 0.565],
    hip_right: [0.61, 0.565],
    torso_tilt_deg: 0,
    ambient_tint_hex: "#FFF8EE",
    styling_advice_id: "",
    fit_note_id: "",
  },
  wanita: {
    person_detected: true,
    detected_angle: "front",
    neck_base: [0.5, 0.326],
    shoulder_left: [0.382, 0.342],
    shoulder_right: [0.618, 0.342],
    hip_left: [0.4, 0.575],
    hip_right: [0.6, 0.575],
    torso_tilt_deg: 0,
    ambient_tint_hex: "#FFF8EE",
    styling_advice_id: "",
    fit_note_id: "",
  },
};

const GENERIC_FALLBACK_LANDMARKS: Parameters<typeof compositeGarmentOnBody>[0]["landmarks"] = {
  person_detected: true,
  detected_angle: "front",
  neck_base: [0.5, 0.28],
  shoulder_left: [0.38, 0.31],
  shoulder_right: [0.62, 0.31],
  hip_left: [0.4, 0.56],
  hip_right: [0.6, 0.56],
  torso_tilt_deg: 0,
  ambient_tint_hex: "#FFF8EE",
  styling_advice_id: "",
  fit_note_id: "",
};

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

  const [activeTab, setActiveTab] = useState<"3d" | "tryon">("3d");
  const [lang, setLang] = useState<"id" | "en">("id");
  const [autoRotate, setAutoRotate] = useState(false);
  const [showAdvanced3D, setShowAdvanced3D] = useState(false);

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrImg, setQrImg] = useState<string>("");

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

  // Try-On state
  const [buyerPhoto, setBuyerPhoto] = useState<string>("");
  const [activeDemoId, setActiveDemoId] = useState<DemoModelId | null>(null);
  const [isDraggingBuyer, setIsDraggingBuyer] = useState(false);
  const [last3DSnap, setLast3DSnap] = useState<string>("");
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [tryOnResult, setTryOnResult] = useState<{
    image?: string;
    mode?: string;
    notice?: string;
    badge?: string;
    modelUsed?: string;
    latencyMs?: number;
    warningCode?: SystemErrorCode;
    errorCode?: SystemErrorCode;
    error?: string;
  } | null>(null);

  const fitStyle: FitStyle = config.fit_style ?? "regular";
  const setFitStyle = (next: FitStyle) => setConfig((p) => ({ ...p, fit_style: next }));

  const jahitHref = useMemo(() => {
    const params = new URLSearchParams({
      model: config.model_type,
      fit: fitStyle,
      ox: String(config.uv_offset_x),
      oy: String(config.uv_offset_y),
      sc: String(config.uv_scale),
      sg: config.sanggit_enabled ? "1" : "0",
      cb: config.combo_solid_enabled ? "1" : "0",
      cc: config.combo_color_hex,
    });
    return `/jahit/${fabric.id}?${params.toString()}`;
  }, [config, fabric.id, fitStyle]);

  const switchTab = (next: "3d" | "tryon") => {
    if (activeTab === "3d" && next === "tryon") {
      const snap = canvasRef.current?.captureCurrent();
      if (snap) setLast3DSnap(snap);
    }
    setActiveTab(next);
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
        error: "Berkas harus berupa gambar JPG, PNG, atau WebP.",
      });
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, 1280, 0.86);
      setBuyerPhoto(compressed);
      setActiveDemoId(null);
      setTryOnResult(null);
    } catch {
      setTryOnResult({
        errorCode: "INVALID_PAYLOAD",
        error: "Foto tidak dapat dibaca. Coba pilih foto lain.",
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
    if (file) await processBuyerFile(file);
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

  const handleLoadDemoModel = async (
    demoId: DemoModelId,
    samplePath: string,
    suggestedCut: GarmentModelType
  ) => {
    try {
      const res = await fetch(samplePath);
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const blob = await res.blob();
      const dataUrl = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.readAsDataURL(blob);
      });
      setBuyerPhoto(dataUrl);
      setActiveDemoId(demoId);
      setConfig((p) => ({ ...p, model_type: suggestedCut }));
      setTryOnResult(null);
    } catch (err) {
      setTryOnResult({
        errorCode: classifyClientError(err),
        error: "Gagal memuat foto sampel.",
      });
    }
  };

  const handleClearBuyerPhoto = () => {
    setBuyerPhoto("");
    setActiveDemoId(null);
    setTryOnResult(null);
    if (tryOnInputRef.current) tryOnInputRef.current.value = "";
  };

  const handleDownloadTryOn = () => {
    if (!tryOnResult?.image) return;
    const a = document.createElement("a");
    a.href = tryOnResult.image;
    a.download = `SANGGIT-TryOn-${fabric.code}-${config.model_type}.png`;
    a.click();
  };

  const handleRunTryOn = async (preferredEngine: "auto" | "leffa" | "idm_vton" = "auto") => {
    if (!buyerPhoto) return;
    setTryOnLoading(true);
    setTryOnResult(null);

    const runLocalTryOnFallback = async (
      snapFallback: string | undefined,
      warningCode: SystemErrorCode
    ): Promise<boolean> => {
      const freshSnap =
        tryOnCanvasRef.current?.captureCurrent() ||
        canvasRef.current?.captureCurrent() ||
        snapFallback ||
        last3DSnap;
      if (!freshSnap) return false;
      const calibratedLandmarks = activeDemoId
        ? DEMO_MODEL_LANDMARKS[activeDemoId]
        : GENERIC_FALLBACK_LANDMARKS;
      const localComposite = await compositeGarmentOnBody({
        buyerPhotoUrl: buyerPhoto,
        transparentGarmentPng: freshSnap,
        landmarks: calibratedLandmarks,
        modelType: config.model_type,
        fitStyle,
      });
      setTryOnResult({
        image: localComposite,
        mode: "browser_local_fallback",
        modelUsed: "Pratinjau Cepat 3D (Cadangan)",
        warningCode,
      });
      return true;
    };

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
          pose_angle: "front",
          preferred_engine: preferredEngine,
          sanggit_enabled: config.sanggit_enabled,
          combo_solid_enabled: config.combo_solid_enabled,
          combo_color_hex: config.combo_color_hex,
          garment_snapshot_base64: transparentSnap,
          garment_studio_base64: studioSnap,
          buyer_photo_base64: buyerPhoto,
        }),
      });

      const rawText = await resp.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = null;
      }

      if (!data) {
        if (await runLocalTryOnFallback(transparentSnap, "AI_OVERLOADED")) return;
        setTryOnResult({
          errorCode: classifyClientError(null, resp.status),
          error: "Server AI sedang padat atau timeout. Klik Coba Lagi atau lihat di Baju 3D.",
        });
        return;
      }

      let finalImage: string | undefined =
        typeof data.result_image_data_url === "string" ? data.result_image_data_url : undefined;

      if (data.ok && data.mode === "vision_pose_3d_fitting" && data.landmarks) {
        const freshSnap =
          tryOnCanvasRef.current?.captureCurrent() || transparentSnap || last3DSnap;
        if (freshSnap) {
          const isGenericServerFallback =
            data.warning_code === "API_KEY_MISSING" ||
            (typeof data.model_used === "string" && data.model_used.startsWith("Overlay Cadangan"));
          const resolvedLandmarks =
            isGenericServerFallback && activeDemoId
              ? DEMO_MODEL_LANDMARKS[activeDemoId]
              : (data.landmarks as Parameters<typeof compositeGarmentOnBody>[0]["landmarks"]);
          finalImage = await compositeGarmentOnBody({
            buyerPhotoUrl: buyerPhoto,
            transparentGarmentPng: freshSnap,
            landmarks: resolvedLandmarks,
            modelType: config.model_type,
            fitStyle,
          });
        }
      }

      setTryOnResult({
        image: finalImage,
        mode: typeof data.mode === "string" ? data.mode : undefined,
        notice: typeof data.ephemeral_notice === "string" ? data.ephemeral_notice : undefined,
        badge: typeof data.transparency_badge === "string" ? data.transparency_badge : undefined,
        modelUsed: typeof data.model_used === "string" ? data.model_used : undefined,
        latencyMs: typeof data.latency_ms === "number" ? data.latency_ms : undefined,
        warningCode:
          typeof data.warning_code === "string"
            ? (data.warning_code as SystemErrorCode)
            : undefined,
        errorCode: data.ok
          ? undefined
          : ((typeof data.error_code === "string"
              ? data.error_code
              : classifyClientError(null, resp.status)) as SystemErrorCode),
        error: data.ok
          ? finalImage
            ? undefined
            : "Model 3D belum selesai dimuat. Tunggu sebentar lalu klik Coba Lagi."
          : typeof data.error_message === "string"
            ? data.error_message
            : "Try-On gagal diproses.",
      });
    } catch (err) {
      try {
        if (await runLocalTryOnFallback(undefined, classifyClientError(err))) return;
      } catch {
        // fall through to explicit error card
      }
      setTryOnResult({
        errorCode: classifyClientError(err),
        error: "Gagal menghubungi server Try-On. Pastikan koneksi internet aktif.",
      });
    } finally {
      setTryOnLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24">
      <TopNav />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6">
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="jelly-btn-glass jelly-interactive flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1E1510]"
              aria-label="Kembali ke galeri"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-editorial truncate text-xl font-semibold text-[#1E1510] sm:text-2xl">
                {fabric.motif_name}
              </h1>
              <p className="font-mono-num truncate text-xs text-[#5A4A3F]">
                {fabric.length_cm}×{fabric.width_cm} cm · {formatRupiah(fabric.price_idr)}
              </p>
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
            <JellyButton
              variant="glass"
              onClick={openQrModal}
              className="h-9 px-3 text-xs"
              title="Tampilkan QR Kain"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">QR</span>
            </JellyButton>
            <Link
              href={`/pasar/${fabric.id}`}
              className="jelly-btn-glass jelly-interactive inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#1E1510]"
              title="Buka Kit Jualan: caption & kartu siap-post"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Kit Jualan</span>
            </Link>
          </div>
        </div>

        {/* Clean 2-Tab Switcher */}
        <LiquidTabBar
          layoutId="rekaMainTab"
          fullWidth
          activeId={activeTab}
          onChange={switchTab}
          tabs={[
            {
              id: "3d",
              label: "Baju 3D 360°",
              mobileLabel: "Baju 3D",
              icon: <Shirt className="h-3.5 w-3.5" />,
            },
            {
              id: "tryon",
              label: "Coba di Badan (Try-On)",
              mobileLabel: "Try-On Badan",
              icon: <Sparkles className="h-3.5 w-3.5" />,
            },
          ]}
        />

        {/* TAB 1: KONSEP C — MOTIONSITES 3D HERITAGE STUDIO + CRAFT STORY */}
        {activeTab === "3d" && (
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-12">
              {/* 3D Studio Pedestal Viewport (Konsep C) */}
              <div className="liquid-glass relative flex flex-col overflow-hidden lg:col-span-7">
                <BatikTumpalTrim height={6} />
                <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
                <div className="atelier-pedestal relative h-[380px] w-full overflow-hidden rounded-[20px] sm:h-[450px]">
                  {/* Architectural Diagonal Parang Filigree Etching */}
                  <ParangDiagonalWatermark
                    className="absolute -right-8 -bottom-8 h-76 w-76"
                    opacity={0.145}
                  />

                  {/* Oversized Faint Archival Numeral (MotionSites / Konsep C) */}
                  <span
                    aria-hidden="true"
                    className="font-editorial pointer-events-none absolute top-3 left-5 select-none text-[92px] font-semibold leading-none text-[#8B4A1E]/[0.09] sm:text-[118px]"
                  >
                    01
                  </span>

                  {/* Live 3D Garment Canvas */}
                  <div className="relative z-[1] h-full w-full">
                    <GarmentCanvas
                      ref={canvasRef}
                      textureUrl={fabric.texture_image_url}
                      config={config}
                      autoRotate={autoRotate}
                      className="!bg-transparent"
                    />
                  </div>

                  {/* Top Studio Telemetry Badges */}
                  <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#FFFDF9]/92 px-3 py-1 font-mono-num text-[10px] font-semibold tracking-[0.08em] uppercase text-[#1D1612] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1E6B47]" />
                    Live 3D · 0% AI
                  </div>

                  <div className="absolute top-3.5 right-3.5 z-10 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      className={`inline-flex h-8 items-center rounded-full border px-3 text-[11px] font-semibold backdrop-blur-md transition-colors ${
                        autoRotate
                          ? "border-[#C5A059]/60 bg-[#1B3654] text-[#FAF6F0]"
                          : "border-[#C5A059]/40 bg-[#FFFDF9]/92 text-[#1D1612] hover:bg-white"
                      }`}
                    >
                      {autoRotate ? "Stop" : "Putar 360°"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoRotate(false);
                        canvasRef.current?.setPresetAngle("front");
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A059]/40 bg-[#FFFDF9]/92 text-[#1D1612] backdrop-blur-md hover:bg-white"
                      title="Reset arah depan"
                      aria-label="Reset arah depan"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Subtle bottom drag cue */}
                  <div className="pointer-events-none absolute right-3.5 bottom-3 z-10 rounded-full border border-[#C5A059]/30 bg-[#FFFDF9]/85 px-2.5 py-0.5 font-mono-num text-[10px] font-medium text-[#5C4E44] backdrop-blur-sm">
                    Geser untuk putar
                  </div>
                </div>

                {/* Canonical Garment Cut Dock directly under 3D Stage (Konsep C, zero duplication) */}
                <div className="relative z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#C5A059]/28 bg-[#FAF6F0]/90 p-2 sm:grid-cols-4">
                  {GARMENT_MODELS.map((m) => {
                    const active = config.model_type === m.type;
                    return (
                      <button
                        key={m.type}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            model_type: m.type as GarmentModelType,
                          }))
                        }
                        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-all ${
                          active
                            ? "bg-[#1B3654] text-[#FAF6F0] shadow-xs ring-1 ring-[#C5A059]/60"
                            : "border border-[#C5A059]/30 bg-[#FFFDF9] text-[#5C4E44] hover:border-[#8B4A1E]/55 hover:text-[#1D1612]"
                        }`}
                      >
                        <Shirt className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{m.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
                </div>
              </div>

              {/* Streamlined Atelier Specification Card (Zero duplicate model buttons) */}
              <div className="liquid-glass relative flex flex-col justify-between overflow-hidden p-5 sm:p-6 lg:col-span-5">
                <KawungCornerWatermark
                  className="absolute -right-8 -bottom-8 h-52 w-52"
                  opacity={0.18}
                />
                <div className="relative z-10 space-y-5">
                  <div className="border-b border-[#C5A059]/28 pb-3">
                    <p className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B4A1E]">
                      Spesifikasi Atelier · {fabric.code}
                    </p>
                    <h2 className="font-editorial mt-0.5 text-2xl font-semibold text-[#1D1612]">
                      Gaya &amp; <em className="font-medium italic text-[#8B4A1E]">Pola Jahit</em>
                    </h2>
                  </div>

                  {/* 1. Core Tailoring Toggles */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#5C4E44]">1. Gaya Jahit Batik</p>

                    <label className="liquid-subcard flex cursor-pointer items-center justify-between gap-3 px-3.5 py-3">
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-[#1E1510]">
                          Pola Sanggit (Simetri Kancing)
                        </span>
                        <span className="text-[11px] text-[#5A4A3F]">
                          Motif kiri-kanan menyambung rapi
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.sanggit_enabled}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, sanggit_enabled: e.target.checked }))
                        }
                        className="h-5 w-5 shrink-0 accent-[#1E3A5F]"
                      />
                    </label>

                    <div className="liquid-subcard px-3.5 py-3">
                      <label className="flex cursor-pointer items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="block text-xs font-semibold text-[#1E1510]">
                            Kombinasi Lengan &amp; Kerah Polos
                          </span>
                          <span className="text-[11px] text-[#5A4A3F]">
                            Hemat kain untuk ukuran besar
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={config.combo_solid_enabled}
                          onChange={(e) =>
                            setConfig((p) => ({ ...p, combo_solid_enabled: e.target.checked }))
                          }
                          className="h-5 w-5 shrink-0 accent-[#1E3A5F]"
                        />
                      </label>

                      {config.combo_solid_enabled && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#E3D8CA]/65 pt-2.5">
                          {COMBO_SOLID_SWATCHES.map((s) => (
                            <button
                              key={s.hex}
                              type="button"
                              onClick={() =>
                                setConfig((p) => ({ ...p, combo_color_hex: s.hex }))
                              }
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                                config.combo_color_hex === s.hex
                                  ? "border-[#1E3A5F] bg-white text-[#1E1510] shadow-xs"
                                  : "border-white/70 bg-white/55 text-[#5A4A3F]"
                              }`}
                            >
                              <span
                                className="h-3 w-3 rounded-full border border-black/15"
                                style={{ backgroundColor: s.hex }}
                              />
                              {s.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Collapsible Advanced Controls (Fit + Motif Position) */}
                  <div className="border-t border-[#C5A059]/28 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAdvanced3D((v) => !v)}
                      className="flex min-h-[38px] w-full items-center justify-between py-2 text-xs font-semibold text-[#5C4E44] hover:text-[#1D1612]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-[#8B4A1E]" />
                        2. Atur Detail (Fit &amp; Geser Motif)
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          showAdvanced3D ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showAdvanced3D && (
                      <div className="mt-3 space-y-3">
                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold text-[#5A4A3F]">
                            Potongan Badan (Fit)
                          </p>
                          <LiquidTabBar
                            layoutId="reka3dFitBubble"
                            fullWidth
                            activeId={fitStyle}
                            onChange={setFitStyle}
                            tabs={[
                              { id: "slim", label: "Slim" },
                              { id: "regular", label: "Regular" },
                              { id: "relaxed", label: "Relaxed" },
                            ]}
                          />
                        </div>

                        <div className="liquid-subcard space-y-2.5 p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#5A4A3F]">
                              Posisi &amp; Skala Motif
                            </span>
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
                              className="text-[11px] font-semibold text-[#9C5525] hover:underline"
                            >
                              Reset
                            </button>
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] text-[#5A4A3F]">
                              <span>Geser Kiri/Kanan</span>
                              <span className="font-mono-num">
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
                              className="h-1.5 w-full cursor-pointer"
                            />
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] text-[#5A4A3F]">
                              <span>Geser Atas/Bawah</span>
                              <span className="font-mono-num">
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
                              className="h-1.5 w-full cursor-pointer"
                            />
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] text-[#5A4A3F]">
                              <span>Skala Motif</span>
                              <span className="font-mono-num">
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
                              className="h-1.5 w-full cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Archival Provenance Craft Story Card */}
            <section className="liquid-glass p-5 sm:p-6">
              <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={fabric.texture_image_url}
                  alt={fabric.motif_name}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-[#C5A059]/45 object-cover shadow-xs"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8B4A1E]">
                      {lang === "id" ? "Cerita Kain Asli · Provenance" : "Authentic Craft Story"}
                    </span>
                    <span className="text-[11px] font-medium text-[#5C4E44]">
                      · {fabric.group_name} ({fabric.process_label})
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1D1612]">
                    {lang === "id" ? fabric.story_id : fabric.story_en}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: STREAMLINED FULL-BODY TRY-ON */}
        {activeTab === "tryon" && (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Hidden offscreen 3D studio renderer so Neural VTON always receives crisp 480x480 white-backdrop garment */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed -left-[9999px] top-0 h-[240px] w-[240px] opacity-0"
            >
              <GarmentCanvas
                ref={tryOnCanvasRef}
                textureUrl={fabric.texture_image_url}
                config={config}
                hideShadows
                interactive={false}
                fixedPoseAngle="front"
              />
            </div>

            <input
              ref={tryOnInputRef}
              type="file"
              accept="image/*"
              onChange={handleBuyerPhotoSelect}
              className="hidden"
            />

            {/* Left Column: Buyer Photo / Before-After Result */}
            <div className="space-y-3 lg:col-span-7">
              {tryOnResult?.image && buyerPhoto ? (
                <div className="space-y-3">
                  {/* Honest Engine Telemetry Strip directly above preview (never hidden below fold) */}
                  {tryOnResult.mode === "neural_vton" ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1E6B47]/30 bg-[#EEF7F2] px-3.5 py-2 text-xs text-[#164E34]">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="h-2 w-2 rounded-full bg-[#1E6B47]" />
                        {tryOnResult.modelUsed || "Neural VTON AI"}
                      </span>
                      <span className="font-mono-num text-[11px] opacity-85">
                        Simulasi lipatan kain fotorealistik
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C5A059]/60 bg-[#FDF6E8] px-3.5 py-2 text-xs text-[#713F12]">
                      <span className="font-semibold">
                        Mode Pratinjau Cepat 3D (Server GPU Neural sedang padat)
                      </span>
                      <button
                        type="button"
                        disabled={tryOnLoading}
                        onClick={() => handleRunTryOn("leffa")}
                        className="rounded-full bg-[#8B4A1E] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6B3714] disabled:opacity-50"
                      >
                        Coba Neural AI
                      </button>
                    </div>
                  )}

                  <div className="liquid-glass p-2">
                    <div className="relative z-10 overflow-hidden rounded-[20px]">
                      <BeforeAfterSlider
                        beforeSrc={buyerPhoto}
                        afterSrc={tryOnResult.image}
                        beforeLabel="Foto Asli"
                        afterLabel="Hasil Try-On"
                      />
                    </div>
                  </div>

                  <div className="liquid-subcard flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                    <span className="text-[#5A4A3F]">
                      Geser garis untuk membandingkan
                      {tryOnResult.latencyMs && (
                        <span className="font-mono-num ml-1.5 font-semibold text-[#1E1510]">
                          ({(tryOnResult.latencyMs / 1000).toFixed(1)} dtk)
                        </span>
                      )}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <JellyButton
                        variant="glass"
                        disabled={tryOnLoading}
                        onClick={() =>
                          handleRunTryOn(
                            /leffa/i.test(tryOnResult.modelUsed || "") ? "idm_vton" : "leffa"
                          )
                        }
                        className="h-8 px-3 text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Coba Engine Lain</span>
                      </JellyButton>
                      <JellyButton
                        variant="glass"
                        onClick={() => tryOnInputRef.current?.click()}
                        className="h-8 px-3 text-xs"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Ganti</span>
                      </JellyButton>
                      <JellyButton
                        variant="glass"
                        onClick={handleClearBuyerPhoto}
                        className="h-8 px-3 text-xs text-[#B42318]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </JellyButton>
                      <JellyButton
                        variant="primary"
                        onClick={handleDownloadTryOn}
                        className="h-8 px-3 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Unduh</span>
                      </JellyButton>
                    </div>
                  </div>
                </div>
              ) : buyerPhoto ? (
                <div
                  onDragOver={handleBuyerDragOver}
                  onDragLeave={handleBuyerDragLeave}
                  onDrop={handleBuyerDrop}
                  className={`liquid-glass p-2 transition-all ${
                    isDraggingBuyer ? "ring-4 ring-[#1E3A5F]/20" : ""
                  }`}
                >
                  <div className="relative z-10 overflow-hidden rounded-[20px] border border-white/85 bg-[#EEE5D8]">
                    <div className="flex max-h-[440px] w-full items-center justify-center">
                      <img
                        src={buyerPhoto}
                        alt="Foto badan Anda"
                        className="max-h-[440px] w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-white/85 bg-white/88 px-3.5 py-2.5">
                      <span className="text-xs font-medium text-[#5A4A3F]">Foto siap dicoba</span>
                      <div className="flex gap-2">
                        <JellyButton
                          variant="glass"
                          onClick={() => tryOnInputRef.current?.click()}
                          className="h-8 px-3 text-xs"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Ganti</span>
                        </JellyButton>
                        <JellyButton
                          variant="glass"
                          onClick={handleClearBuyerPhoto}
                          className="h-8 px-3 text-xs text-[#B42318]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Batalkan</span>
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
                  className={`liquid-glass flex min-h-[380px] flex-col items-center justify-center p-5 text-center transition-all ${
                    isDraggingBuyer ? "ring-4 ring-[#1E3A5F]/20" : ""
                  }`}
                >
                  <div className="relative z-10 flex w-full flex-col items-center gap-4 rounded-[20px] border-2 border-dashed border-[#C7B6A2] bg-white/45 p-6">
                    <div className="jelly-btn-primary flex h-12 w-12 items-center justify-center rounded-full text-white">
                      <User className="relative z-10 h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-editorial text-xl font-semibold text-[#1E1510]">
                        Unggah Foto Badan Anda
                      </h2>
                      <p className="mt-1 max-w-xs text-xs text-[#5A4A3F]">
                        Berdiri menghadap depan dengan pencahayaan terang. Foto tidak disimpan di
                        server.
                      </p>
                    </div>
                    <JellyButton
                      variant="primary"
                      onClick={() => tryOnInputRef.current?.click()}
                      className="min-h-[44px] px-5 text-xs"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Pilih Foto Badan</span>
                    </JellyButton>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-[#5C4E44]">
                      <span>Atau uji cepat:</span>
                      {DEMO_MODELS.map((dm) => (
                        <button
                          key={dm.id}
                          type="button"
                          onClick={() => handleLoadDemoModel(dm.id, dm.path, dm.defaultModel)}
                          className="rounded-full border border-[#C5A059]/45 bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#1B3654] transition-colors hover:border-[#1B3654]"
                        >
                          {dm.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Only surface alert card if real error or fallback happened */}
              {tryOnResult?.error && (
                <SystemAlertCard
                  compact
                  code={tryOnResult.errorCode ?? "UNKNOWN_ERROR"}
                  customExplanation={tryOnResult.error}
                  actions={[
                    {
                      label: "Coba Lagi",
                      variant: "primary",
                      onClick: () => handleRunTryOn("auto"),
                      disabled: tryOnLoading,
                    },
                    {
                      label: "Kembali ke Baju 3D",
                      onClick: () => switchTab("3d"),
                    },
                  ]}
                />
              )}

              {!tryOnResult?.error && tryOnResult?.warningCode && (
                <SystemAlertCard
                  compact
                  code={tryOnResult.warningCode}
                  customTitle="Server AI sedang padat — menampilkan pratinjau cepat"
                  actions={[
                    {
                      label: "Coba Ulang AI",
                      variant: "primary",
                      onClick: () => handleRunTryOn("leffa"),
                      disabled: tryOnLoading,
                    },
                    {
                      label: "Lihat Baju 3D (Akurat)",
                      onClick: () => switchTab("3d"),
                    },
                  ]}
                />
              )}
            </div>

            {/* Right Column: Clean 3-Part Action Panel */}
            <div className="liquid-glass relative flex flex-col justify-between overflow-hidden p-5 lg:col-span-5">
              <KawungCornerWatermark
                className="absolute -right-8 -bottom-8 h-52 w-52"
                opacity={0.18}
              />
              <div className="relative z-10 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#5A4A3F]">Pilih Model Baju</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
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
                          className={`flex h-11 items-center gap-2 rounded-full px-3 text-xs font-semibold ${
                            active ? "jelly-btn-primary" : "jelly-btn-glass text-[#1E1510]"
                          }`}
                        >
                          <span className="relative z-10 flex min-w-0 items-center gap-2">
                            <Shirt className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{m.shortLabel}</span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <JellyButton
                  variant="primary"
                  disabled={!buyerPhoto || tryOnLoading}
                  onClick={() => handleRunTryOn("auto")}
                  className="min-h-[48px] w-full text-sm"
                >
                  {tryOnLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Memasangkan Batik (±20–40 dtk)...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Pasangkan Batik ke Foto</span>
                    </>
                  )}
                </JellyButton>

                <div className="liquid-subcard flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[#5A4A3F]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4C]" />
                  <p>
                    <strong className="text-[#1E1510]">Privasi Terjaga:</strong> Foto Anda tidak
                    disimpan di server. Try-On bersifat simulasi gaya — cek akurasi motif 100% asli
                    di tab <strong className="text-[#1E1510]">Baju 3D 360°</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Clean Sticky Bottom CTA */}
      <div className="liquid-dock-bottom fixed inset-x-0 bottom-0 z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="min-w-0">
            <p className="font-mono-num truncate text-[11px] text-[#5A4A3F]">
              {fabric.length_cm}×{fabric.width_cm} cm
            </p>
            <p className="font-mono-num text-sm font-semibold text-[#1E1510]">
              {formatRupiah(fabric.price_idr)}
            </p>
          </div>
          <Link
            href={jahitHref}
            className="jelly-btn-sogan jelly-interactive inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 text-xs font-semibold sm:text-sm"
          >
            <span className="relative z-10 inline-flex items-center gap-2">
              <Scissors className="h-4 w-4 shrink-0" />
              <span>Cek Ukuran &amp; Pesan Jahit</span>
            </span>
          </Link>
        </div>
      </div>

      {/* QR Tag Modal */}
      <LiquidModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        ariaLabel="QR Tag Kain"
      >
        <div className="p-6 text-center">
          <div className="flex items-center justify-between">
            <span className="h-8 w-8" aria-hidden="true" />
            <p className="text-xs font-bold text-[#9C5525]">QR Label Kain</p>
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="jelly-btn-glass inline-flex h-8 w-8 items-center justify-center rounded-full text-[#5A4A3F]"
              aria-label="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <h3 className="font-editorial mt-1.5 text-lg font-semibold text-[#1E1510]">
            {fabric.motif_name}
          </h3>
          {qrImg && (
            <img
              src={qrImg}
              alt="QR Kain"
              className="mx-auto my-4 h-48 w-48 rounded-2xl border border-white bg-white p-2 shadow-xs"
            />
          )}
          <p className="text-xs text-[#5A4A3F]">
            Scan dari HP mana pun untuk langsung memutar baju 3D kain ini.
          </p>
        </div>
      </LiquidModal>
    </div>
  );
}
