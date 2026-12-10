"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { BatikTumpalTrim, KawungCornerWatermark } from "@/components/ui/BatikOrnaments";
import { JellyButton, LiquidTabBar } from "@/components/ui/LiquidPrimitives";
import { SystemAlertCard } from "@/components/ui/SystemAlertCard";
import { dewarpFabricImageInBrowser } from "@/core/perspective-dewarp";
import type { DyeType, FabricAnalysisResponse, FabricItem } from "@/core/types";
import { SAMPLE_ARTISAN_GROUPS } from "@/data/sample-partners";
import { saveClientFabric } from "@/lib/client-fabric-cache";
import { classifyClientError, type SystemErrorCode } from "@/lib/error-guide";
import { compressImageFileToDataUrl } from "@/lib/image-resize";

type SizePreset = "225" | "250" | "custom";
type Step = "input" | "rejected" | "review" | "published";

export default function UnggahPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<Step>("input");
  const [rawImageUrl, setRawImageUrl] = useState<string>("");
  const [rawFileName, setRawFileName] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [dewarpedUrl, setDewarpedUrl] = useState<string>("");

  const [sizePreset, setSizePreset] = useState<SizePreset>("250");
  const [lengthCm, setLengthCm] = useState<number>(250);
  const [widthCm, setWidthCm] = useState<number>(110);
  const [priceIdr, setPriceIdr] = useState<number>(1200000);
  const [dyeType, setDyeType] = useState<DyeType>("alam");

  // Advanced / optional fields folded cleanly behind disclosure
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [groupId, setGroupId] = useState<string>(SAMPLE_ARTISAN_GROUPS[0].id);
  const [motifHint, setMotifHint] = useState<string>("");
  const [tgBotReady, setTgBotReady] = useState<boolean>(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<{
    code: SystemErrorCode;
    message: string;
  } | null>(null);
  const [analysis, setAnalysis] = useState<FabricAnalysisResponse | null>(null);

  // Human-in-the-loop editable fields (Rule 04 & anti-hallucination pakem)
  const [verifiedMotifName, setVerifiedMotifName] = useState<string>("");
  const [verifiedStoryId, setVerifiedStoryId] = useState<string>("");
  const [verifiedStoryEn, setVerifiedStoryEn] = useState<string>("");
  const [showStoryEditor, setShowStoryEditor] = useState(false);

  // Published result
  const [publishedFabric, setPublishedFabric] = useState<FabricItem | null>(null);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/telegram/status")
      .then((r) => r.json())
      .then((d) => setTgBotReady(Boolean(d.configured)))
      .catch(() => setTgBotReady(false));
  }, []);

  const handleSizePresetChange = (preset: SizePreset) => {
    setSizePreset(preset);
    if (preset === "225") {
      setLengthCm(225);
      setWidthCm(110);
    } else if (preset === "250") {
      setLengthCm(250);
      setWidthCm(110);
    }
  };

  const processFabricFile = async (file: File) => {
    setDropError(null);
    if (!file.type.startsWith("image/")) {
      setDropError("Berkas harus berupa gambar (JPG, PNG, atau WebP).");
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file, 1400, 0.86);
      setRawImageUrl(compressed);
      setRawFileName(file.name || "Foto kain batik");
    } catch {
      setDropError("Gambar tidak dapat dibaca. Coba pilih foto lain.");
    }
  };

  useEffect(() => {
    if (step !== "input") return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) {
            e.preventDefault();
            processFabricFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [step]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFabricFile(file);
  };

  const handleClearPhoto = () => {
    setRawImageUrl("");
    setRawFileName("");
    setDewarpedUrl("");
    setDropError(null);
    setAnalysis(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFabricFile(file);
  };

  const handleUseDemoSample = async (samplePath: string, hint: string) => {
    setDropError(null);
    const res = await fetch(samplePath);
    if (!res.ok) {
      setDropError("Gagal memuat gambar sampel. Muat ulang halaman dan coba lagi.");
      return;
    }
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(blob);
    });
    setRawImageUrl(dataUrl);
    setRawFileName(hint ? `Sampel ${hint}` : "Sampel Batik");
    setMotifHint(hint);
  };

  const proceedWithManualFallback = async () => {
    if (!rawImageUrl) return;
    const defaultCorners: [
      [number, number],
      [number, number],
      [number, number],
      [number, number],
    ] = [
      [0.05, 0.05],
      [0.95, 0.05],
      [0.95, 0.95],
      [0.05, 0.95],
    ];
    const flatTex = await dewarpFabricImageInBrowser(rawImageUrl, defaultCorners, 768);
    const dyeLabel = dyeType === "alam" ? "pewarna alam" : "pewarna sintetis";
    const dyeLabelEn = dyeType === "alam" ? "natural dye" : "synthetic dye";
    const manualResp: FabricAnalysisResponse = {
      ok: true,
      prompt_version: "v2",
      used_fallback: true,
      geometry: { corners_norm: defaultCorners, recommended_tile_scale: 1.15 },
      curation: {
        detected_style: "batik_tulis_tradisional",
        suggested_motif_name: motifHint.trim() || null,
        motif_confidence: motifHint.trim() ? 0.9 : 0.6,
        motif_status: motifHint.trim() ? "confirmed" : "needs_artisan_confirmation",
        confirmation_notice_id: motifHint.trim()
          ? null
          : "Mohon isi atau konfirmasi nama motif asli bersama pengrajin.",
        palette_hex: ["#4A2E1B", "#D9C3A3", "#1E3A5F"],
        recommended_models: ["kemeja_panjang", "outer_modern"],
        story_id: `Kain batik tulis tangan berukuran ${lengthCm}×${widthCm} cm (${dyeLabel}). Siap dicoba dalam tampilan baju 3D 360° sebelum dipotong.`,
        story_en: `Hand-drawn batik tulis measuring ${lengthCm}×${widthCm} cm (${dyeLabelEn}). Ready for 360° 3D garment preview before cutting.`,
      },
    };
    setAnalysis(manualResp);
    setDewarpedUrl(flatTex);
    setVerifiedMotifName(motifHint.trim() || "Batik Tulis Giriloyo");
    setVerifiedStoryId(manualResp.curation!.story_id);
    setVerifiedStoryEn(manualResp.curation!.story_en);
    setStep("review");
  };

  const runAnalysis = async () => {
    if (!rawImageUrl) return;
    setIsAnalyzing(true);
    setPublishError(null);
    try {
      const resp = await fetch("/api/fabrics/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_base64: rawImageUrl,
          length_cm: lengthCm,
          width_cm: widthCm,
          price_idr: priceIdr,
          dye_type: dyeType,
          user_motif_hint: motifHint,
          prompt_version: "v2",
        }),
      });
      const rawText = await resp.text();
      let data: FabricAnalysisResponse;
      try {
        data = JSON.parse(rawText) as FabricAnalysisResponse;
      } catch {
        setAnalysis({
          ok: false,
          prompt_version: "v2",
          error_code: resp.status === 429 ? "AI_QUOTA_EXCEEDED" : "AI_OVERLOADED",
          message_id:
            "Server AI sedang padat atau timeout. Klik 'Lanjutkan Foto Ini (Tanpa AI Vision)' agar tetap bisa terbit!",
        });
        setStep("rejected");
        return;
      }
      setAnalysis(data);

      if (!data.ok || !data.geometry || !data.curation) {
        setStep("rejected");
        return;
      }

      const flatTex = await dewarpFabricImageInBrowser(
        rawImageUrl,
        data.geometry.corners_norm,
        768
      );
      setDewarpedUrl(flatTex);
      setVerifiedMotifName(
        data.curation.suggested_motif_name ||
          (motifHint.trim() ? motifHint.trim() : "Batik Tulis Giriloyo")
      );
      setVerifiedStoryId(data.curation.story_id);
      setVerifiedStoryEn(data.curation.story_en);
      setStep("review");
    } catch (err) {
      const code = classifyClientError(err);
      setAnalysis({
        ok: false,
        prompt_version: "v2",
        error_code: code === "BACKEND_UNREACHABLE" ? "BACKEND_UNREACHABLE" : "AI_OVERLOADED",
        message_id:
          code === "BACKEND_UNREACHABLE"
            ? "Tidak bisa terhubung ke server saat memeriksa foto."
            : "Koneksi gagal saat memeriksa foto. Klik Coba Lagi atau Lanjutkan Foto Ini.",
      });
      setStep("rejected");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAnalysis();
  };

  const handleApproveAndPublish = async () => {
    if (!analysis?.geometry || !analysis?.curation) return;
    setIsPublishing(true);
    setPublishError(null);
    try {
      const resp = await fetch("/api/fabrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group_id: groupId,
          motif_name: verifiedMotifName.trim() || "Batik Tulis Giriloyo",
          motif_status: "confirmed",
          ai_motif_confidence: analysis.curation.motif_confidence,
          length_cm: lengthCm,
          width_cm: widthCm,
          price_idr: priceIdr,
          dye_type: dyeType,
          original_image_data_url: rawImageUrl,
          texture_image_data_url: dewarpedUrl || rawImageUrl,
          corners_norm: analysis.geometry.corners_norm,
          palette_hex: analysis.curation.palette_hex,
          story_id: verifiedStoryId,
          story_en: verifiedStoryEn,
          recommended_models: analysis.curation.recommended_models,
        }),
      });
      const data = await resp.json();
      if (!data.ok || !data.fabric) {
        setPublishError({
          code: resp.status === 400 ? "INVALID_PAYLOAD" : "PUBLISH_FAILED",
          message: data.message_id || "Gagal menerbitkan kain. Periksa kembali isian.",
        });
        return;
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const liveShareUrl = `${origin}/reka/${data.fabric.id}`;
      const qr = await QRCode.toDataURL(`${liveShareUrl}?src=qr_gallery`, {
        width: 340,
        margin: 2,
        color: { dark: "#1E1510", light: "#FFFFFF" },
      });

      saveClientFabric(data.fabric);
      setPublishedFabric(data.fabric);
      setShareUrl(liveShareUrl);
      setQrDataUrl(qr);
      setStep("published");
    } catch (err) {
      setPublishError({
        code: classifyClientError(err),
        message: "Koneksi ke server terputus saat menerbitkan kain.",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !publishedFabric) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `QR-SANGGIT-${publishedFabric.code}.png`;
    a.click();
  };

  return (
    <div className="relative min-h-screen">
      <TopNav />

      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-9">
        <div className="mb-5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="jelly-btn-glass jelly-interactive inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Galeri
          </Link>
          <span className="text-xs font-semibold text-[#9C5525]">
            {step === "input" && "Langkah 1 dari 2"}
            {step === "rejected" && "Foto Perlu Diulang"}
            {step === "review" && "Langkah 2 dari 2 · Konfirmasi"}
            {step === "published" && "Selesai · Siap Scan"}
          </span>
        </div>

        {/* STEP 1: ULTRA-SIMPLE PHOTO + 3 CORE INPUTS */}
        {step === "input" && (
          <form onSubmit={handleAnalyze} className="liquid-glass relative overflow-hidden">
            <BatikTumpalTrim height={6} />
            <div className="relative space-y-5 p-5 sm:p-7">
            <KawungCornerWatermark
              className="absolute -right-6 -top-6 h-56 w-56"
              opacity={0.2}
            />
            <div className="relative z-10 space-y-5">
              <div>
                <p className="font-mono-num text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8B4A1E]">
                  Atelier Intake · Giriloyo
                </p>
                <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1D1612] sm:text-4xl">
                  Unggah Foto <em className="font-medium italic text-[#8B4A1E]">Kain Batik</em>
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[#5C4E44] sm:text-sm">
                  Cukup 1 foto kain — langsung jadi baju 3D, Kit Jualan, link WA, dan QR untuk rak galeri.
                </p>
              </div>

              {/* Photo Dropzone */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {rawImageUrl ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`overflow-hidden rounded-[20px] border bg-[#FFFDF9] transition-all ${
                      isDragging
                        ? "border-dashed border-[#1B3654] ring-4 ring-[#1B3654]/15"
                        : "border-[#C5A059]/45 shadow-xs"
                    }`}
                  >
                    <div className="relative flex max-h-[280px] w-full items-center justify-center bg-[#EFE6D8]">
                      <img
                        src={rawImageUrl}
                        alt="Pratinjau foto kain"
                        className="max-h-[280px] w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[#C5A059]/30 bg-[#FFFDF9] px-3.5 py-2.5">
                      <span className="truncate text-xs font-medium text-[#5C4E44]">
                        {rawFileName || "Foto siap diproses"}
                      </span>
                      <div className="flex shrink-0 gap-2">
                        <JellyButton
                          variant="glass"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-8 px-3 text-xs"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Ganti</span>
                        </JellyButton>
                        <JellyButton
                          variant="glass"
                          onClick={handleClearPhoto}
                          className="h-8 px-3 text-xs text-[#A9281D]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Batalkan</span>
                        </JellyButton>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`flex min-h-[195px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed p-5 text-center transition-all ${
                      isDragging
                        ? "border-[#1B3654] bg-[#EEF3F8]/80"
                        : "border-[#C5A059]/70 bg-[#FAF6F0]/80 hover:border-[#8B4A1E] hover:bg-[#FFFDF9]"
                    }`}
                  >
                    <div className="jelly-btn-primary flex h-12 w-12 items-center justify-center rounded-full text-white">
                      <Camera className="relative z-10 h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1D1612]">
                        {isDragging ? "Lepaskan Foto di Sini" : "Ambil / Pilih Foto Kain"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5C4E44]">
                        Atau seret foto ke kotak ini · JPG/PNG/WebP
                      </p>
                    </div>
                  </div>
                )}

                {dropError && (
                  <p className="mt-2 text-xs font-semibold text-[#A9281D]">{dropError}</p>
                )}

                {!rawImageUrl && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[#5C4E44]">
                    <span>Belum ada foto? Uji cepat:</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleUseDemoSample("/samples/wahyu-tumurun.jpg", "Wahyu Tumurun")
                      }
                      className="rounded-full border border-[#C5A059]/45 bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#8B4A1E] transition-colors hover:border-[#8B4A1E]"
                    >
                      Sampel Sogan
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUseDemoSample("/samples/sido-mukti-indigo.jpg", "Sido Mukti Indigo")
                      }
                      className="rounded-full border border-[#C5A059]/45 bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#1B3654] transition-colors hover:border-[#1B3654]"
                    >
                      Sampel Indigo
                    </button>
                  </div>
                )}
              </div>

              {/* CORE INPUT 1: Ukuran Kain (Quick Presets) */}
              <div>
                <label className="block text-xs font-semibold text-[#5C4E44]">
                  1. Ukuran Kain
                </label>
                <div className="mt-2">
                  <LiquidTabBar
                    layoutId="unggahSizePreset"
                    fullWidth
                    activeId={sizePreset}
                    onChange={handleSizePresetChange}
                    tabs={[
                      { id: "225", label: "225 × 110 cm", mobileLabel: "225 cm" },
                      { id: "250", label: "250 × 110 cm", mobileLabel: "250 cm" },
                      { id: "custom", label: "Ukuran Lain", mobileLabel: "Lainnya" },
                    ]}
                  />
                </div>
                {sizePreset === "custom" && (
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] text-[#5C4E44]">Panjang (cm)</span>
                      <input
                        type="number"
                        min={120}
                        max={400}
                        value={lengthCm}
                        onChange={(e) => setLengthCm(Number(e.target.value) || 225)}
                        className="font-mono-num mt-1 h-11 w-full rounded-2xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-sm font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-[#5C4E44]">Lebar (cm)</span>
                      <input
                        type="number"
                        min={80}
                        max={160}
                        value={widthCm}
                        onChange={(e) => setWidthCm(Number(e.target.value) || 110)}
                        className="font-mono-num mt-1 h-11 w-full rounded-2xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3 text-sm font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* CORE INPUT 2 & 3: Harga + Pewarna */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#5C4E44]">
                    2. Harga Kain (Rp)
                  </label>
                  <input
                    type="number"
                    step={25000}
                    min={50000}
                    value={priceIdr}
                    onChange={(e) => setPriceIdr(Number(e.target.value) || 500000)}
                    className="font-mono-num mt-1.5 h-11 w-full rounded-2xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3.5 text-sm font-semibold text-[#1D1612] focus:border-[#1B3654] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C4E44]">
                    3. Jenis Pewarna
                  </label>
                  <div className="mt-1.5">
                    <LiquidTabBar
                      layoutId="unggahDyeBubble"
                      fullWidth
                      activeId={dyeType}
                      onChange={setDyeType}
                      tabs={[
                        { id: "alam", label: "Alam" },
                        { id: "sintetis", label: "Sintetis" },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* Collapsible Optional Settings */}
              <div className="border-t border-[#C5A059]/28 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="flex min-h-[38px] w-full items-center justify-between py-2 text-left text-xs font-semibold text-[#5C4E44] hover:text-[#1D1612]"
                >
                  <span>Opsi Tambahan (Nama Motif, Kelompok &amp; Bot Telegram)</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                  />
                </button>

                {showAdvanced && (
                  <div className="mt-3 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5A4A3F]">
                          Nama Motif (Opsional)
                        </label>
                        <input
                          type="text"
                          value={motifHint}
                          onChange={(e) => setMotifHint(e.target.value)}
                          placeholder="Misal: Sido Mukti Sogan"
                          className="mt-1 h-10 w-full rounded-xl border border-white/90 bg-white/80 px-3 text-xs text-[#1E1510] focus:border-[#1E3A5F] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5A4A3F]">
                          Kelompok Galeri
                        </label>
                        <select
                          value={groupId}
                          onChange={(e) => setGroupId(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-white/90 bg-white/80 px-3 text-xs text-[#1E1510] focus:border-[#1E3A5F] focus:outline-none"
                        >
                          {SAMPLE_ARTISAN_GROUPS.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.display_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="liquid-subcard flex items-center justify-between gap-2 px-3 py-2 text-[11px] text-[#5A4A3F]">
                      <span className="inline-flex items-center gap-1.5">
                        <Send className="h-3.5 w-3.5 text-[#1E3A5F]" />
                        Jalur alternatif: kirim foto kain langsung ke Bot Telegram Galeri.
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-semibold ${
                          tgBotReady ? "jelly-badge-mint" : "jelly-badge-sogan"
                        }`}
                      >
                        {tgBotReady ? "Aktif" : "Siap"}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <JellyButton
                type="submit"
                variant="primary"
                disabled={!rawImageUrl || isAnalyzing}
                className="min-h-[48px] w-full text-sm"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memeriksa &amp; Merapikan Foto...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Periksa Foto &amp; Lanjut</span>
                  </>
                )}
              </JellyButton>
            </div>
            </div>
          </form>
        )}

        {/* REJECTED PHOTO GUARDRAIL */}
        {step === "rejected" && analysis && (
          <div className="space-y-4">
            <SystemAlertCard
              code={analysis.error_code ?? "INVALID_PAYLOAD"}
              customExplanation={analysis.message_id}
              actions={[
                {
                  label: "Coba Lagi",
                  variant: "primary",
                  onClick: () => runAnalysis(),
                  disabled: isAnalyzing,
                },
                ...(analysis.error_code &&
                !["BLURRY_IMAGE", "TOO_DARK", "NOT_A_FABRIC", "INVALID_PAYLOAD"].includes(
                  analysis.error_code
                )
                  ? [
                      {
                        label: "Lanjutkan Foto Ini (Tanpa AI)",
                        onClick: () => void proceedWithManualFallback(),
                      },
                    ]
                  : []),
                {
                  label: "Ganti Foto Kain",
                  onClick: () => setStep("input"),
                },
                {
                  label: "Pakai Sampel Sogan",
                  onClick: async () => {
                    await handleUseDemoSample("/samples/wahyu-tumurun.jpg", "Wahyu Tumurun");
                    setStep("input");
                  },
                },
              ]}
            />
          </div>
        )}

        {/* STEP 2: SIMPLE HUMAN APPROVAL (ANTI-HALLUCINATION PAKEM) */}
        {step === "review" && analysis?.curation && (
          <div className="liquid-glass space-y-5 p-5 sm:p-7">
            <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                  Periksa Sebelum Terbit
                </h2>
                <span className="jelly-badge-mint inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Foto Siap 3D
                </span>
              </div>

              {/* Clean Preview */}
              <div className="grid grid-cols-2 gap-3">
                <div className="liquid-subcard p-2">
                  <p className="mb-1 text-[11px] font-medium text-[#5A4A3F]">Foto Asli</p>
                  <img
                    src={rawImageUrl}
                    alt="Foto asli"
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                </div>
                <div className="liquid-subcard p-2">
                  <p className="mb-1 text-[11px] font-semibold text-[#1F7A4C]">
                    Tekstur 3D Rapi
                  </p>
                  <img
                    src={dewarpedUrl || rawImageUrl}
                    alt="Tekstur 3D"
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                </div>
              </div>

              {/* Motif Name Confirmation (Guardrail) */}
              <div>
                <label className="block text-xs font-semibold text-[#5A4A3F]">
                  Nama Motif (Konfirmasi Pengrajin)
                </label>
                {analysis.curation.motif_status === "needs_artisan_confirmation" && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#9C5525]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    AI tidak menebak nama pakem keraton — silakan isi/koreksi nama motif aslinya.
                  </p>
                )}
                <input
                  type="text"
                  value={verifiedMotifName}
                  onChange={(e) => setVerifiedMotifName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-2xl border border-white/90 bg-white/85 px-3.5 text-sm font-semibold text-[#1E1510] focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>

              {/* Collapsible Story Editor (Auto-filled ID & EN) */}
              <div className="liquid-subcard p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1E1510]">
                    Kartu Cerita Otomatis (Indonesia &amp; English)
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowStoryEditor((v) => !v)}
                    className="text-xs font-semibold text-[#1E3A5F] hover:underline"
                  >
                    {showStoryEditor ? "Sembunyikan" : "Ubah Teks"}
                  </button>
                </div>
                {!showStoryEditor ? (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5A4A3F]">
                    {verifiedStoryId}
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    <div>
                      <span className="text-[11px] font-semibold text-[#5A4A3F]">Indonesia</span>
                      <textarea
                        rows={3}
                        value={verifiedStoryId}
                        onChange={(e) => setVerifiedStoryId(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/90 bg-white/85 p-2.5 text-xs text-[#1E1510] focus:border-[#1E3A5F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-[#5A4A3F]">English</span>
                      <textarea
                        rows={3}
                        value={verifiedStoryEn}
                        onChange={(e) => setVerifiedStoryEn(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/90 bg-white/85 p-2.5 text-xs text-[#1E1510] focus:border-[#1E3A5F] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {publishError && (
                <SystemAlertCard
                  compact
                  code={publishError.code}
                  customExplanation={publishError.message}
                  actions={[
                    {
                      label: "Coba Terbitkan Ulang",
                      variant: "primary",
                      onClick: handleApproveAndPublish,
                    },
                  ]}
                />
              )}

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                <JellyButton
                  variant="glass"
                  onClick={() => setStep("input")}
                  className="min-h-[46px] sm:w-auto"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Ganti Foto</span>
                </JellyButton>
                <JellyButton
                  variant="primary"
                  disabled={isPublishing}
                  onClick={handleApproveAndPublish}
                  className="min-h-[46px] flex-1 text-sm"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Menyimpan &amp; Membuat QR...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Setujui &amp; Buat QR 3D</span>
                    </>
                  )}
                </JellyButton>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PUBLISHED QR & SHARE LINK */}
        {step === "published" && publishedFabric && (
          <div className="liquid-glass space-y-5 p-6 text-center sm:p-8">
            <div className="relative z-10 space-y-5">
              <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3.5 py-1 text-xs font-semibold text-[#1F7A4C]">
                <CheckCircle2 className="h-4 w-4" />
                Kain Siap Dicoba di HP Mana Pun
              </div>

              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                  {publishedFabric.motif_name}
                </h2>
                <p className="font-mono-num mt-1 text-xs text-[#5A4A3F]">
                  {publishedFabric.length_cm}×{publishedFabric.width_cm} cm · {publishedFabric.code}
                </p>
              </div>

              {qrDataUrl && (
                <div className="mx-auto inline-block rounded-3xl border border-white bg-white p-3.5 shadow-sm">
                  <img
                    src={qrDataUrl}
                    alt="QR Code Kain"
                    className="h-52 w-52 sm:h-56 sm:w-56"
                  />
                </div>
              )}

              <p className="mx-auto max-w-sm text-xs leading-relaxed text-[#5A4A3F]">
                Tempel QR ini di rak Gazebo untuk tamu offline, atau kirim tautannya ke pembeli WA.
              </p>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <JellyButton
                  variant="glass"
                  onClick={handleDownloadQr}
                  className="min-h-[44px] w-full text-xs"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh Gambar QR</span>
                </JellyButton>
                <JellyButton
                  variant="glass"
                  onClick={handleCopyLink}
                  className="min-h-[44px] w-full text-xs"
                >
                  {copied ? <Check className="h-4 w-4 text-[#1F7A4C]" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "Link Tersalin!" : "Salin Link untuk WA"}</span>
                </JellyButton>
              </div>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <Link
                  href={`/reka/${publishedFabric.id}`}
                  className="jelly-btn-primary jelly-interactive inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
                >
                  <span className="relative z-10 inline-flex items-center gap-2">
                    Buka Pratinjau Baju 3D
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
