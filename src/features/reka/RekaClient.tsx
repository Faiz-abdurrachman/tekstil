"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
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
import { compositeGarmentOnBody } from "@/core/body-composite";
import type { FabricItem, GarmentModelType, RekaConfig } from "@/core/types";
import { COMBO_SOLID_SWATCHES, GARMENT_MODELS } from "@/three/model-registry";
import type { GarmentCanvasHandle } from "@/three/GarmentCanvas";

const GarmentCanvas = dynamic(
  () => import("@/three/GarmentCanvas").then((m) => m.GarmentCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl bg-[#F1EAE0] text-sm text-[#635449]">
        <Loader2 className="h-6 w-6 animate-spin text-[#1E3A5F]" />
        Memuat model baju 3D...
      </div>
    ),
  }
);

const DEMO_MODELS = [
  { id: "pria", label: "Model Pria Full-Body", path: "/samples/model-pria.jpg", defaultModel: "kemeja_panjang" as GarmentModelType },
  { id: "wanita", label: "Model Wanita Full-Body", path: "/samples/model-wanita.jpg", defaultModel: "tunik_dress" as GarmentModelType },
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

  const [config, setConfig] = useState<RekaConfig>({
    model_type: fabric.recommended_models[0] ?? "kemeja_panjang",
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

  // Expert Ephemeral Full-Body Try-On state
  const [buyerPhoto, setBuyerPhoto] = useState<string>("");
  const [fitStyle, setFitStyle] = useState<"regular" | "slim" | "relaxed">("regular");
  const [last3DSnap, setLast3DSnap] = useState<string>("");
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [tryOnResult, setTryOnResult] = useState<{
    image?: string;
    mode?: "neural_image" | "vision_pose_3d_fitting";
    stylingAdvice?: string;
    fitNote?: string;
    notice?: string;
    badge?: string;
    modelUsed?: string;
    latencyMs?: number;
    error?: string;
  } | null>(null);

  const jahitHref = useMemo(() => {
    const params = new URLSearchParams({
      model: config.model_type,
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

  const openQrModal = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/reka/${fabric.id}?src=qr_gallery`
        : `/reka/${fabric.id}`;
    const dataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: { dark: "#241912", light: "#FFFFFF" },
    });
    setQrImg(dataUrl);
    setQrModalOpen(true);
  };

  const handleBuyerPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBuyerPhoto(reader.result);
        setTryOnResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadDemoModel = async (samplePath: string, suggestedCut: GarmentModelType) => {
    const res = await fetch(samplePath);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(blob);
    });
    setBuyerPhoto(dataUrl);
    setConfig((p) => ({ ...p, model_type: suggestedCut }));
    setTryOnResult(null);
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
    a.download = `REKA-KAIN-TryOn-${fabric.code}-${config.model_type}.png`;
    a.click();
  };

  const handleRunTryOn = async () => {
    if (!buyerPhoto) return;
    setTryOnLoading(true);
    setTryOnResult(null);
    try {
      // Wait two animation frames so any newly selected cut / Sanggit / Combo is rendered sharply
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      const snap =
        tryOnCanvasRef.current?.captureCurrent() ||
        canvasRef.current?.captureCurrent() ||
        last3DSnap ||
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
          sanggit_enabled: config.sanggit_enabled,
          combo_solid_enabled: config.combo_solid_enabled,
          combo_color_hex: config.combo_color_hex,
          garment_snapshot_base64: snap,
          buyer_photo_base64: buyerPhoto,
        }),
      });
      const data = await resp.json();

      let finalImage: string | undefined = data.result_image_data_url;

      // TIER 2: Live Gemini Vision Pose Landmarks + Transparent 3D Tailored Batik Fitting
      if (data.ok && data.mode === "vision_pose_3d_fitting" && data.landmarks) {
        const freshSnap =
          tryOnCanvasRef.current?.captureCurrent() || snap || last3DSnap;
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
        error: data.ok
          ? finalImage
            ? undefined
            : "Model 3D belum selesai dimuat. Tunggu 1 detik lalu klik coba lagi."
          : data.error_message,
      });
    } catch {
      setTryOnResult({
        error:
          "Gagal menghubungi layanan simulasi. Gunakan Pratinjau 3D 360° yang berjalan langsung di browser.",
      });
    } finally {
      setTryOnLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-24">
      <TopNav />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {/* Sub-header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3D8CA] bg-white text-[#241912] hover:bg-[#F1EAE0]"
              aria-label="Kembali ke galeri"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9C5525]">
                {fabric.group_name} · {fabric.dusun}
              </p>
              <h1 className="font-editorial text-xl font-semibold text-[#241912] sm:text-2xl">
                {fabric.motif_name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#E3D8CA] bg-white p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang("id")}
                className={`rounded-lg px-2.5 py-1.5 ${
                  lang === "id" ? "bg-[#1E3A5F] text-white" : "text-[#635449]"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-lg px-2.5 py-1.5 ${
                  lang === "en" ? "bg-[#1E3A5F] text-white" : "text-[#635449]"
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={openQrModal}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E3D8CA] bg-white px-3 text-xs font-semibold text-[#241912] hover:bg-[#F1EAE0]"
            >
              <QrCode className="h-4 w-4 text-[#9C5525]" />
              QR Galeri
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-[#E3D8CA] bg-white p-1.5">
          <button
            type="button"
            onClick={() => switchTab("3d")}
            className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === "3d"
                ? "bg-[#1E3A5F] text-white"
                : "text-[#635449] hover:bg-[#FAF7F2]"
            }`}
          >
            <Box className="h-4 w-4" />
            <span>3D 360° (Akurat)</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab("tryon")}
            className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === "tryon"
                ? "bg-[#1E3A5F] text-white"
                : "text-[#635449] hover:bg-[#FAF7F2]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Try-On Badan (AI)</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab("cerita")}
            className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === "cerita"
                ? "bg-[#1E3A5F] text-white"
                : "text-[#635449] hover:bg-[#FAF7F2]"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>{lang === "id" ? "Cerita Kain" : "Craft Story"}</span>
          </button>
        </div>

        {/* TAB 1: INTERACTIVE 3D STAGE + CONTROLS */}
        {activeTab === "3d" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* 3D Viewport */}
            <div className="lg:col-span-7">
              <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-[#E3D8CA] bg-[#F1EAE0] sm:h-[540px]">
                <GarmentCanvas
                  ref={canvasRef}
                  textureUrl={fabric.texture_image_url}
                  config={config}
                  autoRotate={autoRotate}
                />

                {/* Top-left honesty badge */}
                <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#FAF7F2]/92 px-3 py-1 text-[11px] font-semibold text-[#241912] shadow-sm">
                  Tekstur Asli {fabric.length_cm}×{fabric.width_cm} cm · 0% Halusinasi Motif
                </div>

                {/* Top-right viewport controls */}
                <div className="absolute right-3 top-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm transition-colors ${
                      autoRotate
                        ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                        : "border-[#E3D8CA] bg-white/95 text-[#241912] hover:bg-white"
                    }`}
                    title="Putar otomatis 360°"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => canvasRef.current?.resetView()}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3D8CA] bg-white/95 text-[#241912] shadow-sm hover:bg-white"
                    title="Reset sudut pandang"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                {/* Bottom hint */}
                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#241912]/75 px-3 py-1 text-[11px] font-medium text-[#FAF7F2]">
                  Geser untuk putar 360° · Cubit untuk zoom motif
                </div>
              </div>
            </div>

            {/* Control Panel */}
            <div className="space-y-5 rounded-2xl border border-[#E3D8CA] bg-white p-5 lg:col-span-5">
              {/* 4 Model Switcher */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  1. Pilih Model Baju (4 Model)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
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
                        className={`flex h-12 items-center gap-2 rounded-xl border px-3 text-left text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                            : "border-[#E3D8CA] bg-[#FAF7F2] text-[#241912] hover:bg-[#F1EAE0]"
                        }`}
                      >
                        <Shirt className="h-4 w-4 shrink-0" />
                        <span className="truncate">{m.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Motif Position & Scale Sliders */}
              <div className="space-y-3 border-t border-[#F1EAE0] pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#635449]">
                    2. Atur Letak Motif Sebelum Dipotong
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
                  <div className="flex justify-between text-xs text-[#635449]">
                    <span>Geser Kiri / Kanan</span>
                    <span className="font-semibold tabular-nums text-[#241912]">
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
                  <div className="flex justify-between text-xs text-[#635449]">
                    <span>Geser Atas / Bawah</span>
                    <span className="font-semibold tabular-nums text-[#241912]">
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
                  <div className="flex justify-between text-xs text-[#635449]">
                    <span>Skala Kepadatan Motif</span>
                    <span className="font-semibold tabular-nums text-[#241912]">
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
              <div className="space-y-3 border-t border-[#F1EAE0] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  3. Teknik Jahit & Kombinasi
                </p>

                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-3">
                  <div>
                    <span className="block text-sm font-semibold text-[#241912]">
                      Mode Sanggit (Simetri Kancing)
                    </span>
                    <span className="text-xs text-[#635449]">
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

                <div className="rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-3">
                  <label className="flex cursor-pointer items-start justify-between gap-3">
                    <div>
                      <span className="block text-sm font-semibold text-[#241912]">
                        Kombinasi Lengan & Kerah Polos
                      </span>
                      <span className="text-xs text-[#635449]">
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
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                            config.combo_color_hex === s.hex
                              ? "border-[#1E3A5F] bg-white text-[#241912] shadow-sm"
                              : "border-transparent bg-white/60 text-[#635449]"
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
                <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-[#E3D8CA] bg-white p-6 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#1E3A5F]" />
                  <div>
                    <p className="text-sm font-semibold text-[#241912]">
                      AI Sedang Memasangkan Batik ke Badan Anda...
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-[#635449]">
                      Menggabungkan foto tubuh, tekstur batik tulis asli, dan potongan{" "}
                      {GARMENT_MODELS.find((m) => m.type === config.model_type)?.labelId} (±6–12
                      detik).
                    </p>
                  </div>
                </div>
              ) : tryOnResult?.image && buyerPhoto ? (
                <div className="space-y-3">
                  <BeforeAfterSlider
                    beforeSrc={buyerPhoto}
                    afterSrc={tryOnResult.image}
                    beforeLabel="Foto Badan Asli"
                    afterLabel={`Pakai ${fabric.motif_name}`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E3D8CA] bg-white px-3.5 py-2.5 text-xs">
                    <span className="text-[#635449]">
                      Geser garis putih kiri-kanan untuk membandingkan.
                      {tryOnResult.latencyMs && (
                        <span className="ml-1.5 font-semibold text-[#241912] tabular-nums">
                          ({(tryOnResult.latencyMs / 1000).toFixed(1)} dtk)
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => tryOnInputRef.current?.click()}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E3D8CA] bg-[#FAF7F2] px-2.5 py-1.5 font-semibold text-[#241912] hover:bg-[#F1EAE0]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Ganti Foto
                      </button>
                      <button
                        type="button"
                        onClick={handleClearBuyerPhoto}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E3D8CA] bg-white px-2.5 py-1.5 font-semibold text-[#B42318] hover:bg-[#FEF3F2]"
                        title="Hapus foto dari sesi"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadTryOn}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3 py-1.5 font-semibold text-white hover:bg-[#162C49]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Unduh PNG
                      </button>
                    </div>
                  </div>

                  {/* Live Gemini Vision Stylist & Tailoring Notes */}
                  {(tryOnResult.stylingAdvice || tryOnResult.fitNote) && (
                    <div className="rounded-xl border border-[#D4C5B2] bg-[#FFFDF9] p-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#9C5525]">
                          <Sparkles className="h-3.5 w-3.5" />
                          Catatan Penjahit AI (Gemini Vision)
                        </p>
                        {tryOnResult.modelUsed && (
                          <span className="rounded-full bg-[#F1EAE0] px-2.5 py-0.5 text-[10px] font-semibold text-[#635449]">
                            {tryOnResult.modelUsed}
                          </span>
                        )}
                      </div>
                      {tryOnResult.stylingAdvice && (
                        <p className="mt-2 text-xs leading-relaxed text-[#241912]">
                          {tryOnResult.stylingAdvice}
                        </p>
                      )}
                      {tryOnResult.fitNote && (
                        <p className="mt-1.5 border-t border-[#F1EAE0] pt-1.5 text-xs font-medium text-[#1E3A5F]">
                          Tips Potongan: {tryOnResult.fitNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : buyerPhoto ? (
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#E3D8CA] bg-[#F1EAE0]">
                  <img
                    src={buyerPhoto}
                    alt="Foto full-body pembeli"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => tryOnInputRef.current?.click()}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#241912]/85 px-3.5 text-xs font-semibold text-white hover:bg-[#241912]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Ganti Foto
                    </button>
                    <button
                      type="button"
                      onClick={handleClearBuyerPhoto}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/95 px-3.5 text-xs font-semibold text-[#B42318] shadow-sm hover:bg-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Foto
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-[#D4C5B2] bg-white p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E3A5F] text-white">
                    <User className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="font-editorial text-xl font-semibold text-[#241912]">
                      Unggah Foto Badan Full-Body Anda
                    </h2>
                    <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#635449]">
                      Berdiri menghadap kamera, 1 orang, pencahayaan terang. Wajah, postur, celana,
                      dan latar ruangan Anda tetap dijaga asli.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => tryOnInputRef.current?.click()}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white hover:bg-[#162C49]"
                  >
                    <Upload className="h-4 w-4" />
                    Pilih / Ambil Foto Badan
                  </button>

                  <div className="w-full border-t border-[#F1EAE0] pt-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#635449]">
                      Atau Uji Cepat 1-Klik Pakai Model Sampel Full-Body:
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {DEMO_MODELS.map((dm) => (
                        <button
                          key={dm.id}
                          type="button"
                          onClick={() => handleLoadDemoModel(dm.path, dm.defaultModel)}
                          className="flex items-center gap-2 rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-2 text-left transition-colors hover:border-[#1E3A5F] hover:bg-[#F1EAE0]"
                        >
                          <img
                            src={dm.path}
                            alt={dm.label}
                            className="h-12 w-10 rounded-lg object-cover"
                          />
                          <span className="text-xs font-semibold text-[#241912]">{dm.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tryOnResult?.error && (
                <div className="rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] p-3.5 text-xs text-[#7A271A]">
                  {tryOnResult.error}
                </div>
              )}
            </div>

            {/* RIGHT PANEL: CUT, FIT, FABRIC COMBO & TRY-ON EXECUTION */}
            <div className="space-y-5 rounded-2xl border border-[#E3D8CA] bg-white p-5 lg:col-span-6">
              {/* Dual Reference Strip: Input 2 (Raw Authentic Batik Cloth) + Input 3 (Live Transparent 3D Garment) */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-2.5">
                  <img
                    src={fabric.texture_image_url}
                    alt={fabric.motif_name}
                    className="h-20 w-20 shrink-0 rounded-lg border border-[#E3D8CA] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#9C5525]">
                      Input 2 · Kain Asli
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-[#241912]">
                      {fabric.motif_name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#635449] tabular-nums">
                      {fabric.length_cm}×{fabric.width_cm} cm
                    </p>
                    <p className="text-[11px] capitalize text-[#635449]">
                      Pewarna {fabric.dye_type}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-2.5">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E3D8CA]">
                    <GarmentCanvas
                      ref={tryOnCanvasRef}
                      textureUrl={fabric.texture_image_url}
                      config={config}
                      hideShadows
                      interactive={false}
                      className="rounded-lg"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#1E3A5F]">
                      Input 3 · Pola 3D Live
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-[#241912]">
                      {GARMENT_MODELS.find((m) => m.type === config.model_type)?.shortLabel}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#635449]">
                      {config.sanggit_enabled ? "Sanggit Aktif" : "Non-Sanggit"}
                    </p>
                    <p className="text-[11px] text-[#635449]">
                      {config.combo_solid_enabled ? "Kombinasi Polos" : "Full Batik"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Model Switcher when photo already loaded */}
              {buyerPhoto && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#635449]">Uji cepat model lain:</span>
                  <div className="flex gap-2">
                    {DEMO_MODELS.map((dm) => (
                      <button
                        key={dm.id}
                        type="button"
                        onClick={() => handleLoadDemoModel(dm.path, dm.defaultModel)}
                        className="rounded-lg border border-[#E3D8CA] bg-[#FAF7F2] px-2.5 py-1 font-semibold text-[#241912] hover:bg-[#F1EAE0]"
                      >
                        {dm.id === "pria" ? "Model Pria" : "Model Wanita"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 4 Garment Cut Switcher */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  1. Pilih Potongan Baju (4 Model)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {GARMENT_MODELS.map((m) => {
                    const active = config.model_type === m.type;
                    return (
                      <button
                        key={m.type}
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            model_type: m.type as GarmentModelType,
                          }))
                        }
                        className={`flex h-11 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                            : "border-[#E3D8CA] bg-[#FAF7F2] text-[#241912] hover:bg-[#F1EAE0]"
                        }`}
                      >
                        <Shirt className="h-4 w-4 shrink-0" />
                        <span className="truncate">{m.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fit Selector */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  2. Gaya Jatuh Potongan (Fit)
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "regular", label: "Regular" },
                      { id: "slim", label: "Slim Fit" },
                      { id: "relaxed", label: "Relaxed" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFitStyle(f.id)}
                      className={`h-10 rounded-xl border text-xs font-semibold transition-colors ${
                        fitStyle === f.id
                          ? "border-[#9C5525] bg-[#9C5525] text-white"
                          : "border-[#E3D8CA] bg-[#FAF7F2] text-[#241912] hover:bg-[#F1EAE0]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sanggit & Solid Combo Options */}
              <div className="space-y-2.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] px-3 py-2.5">
                    <div>
                      <span className="block text-xs font-bold text-[#241912]">Pola Sanggit</span>
                      <span className="text-[11px] text-[#635449]">Kancing depan simetris</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.sanggit_enabled}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, sanggit_enabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#1E3A5F]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] px-3 py-2.5">
                    <div>
                      <span className="block text-xs font-bold text-[#241912]">Kombinasi Polos</span>
                      <span className="text-[11px] text-[#635449]">Lengan & kerah polos</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.combo_solid_enabled}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, combo_solid_enabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#1E3A5F]"
                    />
                  </label>
                </div>

                {config.combo_solid_enabled && (
                  <div className="flex flex-wrap gap-2 rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-2.5">
                    {COMBO_SOLID_SWATCHES.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({ ...p, combo_color_hex: s.hex }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          config.combo_color_hex === s.hex
                            ? "border-[#1E3A5F] bg-white text-[#241912] shadow-sm"
                            : "border-transparent bg-white/60 text-[#635449]"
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
              <button
                type="button"
                disabled={!buyerPhoto || tryOnLoading}
                onClick={handleRunTryOn}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#162C49] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tryOnLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {tryOnResult?.image
                  ? "Coba Ulang dengan Potongan / Opsi Baru"
                  : "Pakaikan Batik ke Foto Badan Saya"}
              </button>

              {/* Privacy & Honesty Notice (Rule 04) */}
              <div className="space-y-2 rounded-xl border border-[#1E3A5F]/20 bg-[#F4F7FA] p-3.5 text-xs leading-relaxed">
                <p className="flex items-center gap-1.5 font-semibold text-[#1E3A5F]">
                  <Lock className="h-3.5 w-3.5" />
                  Privasi Ephemeral (Rule 04)
                </p>
                <p className="text-[#635449]">
                  Foto badan Anda diproses sementara di memori server dan tidak pernah disimpan ke
                  database. Klik <strong>Hapus Foto</strong> kapan saja.
                </p>
                <p className="flex items-start gap-1.5 border-t border-[#1E3A5F]/10 pt-2 text-[#713F12]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4690E]" />
                  <span>
                    {tryOnResult?.badge ||
                      "Full-Body AI Try-On mensimulasikan siluet dan kecocokan warna di tubuh; akurasi 100% guratan motif batik tulis tetap mengacu pada Pratinjau 3D 360°."}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BILINGUAL CRAFT STORY & AUTHENTICITY CARD */}
        {activeTab === "cerita" && (
          <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-[#E3D8CA] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9C5525]">
                  {lang === "id" ? "Kartu Keaslian Batik Tulis" : "Authentic Hand-Drawn Batik Card"}
                </p>
                <h2 className="font-editorial mt-0.5 text-2xl font-semibold text-[#241912]">
                  {fabric.motif_name}
                </h2>
              </div>
              <span className="rounded-xl bg-[#F1EAE0] px-3 py-1.5 text-sm font-bold text-[#241912] tabular-nums">
                {formatRupiah(fabric.price_idr)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#FAF7F2] p-3.5">
                <p className="text-[11px] text-[#635449]">
                  {lang === "id" ? "Ukuran Riil Kain" : "Actual Dimensions"}
                </p>
                <p className="mt-0.5 text-sm font-bold tabular-nums text-[#241912]">
                  {fabric.length_cm} × {fabric.width_cm} cm
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-3.5">
                <p className="text-[11px] text-[#635449]">
                  {lang === "id" ? "Pewarnaan" : "Dye Type"}
                </p>
                <p className="mt-0.5 text-sm font-bold capitalize text-[#241912]">
                  {lang === "id"
                    ? `Pewarna ${fabric.dye_type}`
                    : fabric.dye_type === "alam"
                    ? "Natural Plant Dye"
                    : "Synthetic Dye"}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-3.5">
                <p className="text-[11px] text-[#635449]">
                  {lang === "id" ? "Sentra Perajin" : "Artisan Center"}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#241912]">{fabric.dusun}</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#241912]">
              {lang === "id" ? fabric.story_id : fabric.story_en}
            </p>

            <div className="rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#1E3A5F]">
                {lang === "id"
                  ? "Kenapa Batik Tulis Berbeda dari Batik Printing Pabrik?"
                  : "Why Authentic Batik Tulis Differs from Factory Printed Cloth"}
              </p>
              <ul className="mt-2.5 space-y-2 text-xs text-[#635449]">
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
              <span className="text-xs font-medium text-[#635449]">Palet Warna Kain:</span>
              {fabric.palette_hex.map((hex) => (
                <span
                  key={hex}
                  title={hex}
                  className="h-6 w-6 rounded-full border border-black/15"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Conversion CTA */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E3D8CA] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs text-[#635449] tabular-nums">
              {fabric.length_cm}×{fabric.width_cm} cm · {fabric.code}
            </p>
            <p className="text-base font-bold text-[#241912] tabular-nums">
              {formatRupiah(fabric.price_idr)}
            </p>
          </div>
          <Link
            href={jahitHref}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#9C5525] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#7F431B]"
          >
            <Scissors className="h-4 w-4" />
            <span>Cek Kecukupan Kain & Pesan Jahit</span>
          </Link>
        </div>
      </div>

      {/* Printable Gallery QR Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#635449] hover:bg-[#F1EAE0]"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9C5525]">
              QR Tag Galeri Fisik
            </p>
            <h3 className="font-editorial mt-1 text-xl font-semibold text-[#241912]">
              {fabric.motif_name}
            </h3>
            {qrImg && (
              <img
                src={qrImg}
                alt="QR Kain"
                className="mx-auto my-4 h-52 w-52 rounded-xl border border-[#E3D8CA] p-2"
              />
            )}
            <p className="text-xs text-[#635449]">
              Scan QR ini dengan kamera HP di galeri untuk memutar baju 3D 360° tanpa instal
              aplikasi.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
