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
  Info,
  Loader2,
  Lock,
  QrCode,
  RotateCcw,
  RotateCw,
  Scissors,
  Shirt,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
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

function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function RekaClient({ fabric }: { fabric: FabricItem }) {
  const canvasRef = useRef<GarmentCanvasHandle | null>(null);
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

  // Optional Ephemeral Try-On state
  const [buyerPhoto, setBuyerPhoto] = useState<string>("");
  const [tryOnLoading, setTryOnLoading] = useState(false);
  const [tryOnResult, setTryOnResult] = useState<{
    image?: string;
    notice?: string;
    badge?: string;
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

  const handleRunTryOn = async () => {
    if (!buyerPhoto) return;
    setTryOnLoading(true);
    try {
      const snap = canvasRef.current?.captureCurrent() || fabric.texture_image_url;
      const resp = await fetch("/api/try-on", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model_type: config.model_type,
          garment_snapshot_base64: snap,
          buyer_photo_base64: buyerPhoto,
        }),
      });
      const data = await resp.json();
      setTryOnResult({
        image: data.result_image_data_url,
        notice: data.ephemeral_notice,
        badge: data.transparency_badge,
        error: data.ok ? undefined : data.error_message,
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
            onClick={() => setActiveTab("3d")}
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
            onClick={() => setActiveTab("tryon")}
            className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === "tryon"
                ? "bg-[#1E3A5F] text-white"
                : "text-[#635449] hover:bg-[#FAF7F2]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Try-On (AI)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cerita")}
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

        {/* TAB 2: OPTIONAL EPHEMERAL AI VIRTUAL TRY-ON */}
        {activeTab === "tryon" && (
          <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-[#E3D8CA] bg-white p-5 sm:p-7">
            <div className="flex items-start gap-3 rounded-xl border border-[#1E3A5F]/20 bg-[#F4F7FA] p-4">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A5F]" />
              <div className="text-xs leading-relaxed text-[#241912]">
                <p className="font-semibold">Privasi & Kejujuran Simulasi AI</p>
                <p className="mt-0.5 text-[#635449]">
                  Foto Anda diproses sementara di memori dan tidak disimpan di server. Hasil Try-On
                  bersifat simulasi gaya dan warna kulit; akurasi detail guratan batik tulis tetap
                  mengacu pada Tab Pratinjau 3D 360°.
                </p>
              </div>
            </div>

            <input
              ref={tryOnInputRef}
              type="file"
              accept="image/*"
              onChange={handleBuyerPhotoSelect}
              className="hidden"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-4 text-center">
                <p className="mb-2 text-xs font-semibold text-[#635449]">1. Foto Badan Pembeli</p>
                {buyerPhoto ? (
                  <img
                    src={buyerPhoto}
                    alt="Foto pembeli sementara"
                    className="mx-auto h-64 w-full rounded-lg object-contain"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => tryOnInputRef.current?.click()}
                    className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#D4C5B2] bg-white text-xs font-medium text-[#635449] hover:border-[#1E3A5F]"
                  >
                    <Upload className="h-5 w-5 text-[#1E3A5F]" />
                    Pilih 1 Foto Setengah / Seluruh Badan
                  </button>
                )}
                {buyerPhoto && (
                  <button
                    type="button"
                    onClick={() => tryOnInputRef.current?.click()}
                    className="mt-2 text-xs font-semibold text-[#1E3A5F] hover:underline"
                  >
                    Ganti foto
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-4 text-center">
                <p className="mb-2 text-xs font-semibold text-[#635449]">2. Hasil Simulasi Gaya</p>
                {tryOnLoading ? (
                  <div className="flex h-64 flex-col items-center justify-center gap-2 text-xs text-[#635449]">
                    <Loader2 className="h-6 w-6 animate-spin text-[#1E3A5F]" />
                    Menyusun simulasi pakaian...
                  </div>
                ) : tryOnResult?.image ? (
                  <img
                    src={tryOnResult.image}
                    alt="Hasil simulasi Try-On"
                    className="mx-auto h-64 w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-lg bg-white p-4 text-xs text-[#635449]">
                    <Sparkles className="h-5 w-5 text-[#9C5525]" />
                    {tryOnResult?.error || "Unggah foto lalu klik tombol di bawah untuk mencoba."}
                  </div>
                )}
              </div>
            </div>

            {tryOnResult?.badge && (
              <p className="flex items-start gap-2 rounded-xl bg-[#FEF9EC] p-3 text-xs text-[#713F12]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                {tryOnResult.badge}
              </p>
            )}

            <button
              type="button"
              disabled={!buyerPhoto || tryOnLoading}
              onClick={handleRunTryOn}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] text-sm font-semibold text-white hover:bg-[#162C49] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              Jalankan Simulasi Try-On (Opsional)
            </button>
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
