"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { JellyButton, LiquidTabBar } from "@/components/ui/LiquidPrimitives";
import { SystemAlertCard } from "@/components/ui/SystemAlertCard";
import { dewarpFabricImageInBrowser } from "@/core/perspective-dewarp";
import type { DyeType, FabricAnalysisResponse, FabricItem } from "@/core/types";
import { SAMPLE_ARTISAN_GROUPS } from "@/data/sample-partners";
import { classifyClientError, type SystemErrorCode } from "@/lib/error-guide";
import { compressImageFileToDataUrl } from "@/lib/image-resize";
import { JELLY_SPRING, jellyPillProps } from "@/lib/jelly";

const DIMENSION_PRESETS = [
  { label: "225 × 115 cm (Standar)", length: 225, width: 115 },
  { label: "250 × 115 cm (Panjang)", length: 250, width: 115 },
  { label: "200 × 110 cm (Kain Pendek)", length: 200, width: 110 },
];

type Step = "input" | "rejected" | "review" | "published";

export default function UnggahPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<Step>("input");
  const [rawImageUrl, setRawImageUrl] = useState<string>("");
  const [dewarpedUrl, setDewarpedUrl] = useState<string>("");
  const [groupId, setGroupId] = useState<string>(SAMPLE_ARTISAN_GROUPS[0].id);
  const [lengthCm, setLengthCm] = useState<number>(225);
  const [widthCm, setWidthCm] = useState<number>(115);
  const [priceIdr, setPriceIdr] = useState<number>(750000);
  const [dyeType, setDyeType] = useState<DyeType>("alam");
  const [motifHint, setMotifHint] = useState<string>("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<{
    code: SystemErrorCode;
    message: string;
  } | null>(null);
  const [analysis, setAnalysis] = useState<FabricAnalysisResponse | null>(null);

  // Editable human-verified fields (Step 04 Thomas Tatag)
  const [verifiedMotifName, setVerifiedMotifName] = useState<string>("");
  const [verifiedStoryId, setVerifiedStoryId] = useState<string>("");
  const [verifiedStoryEn, setVerifiedStoryEn] = useState<string>("");

  // Published result
  const [publishedFabric, setPublishedFabric] = useState<FabricItem | null>(null);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [tgBotReady, setTgBotReady] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/telegram/status")
      .then((r) => r.json())
      .then((d) => setTgBotReady(Boolean(d.configured)))
      .catch(() => setTgBotReady(false));
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file, 1400, 0.86);
      setRawImageUrl(compressed);
    } catch {
      // ignore unreadable selection
    }
  };

  const handleUseDemoSample = async (samplePath: string, hint: string) => {
    const res = await fetch(samplePath);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(blob);
    });
    setRawImageUrl(dataUrl);
    setMotifHint(hint);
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
      const data: FabricAnalysisResponse = await resp.json();
      setAnalysis(data);

      if (!data.ok || !data.geometry || !data.curation) {
        setStep("rejected");
        return;
      }

      // Perform client-side 4-corner homography dewarp into clean 768x768 fabric texture
      const flatTex = await dewarpFabricImageInBrowser(
        rawImageUrl,
        data.geometry.corners_norm,
        768
      );
      setDewarpedUrl(flatTex);
      setVerifiedMotifName(
        data.curation.suggested_motif_name ||
          (motifHint.trim() ? motifHint.trim() : "Batik Tulis Wukirsari (Mohon Isi Nama Motif)")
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
            ? "Browser tidak bisa terhubung ke server backend saat menganalisis foto."
            : "Koneksi gagal saat menganalisis foto. Silakan klik Coba Lagi.",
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
          motif_name: verifiedMotifName.trim() || "Batik Tulis Wukirsari",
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
        width: 320,
        margin: 2,
        color: { dark: "#1E1510", light: "#FFFFFF" },
      });

      setPublishedFabric(data.fabric);
      setShareUrl(liveShareUrl);
      setQrDataUrl(qr);
      setStep("published");
    } catch (err) {
      setPublishError({
        code: classifyClientError(err),
        message: "Koneksi ke server backend terputus saat menerbitkan kain.",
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

  return (
    <div className="relative min-h-screen">
      <TopNav />

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="jelly-btn-glass jelly-interactive inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Galeri
          </Link>
          <span className="jelly-badge-sogan rounded-full px-3.5 py-1 text-xs font-semibold">
            {step === "input" && "Langkah 1 dari 2 · Foto Kain"}
            {step === "rejected" && "Perlu Foto Ulang"}
            {step === "review" && "Langkah 2 dari 2 · Pemeriksaan Warga"}
            {step === "published" && "Kain Terbit · Siap Cetak QR"}
          </span>
        </div>

        {/* STATE 1A: FAST STUDIO UPLOAD */}
        {step === "input" && (
          <form onSubmit={handleAnalyze} className="liquid-glass p-5 sm:p-7">
            <div className="relative z-10 space-y-6">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-[#1E1510] sm:text-[28px]">
                  Studio 10 Detik Galeri PBTG
                </h1>
                <p className="mt-1 text-sm text-[#5A4A3F]">
                  Unggah 1 foto kain batik dari HP. AI membantu memeriksa buram, meluruskan sudut
                  kain, dan menyusun kartu cerita bilingual.
                </p>
              </div>

              {/* Compact Telegram Bot Channel Strip */}
              <div className="liquid-subcard flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <div className="jelly-badge-indigo mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
                    <Send className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#1E1510]">
                      Atau Unggah Langsung dari Chat Bot Telegram Galeri
                    </p>
                    <p className="mt-0.5 text-[#5A4A3F]">
                      Kirim 1 foto kain (caption opsional:{" "}
                      <code className="font-mono-num rounded-md bg-white/85 px-1.5 py-0.5 text-[11px] text-[#1E1510]">
                        250x115 850rb alam Sido Mukti
                      </code>
                      ) → klik Setujui → terima QR & link 3D otomatis.
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                    tgBotReady ? "jelly-badge-mint" : "jelly-btn-glass text-[#5A4A3F]"
                  }`}
                >
                  {tgBotReady ? "Bot Telegram Aktif" : "Siap via .env.local"}
                </span>
              </div>

              {/* Photo Dropzone */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {rawImageUrl ? (
                  <div className="relative overflow-hidden rounded-[20px] border border-white/85 bg-[#EEE5D8]">
                    <img
                      src={rawImageUrl}
                      alt="Preview kain batik"
                      className="max-h-72 w-full object-contain"
                    />
                    <JellyButton
                      variant="dark"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-3 right-3 h-10 px-4 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Ganti Foto</span>
                    </JellyButton>
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.006, y: -1 }}
                    whileTap={{ scaleX: 1.015, scaleY: 0.985 }}
                    transition={JELLY_SPRING}
                    onClick={() => fileInputRef.current?.click()}
                    className="liquid-subcard flex w-full flex-col items-center justify-center gap-3 border-2 border-dashed border-[#C7B6A2] px-6 py-10 text-center transition-colors hover:border-[#1E3A5F]"
                  >
                    <div className="jelly-btn-primary flex h-13 w-13 items-center justify-center rounded-full text-white">
                      <Camera className="relative z-10 h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-[#1E1510]">
                      Ketuk untuk Ambil atau Pilih Foto Kain Batik
                    </p>
                    <p className="max-w-xs text-xs text-[#5A4A3F]">
                      Foto boleh agak miring di meja atau lantai—sistem akan membantu meluruskan
                      bidang kainnya.
                    </p>
                  </motion.button>
                )}

                {/* Quick sample buttons for rapid live demo */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#5A4A3F]">Atau uji cepat pakai sampel:</span>
                  <JellyButton
                    variant="glass"
                    onClick={() => handleUseDemoSample("/samples/wahyu-tumurun.jpg", "")}
                    className="h-8 px-3 text-xs"
                  >
                    Sampel Sogan
                  </JellyButton>
                  <JellyButton
                    variant="glass"
                    onClick={() =>
                      handleUseDemoSample("/samples/sido-mukti-indigo.jpg", "Sido Mukti Indigo")
                    }
                    className="h-8 px-3 text-xs"
                  >
                    Sampel Indigo
                  </JellyButton>
                </div>
              </div>

              {/* Group & Dimensions */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    Kelompok Galeri (Sampel)
                  </label>
                  <select
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-2xl border border-white/90 bg-white/75 px-3.5 text-sm font-medium text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                  >
                    {SAMPLE_ARTISAN_GROUPS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.display_name} ({g.dusun})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    Jenis Pewarna
                  </label>
                  <div className="mt-1.5">
                    <LiquidTabBar
                      layoutId="unggahDyeBubble"
                      fullWidth
                      activeId={dyeType}
                      onChange={setDyeType}
                      tabs={[
                        { id: "alam", label: "Pewarna Alam" },
                        { id: "sintetis", label: "Pewarna Sintetis" },
                      ]}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                  Ukuran Kain Lembaran (Preset Cepat)
                </label>
                <div className="mt-1.5 grid gap-2.5 sm:grid-cols-3">
                  {DIMENSION_PRESETS.map((p) => {
                    const active = lengthCm === p.length && widthCm === p.width;
                    return (
                      <motion.button
                        key={p.label}
                        type="button"
                        whileHover={jellyPillProps.whileHover}
                        whileTap={jellyPillProps.whileTap}
                        transition={JELLY_SPRING}
                        onClick={() => {
                          setLengthCm(p.length);
                          setWidthCm(p.width);
                        }}
                        className={`font-mono-num h-11 rounded-full px-3 text-xs font-semibold ${
                          active ? "jelly-btn-sogan" : "jelly-btn-glass text-[#1E1510]"
                        }`}
                      >
                        <span className="relative z-10">{p.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    Harga Kain (Rp)
                  </label>
                  <input
                    type="number"
                    min={50000}
                    step={25000}
                    value={priceIdr}
                    onChange={(e) => setPriceIdr(Number(e.target.value) || 0)}
                    className="font-mono-num mt-1.5 h-12 w-full rounded-2xl border border-white/90 bg-white/75 px-3.5 text-sm font-semibold text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    Nama Motif (Opsional — isi jika tahu pakem)
                  </label>
                  <input
                    type="text"
                    placeholder="Kosongkan bila ingin konfirmasi nanti"
                    value={motifHint}
                    onChange={(e) => setMotifHint(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-2xl border border-white/90 bg-white/75 px-3.5 text-sm text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>
              </div>

              <JellyButton
                type="submit"
                variant="primary"
                disabled={!rawImageUrl || isAnalyzing}
                className="h-13 w-full text-sm"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AI Sedang Memeriksa & Meluruskan Kain...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Proses Foto & Lanjut ke Layar Pemeriksaan</span>
                  </>
                )}
              </JellyButton>
            </div>
          </form>
        )}

        {/* STATE 1B: ACTIONABLE QUALITY REJECTION / API DIAGNOSTIC */}
        {step === "rejected" && analysis && (
          <SystemAlertCard
            code={
              analysis.error_code === "AI_RATE_LIMITED"
                ? "AI_QUOTA_EXCEEDED"
                : analysis.error_code || "INVALID_PAYLOAD"
            }
            customExplanation={analysis.message_id}
            customTips={analysis.tips_id}
            actions={[
              {
                label: "Unggah / Foto Ulang Sekarang",
                variant: "primary",
                onClick: () => setStep("input"),
              },
              {
                label: "Coba Analisis Ulang",
                onClick: () => {
                  setStep("input");
                  setTimeout(() => runAnalysis(), 50);
                },
                disabled: !rawImageUrl || isAnalyzing,
              },
              {
                label: "Pakai Sampel Sogan (Uji Cepat)",
                onClick: async () => {
                  await handleUseDemoSample("/samples/wahyu-tumurun-sogan.jpg", "");
                  setStep("input");
                },
              },
            ]}
          />
        )}

        {/* STATE 1C: MANDATORY HUMAN-IN-THE-LOOP REVIEW (Step 04 Thomas Tatag) */}
        {step === "review" && analysis?.geometry && analysis?.curation && (
          <div className="liquid-glass p-5 sm:p-7">
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                    Pemeriksaan & Kesepakatan Galeri
                  </h2>
                  <p className="mt-0.5 text-sm text-[#5A4A3F]">
                    Periksa hasil potongan tekstur dan nama motif sebelum QR diterbitkan ke pembeli.
                  </p>
                </div>
                {analysis.used_fallback && (
                  <span className="jelly-badge-amber rounded-full px-3 py-1 text-xs font-semibold">
                    Mode Sampel Lokal (GEMINI_API_KEY belum diisi)
                  </span>
                )}
              </div>

              {/* Side-by-Side Comparison: Raw with 4 corners vs Dewarped clean texture */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="liquid-subcard p-3">
                  <p className="mb-2 text-xs font-semibold text-[#5A4A3F]">
                    Foto Asli + 4 Sudut Deteksi AI
                  </p>
                  <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/80 bg-white">
                    <img
                      src={rawImageUrl}
                      alt="Foto asli"
                      className="h-full w-full object-contain"
                    />
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <polygon
                        points={analysis.geometry.corners_norm
                          .map(([x, y]) => `${x * 100},${y * 100}`)
                          .join(" ")}
                        fill="rgba(31, 122, 76, 0.14)"
                        stroke="#1F7A4C"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </div>

                <div className="liquid-subcard p-3">
                  <p className="mb-2 text-xs font-semibold text-[#1F7A4C]">
                    Tekstur Lurus Siap Pasang ke Baju 3D
                  </p>
                  <div className="aspect-square overflow-hidden rounded-2xl border border-white/80 bg-white">
                    <img
                      src={dewarpedUrl}
                      alt="Tekstur hasil dewarp"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Anti-Hallucination Pakem Confirmation Notice */}
              {analysis.curation.confirmation_notice_id && (
                <div className="jelly-badge-amber flex items-start gap-3 rounded-2xl p-4">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B4690E]" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold">Guardrail Anti-Halusinasi Pakem Batik</p>
                    <p className="mt-0.5">{analysis.curation.confirmation_notice_id}</p>
                  </div>
                </div>
              )}

              {/* Editable Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                    Nama Motif (Diverifikasi Pembatik / Admin)
                  </label>
                  <input
                    type="text"
                    value={verifiedMotifName}
                    onChange={(e) => setVerifiedMotifName(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-2xl border border-white/90 bg-white/80 px-3.5 text-sm font-semibold text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Kartu Cerita (Bahasa Indonesia)
                    </label>
                    <textarea
                      rows={4}
                      value={verifiedStoryId}
                      onChange={(e) => setVerifiedStoryId(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-white/90 bg-white/80 p-3 text-xs leading-relaxed text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold tracking-wide text-[#5A4A3F]">
                      Story Card (English — untuk Wisatawan)
                    </label>
                    <textarea
                      rows={4}
                      value={verifiedStoryEn}
                      onChange={(e) => setVerifiedStoryEn(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-white/90 bg-white/80 p-3 text-xs leading-relaxed text-[#1E1510] shadow-inner backdrop-blur-md focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                </div>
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
                      disabled: isPublishing,
                    },
                  ]}
                />
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <JellyButton
                  variant="glass"
                  onClick={() => setStep("input")}
                  className="h-12 px-5 text-sm"
                >
                  Kembali Ubah Foto
                </JellyButton>
                <JellyButton
                  variant="primary"
                  disabled={isPublishing}
                  onClick={handleApproveAndPublish}
                  className="h-12 flex-1 text-sm"
                >
                  {isPublishing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>Benar, Setujui & Terbitkan QR + Link WA</span>
                </JellyButton>
              </div>
            </div>
          </div>
        )}

        {/* STATE 1D: PUBLISHED + PRINTABLE GALLERY QR TAG */}
        {step === "published" && publishedFabric && (
          <div className="liquid-glass p-6 text-center sm:p-8">
            <div className="relative z-10 space-y-6">
              <div className="jelly-badge-mint mx-auto flex h-13 w-13 items-center justify-center rounded-full">
                <QrCode className="h-6 w-6" />
              </div>
              <div>
                <p className="font-mono-num text-xs font-bold tracking-wide text-[#1F7A4C]">
                  Kain Berhasil Diterbitkan · {publishedFabric.code}
                </p>
                <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#1E1510]">
                  {publishedFabric.motif_name}
                </h2>
                <p className="mt-1 text-sm text-[#5A4A3F]">
                  Tempelkan QR ini di gantungan kain galeri atau kirim tautannya lewat WhatsApp.
                </p>
              </div>

              {qrDataUrl && (
                <div className="liquid-subcard mx-auto inline-flex flex-col items-center p-5">
                  <img
                    src={qrDataUrl}
                    alt="QR Code Kain"
                    className="h-48 w-48 rounded-2xl bg-white p-2 shadow-sm"
                  />
                  <p className="mt-2.5 text-xs font-bold text-[#1E1510]">
                    SCAN UNTUK COBA BAJU 3D
                  </p>
                  <p className="font-mono-num text-[11px] text-[#5A4A3F]">
                    {publishedFabric.length_cm}×{publishedFabric.width_cm} cm ·{" "}
                    {publishedFabric.group_name}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <JellyButton
                  variant="glass"
                  onClick={handleCopyLink}
                  className="h-12 flex-1 text-sm"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-[#1F7A4C]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copied ? "Link Disalin!" : "Salin Link untuk WhatsApp"}</span>
                </JellyButton>
                <Link
                  href={`/reka/${publishedFabric.id}`}
                  className="jelly-btn-primary jelly-interactive inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold"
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
