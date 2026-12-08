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
import { dewarpFabricImageInBrowser } from "@/core/perspective-dewarp";
import type { DyeType, FabricAnalysisResponse, FabricItem } from "@/core/types";
import { SAMPLE_ARTISAN_GROUPS } from "@/data/sample-partners";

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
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

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawImageUrl) return;
    setIsAnalyzing(true);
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
    } catch {
      setAnalysis({
        ok: false,
        prompt_version: "v2",
        error_code: "INVALID_PAYLOAD",
        message_id: "Koneksi gagal saat menganalisis foto. Silakan coba lagi.",
        tips_id: ["Pastikan koneksi internet aktif lalu ulangi."],
      });
      setStep("rejected");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApproveAndPublish = async () => {
    if (!analysis?.geometry || !analysis?.curation) return;
    setIsPublishing(true);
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
        alert("Gagal menerbitkan kain. Periksa kembali isian.");
        return;
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const liveShareUrl = `${origin}/reka/${data.fabric.id}`;
      const qr = await QRCode.toDataURL(`${liveShareUrl}?src=qr_gallery`, {
        width: 320,
        margin: 2,
        color: { dark: "#241912", light: "#FFFFFF" },
      });

      setPublishedFabric(data.fabric);
      setShareUrl(liveShareUrl);
      setQrDataUrl(qr);
      setStep("published");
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
    <div className="min-h-screen bg-[#FAF7F2]">
      <TopNav />

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#635449] hover:text-[#241912]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Galeri
          </Link>
          <span className="rounded-full bg-[#F1EAE0] px-3 py-1 text-xs font-semibold text-[#9C5525]">
            {step === "input" && "Langkah 1 dari 2 · Foto Kain"}
            {step === "rejected" && "Perlu Foto Ulang"}
            {step === "review" && "Langkah 2 dari 2 · Pemeriksaan Warga"}
            {step === "published" && "Kain Terbit · Siap Cetak QR"}
          </span>
        </div>

        {/* STATE 1A: FAST STUDIO UPLOAD */}
        {step === "input" && (
          <form
            onSubmit={handleAnalyze}
            className="space-y-6 rounded-2xl border border-[#E3D8CA] bg-white p-5 shadow-sm sm:p-7"
          >
            <div>
              <h1 className="font-editorial text-2xl font-semibold text-[#241912]">
                Studio 10 Detik Galeri PBTG
              </h1>
              <p className="mt-1 text-sm text-[#635449]">
                Unggah 1 foto kain batik dari HP. AI membantu memeriksa buram, meluruskan sudut
                kain, dan menyusun kartu cerita bilingual.
              </p>
            </div>

            {/* Compact Telegram Bot Channel Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E3A5F]/20 bg-[#F4F7FA] px-4 py-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Send className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
                <div>
                  <p className="font-semibold text-[#241912]">
                    Atau Unggah Langsung dari Chat Bot Telegram Galeri
                  </p>
                  <p className="mt-0.5 text-[#635449]">
                    Kirim 1 foto kain (caption opsional:{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      250x115 850rb alam Sido Mukti
                    </code>
                    ) → klik Setujui → terima QR & link 3D otomatis.
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  tgBotReady
                    ? "bg-[#ECFDF3] text-[#1F7A4C]"
                    : "bg-white text-[#635449] border border-[#E3D8CA]"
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
                <div className="relative overflow-hidden rounded-2xl border border-[#E3D8CA] bg-[#F1EAE0]">
                  <img
                    src={rawImageUrl}
                    alt="Preview kain batik"
                    className="max-h-72 w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-3 right-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#241912]/85 px-3.5 text-xs font-semibold text-white hover:bg-[#241912]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Ganti Foto
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-[#D4C5B2] bg-[#FAF7F2] px-6 py-10 text-center transition-colors hover:border-[#1E3A5F] hover:bg-[#F1EAE0]/50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E3A5F] text-white">
                    <Camera className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-[#241912]">
                    Ketuk untuk Ambil atau Pilih Foto Kain Batik
                  </p>
                  <p className="max-w-xs text-xs text-[#635449]">
                    Foto boleh agak miring di meja atau lantai—sistem akan membantu meluruskan
                    bidang kainnya.
                  </p>
                </button>
              )}

              {/* Quick sample buttons for rapid live demo */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#635449]">Atau uji cepat pakai sampel:</span>
                <button
                  type="button"
                  onClick={() =>
                    handleUseDemoSample("/samples/wahyu-tumurun.jpg", "")
                  }
                  className="rounded-lg border border-[#E3D8CA] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#241912] hover:bg-[#F1EAE0]"
                >
                  Sampel Sogan
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleUseDemoSample("/samples/sido-mukti-indigo.jpg", "Sido Mukti Indigo")
                  }
                  className="rounded-lg border border-[#E3D8CA] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#241912] hover:bg-[#F1EAE0]"
                >
                  Sampel Indigo
                </button>
              </div>
            </div>

            {/* Group & Dimensions */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  Kelompok Galeri (Sampel)
                </label>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] px-3 text-sm font-medium text-[#241912]"
                >
                  {SAMPLE_ARTISAN_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.display_name} ({g.dusun})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  Jenis Pewarna
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["alam", "sintetis"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDyeType(t)}
                      className={`h-12 rounded-xl border text-sm font-semibold capitalize transition-colors ${
                        dyeType === t
                          ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                          : "border-[#D4C5B2] bg-[#FAF7F2] text-[#241912] hover:bg-[#F1EAE0]"
                      }`}
                    >
                      Pewarna {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                Ukuran Kain Lembaran (Preset Cepat)
              </label>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
                {DIMENSION_PRESETS.map((p) => {
                  const active = lengthCm === p.length && widthCm === p.width;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setLengthCm(p.length);
                        setWidthCm(p.width);
                      }}
                      className={`h-12 rounded-xl border px-3 text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? "border-[#9C5525] bg-[#9C5525] text-white"
                          : "border-[#D4C5B2] bg-[#FAF7F2] text-[#241912] hover:bg-[#F1EAE0]"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  Harga Kain (Rp)
                </label>
                <input
                  type="number"
                  min={50000}
                  step={25000}
                  value={priceIdr}
                  onChange={(e) => setPriceIdr(Number(e.target.value) || 0)}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] px-3.5 text-sm font-semibold tabular-nums text-[#241912]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  Nama Motif (Opsional — isi jika tahu pakem)
                </label>
                <input
                  type="text"
                  placeholder="Kosongkan bila ingin konfirmasi nanti"
                  value={motifHint}
                  onChange={(e) => setMotifHint(e.target.value)}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] px-3.5 text-sm text-[#241912]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!rawImageUrl || isAnalyzing}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#162C49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI Sedang Memeriksa & Meluruskan Kain...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Proses Foto & Lanjut ke Layar Pemeriksaan
                </>
              )}
            </button>
          </form>
        )}

        {/* STATE 1B: POLITE QUALITY REJECTION */}
        {step === "rejected" && analysis && (
          <div className="space-y-5 rounded-2xl border border-[#B42318]/30 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3F2] text-[#B42318]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B42318]">
                  Validasi Foto AI ({analysis.error_code ?? "PERLU ULANG"})
                </p>
                <h2 className="font-editorial mt-0.5 text-xl font-semibold text-[#241912]">
                  {analysis.message_id}
                </h2>
              </div>
            </div>

            {analysis.tips_id && analysis.tips_id.length > 0 && (
              <ul className="space-y-2 rounded-xl bg-[#FAF7F2] p-4 text-sm text-[#635449]">
                {analysis.tips_id.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F7A4C]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() => setStep("input")}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] text-sm font-semibold text-white hover:bg-[#162C49]"
            >
              <Upload className="h-4 w-4" />
              Unggah / Foto Ulang Sekarang
            </button>
          </div>
        )}

        {/* STATE 1C: MANDATORY HUMAN-IN-THE-LOOP REVIEW (Step 04 Thomas Tatag) */}
        {step === "review" && analysis?.geometry && analysis?.curation && (
          <div className="space-y-6 rounded-2xl border border-[#E3D8CA] bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#241912]">
                  Pemeriksaan & Kesepakatan Galeri
                </h2>
                <p className="mt-0.5 text-sm text-[#635449]">
                  Periksa hasil potongan tekstur dan nama motif sebelum QR diterbitkan ke pembeli.
                </p>
              </div>
              {analysis.used_fallback && (
                <span className="rounded-full border border-[#B4690E]/40 bg-[#FEF9EC] px-3 py-1 text-xs font-semibold text-[#B4690E]">
                  Mode Sampel Lokal (GEMINI_API_KEY belum diisi)
                </span>
              )}
            </div>

            {/* Side-by-Side Comparison: Raw with 4 corners vs Dewarped clean texture */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-3">
                <p className="mb-2 text-xs font-semibold text-[#635449]">
                  Foto Asli + 4 Sudut Deteksi AI
                </p>
                <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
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

              <div className="rounded-xl border border-[#E3D8CA] bg-[#FAF7F2] p-3">
                <p className="mb-2 text-xs font-semibold text-[#1F7A4C]">
                  Tekstur Lurus Siap Pasang ke Baju 3D
                </p>
                <div className="aspect-square overflow-hidden rounded-lg bg-white">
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
              <div className="flex items-start gap-3 rounded-xl border border-[#B4690E]/35 bg-[#FEF9EC] p-4">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B4690E]" />
                <div className="text-xs leading-relaxed text-[#713F12]">
                  <p className="font-bold">Guardrail Anti-Halusinasi Pakem Batik</p>
                  <p className="mt-0.5">{analysis.curation.confirmation_notice_id}</p>
                </div>
              </div>
            )}

            {/* Editable Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                  Nama Motif (Diverifikasi Pembatik / Admin)
                </label>
                <input
                  type="text"
                  value={verifiedMotifName}
                  onChange={(e) => setVerifiedMotifName(e.target.value)}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] px-3.5 text-sm font-semibold text-[#241912]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                    Kartu Cerita (Bahasa Indonesia)
                  </label>
                  <textarea
                    rows={4}
                    value={verifiedStoryId}
                    onChange={(e) => setVerifiedStoryId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] p-3 text-xs leading-relaxed text-[#241912]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#635449]">
                    Story Card (English — untuk Wisatawan)
                  </label>
                  <textarea
                    rows={4}
                    value={verifiedStoryEn}
                    onChange={(e) => setVerifiedStoryEn(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] p-3 text-xs leading-relaxed text-[#241912]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setStep("input")}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-[#D4C5B2] bg-white px-5 text-sm font-semibold text-[#241912] hover:bg-[#F1EAE0]"
              >
                Kembali Ubah Foto
              </button>
              <button
                type="button"
                disabled={isPublishing}
                onClick={handleApproveAndPublish}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F7A4C] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#17603B] disabled:opacity-50"
              >
                {isPublishing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Benar, Setujui & Terbitkan QR + Link WA
              </button>
            </div>
          </div>
        )}

        {/* STATE 1D: PUBLISHED + PRINTABLE GALLERY QR TAG */}
        {step === "published" && publishedFabric && (
          <div className="space-y-6 rounded-2xl border border-[#1F7A4C]/30 bg-white p-6 text-center shadow-sm sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF3] text-[#1F7A4C]">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1F7A4C]">
                Kain Berhasil Diterbitkan · {publishedFabric.code}
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#241912]">
                {publishedFabric.motif_name}
              </h2>
              <p className="mt-1 text-sm text-[#635449]">
                Tempelkan QR ini di gantungan kain galeri atau kirim tautannya lewat WhatsApp.
              </p>
            </div>

            {qrDataUrl && (
              <div className="mx-auto inline-flex flex-col items-center rounded-2xl border border-[#E3D8CA] bg-[#FAF7F2] p-5">
                <img src={qrDataUrl} alt="QR Code Kain" className="h-48 w-48 rounded-lg bg-white p-2" />
                <p className="mt-2 text-xs font-bold text-[#241912]">
                  SCAN UNTUK COBA BAJU 3D
                </p>
                <p className="text-[11px] text-[#635449]">
                  {publishedFabric.length_cm}×{publishedFabric.width_cm} cm · {publishedFabric.group_name}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4C5B2] bg-[#FAF7F2] px-4 text-sm font-semibold text-[#241912] hover:bg-[#F1EAE0]"
              >
                {copied ? <Check className="h-4 w-4 text-[#1F7A4C]" /> : <Copy className="h-4 w-4" />}
                {copied ? "Link Disalin!" : "Salin Link untuk WhatsApp"}
              </button>
              <Link
                href={`/reka/${publishedFabric.id}`}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white hover:bg-[#162C49]"
              >
                Buka Pratinjau Baju 3D
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
