"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, Check, Copy, Download, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { BatikTumpalTrim, KawungCornerWatermark } from "@/components/ui/BatikOrnaments";
import type { FabricItem } from "@/core/types";
import { buildMarketingKit, formatRupiah, motifDisplayName } from "@/core/marketing-templates";

type CardKind = "feed" | "story" | "shopee" | "pricetag";

const CARDS: Array<{ kind: CardKind; label: string; hint: string }> = [
  { kind: "feed", label: "Kartu feed Instagram", hint: "1080×1080" },
  { kind: "story", label: "Kartu story Instagram", hint: "1080×1920" },
  { kind: "shopee", label: "Foto produk Shopee", hint: "1000×1000" },
  { kind: "pricetag", label: "Label harga cetak dan QR", hint: "≈8,5×5,4 cm" },
];

const SCENES: Array<{ id: "meja_kayu" | "flatlay" | "model_polos"; label: string }> = [
  { id: "flatlay", label: "Hamparan bersih" },
  { id: "meja_kayu", label: "Meja kayu hangat" },
  { id: "model_polos", label: "Model baju polos" },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal memuat foto kain"));
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = next;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export function PasarClient({ fabric }: { fabric: FabricItem }) {
  const [baseUrl, setBaseUrl] = useState<string>("");
  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);
  const kit = useMemo(() => buildMarketingKit(fabric, baseUrl), [fabric, baseUrl]);
  const [copied, setCopied] = useState<string | null>(null);
  const [busyCard, setBusyCard] = useState<CardKind | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);
  const [cleanScene, setCleanScene] = useState<"meja_kayu" | "flatlay" | "model_polos">("flatlay");
  const [cleanBusy, setCleanBusy] = useState(false);
  const [cleanResult, setCleanResult] = useState<string | null>(null);
  const [cleanError, setCleanError] = useState<string | null>(null);

  const motif = motifDisplayName(fabric);
  const price = formatRupiah(fabric.price_idr);
  const dims = `${fabric.length_cm} × ${fabric.width_cm} cm`;
  const dye = fabric.dye_type === "alam" ? "Pewarna alam" : "Pewarna sintetis";

  async function copyText(key: string, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  }

  async function renderCard(kind: CardKind): Promise<string> {
    const img = await loadImage(fabric.texture_image_url);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia");

    const rekaUrl = `${baseUrl}/reka/${fabric.id}`;
    const qrData = await QRCode.toDataURL(rekaUrl, {
      width: 360,
      margin: 1,
      color: { dark: "#241912", light: "#FFFFFF" },
    });
    const qr = await loadImage(qrData);

    const cream = "#FFF8EE";
    const ink = "#241912";
    const accent = "#A97C50";

    if (kind === "feed") {
      canvas.width = 1080;
      canvas.height = 1080;
      ctx.fillStyle = cream;
      ctx.fillRect(0, 0, 1080, 1080);
      ctx.fillStyle = accent;
      ctx.font = "600 30px sans-serif";
      ctx.fillText("BATIK TULIS ASLI · GIRILOYO", 64, 90);
      drawCover(ctx, img, 64, 130, 952, 600);
      ctx.fillStyle = ink;
      ctx.font = "700 52px serif";
      const title = wrapLines(ctx, motif, 700, 1)[0] ?? motif;
      ctx.fillText(title, 64, 810);
      ctx.font = "400 30px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText(`${dims} · ${dye}`, 64, 858);
      ctx.fillStyle = ink;
      ctx.font = "700 56px sans-serif";
      ctx.fillText(price, 64, 950);
      ctx.font = "400 24px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText("Pindai: lihat baju 3D", 800, 920);
      ctx.drawImage(qr, 800, 760, 200, 200);
    } else if (kind === "story") {
      canvas.width = 1080;
      canvas.height = 1920;
      ctx.fillStyle = cream;
      ctx.fillRect(0, 0, 1080, 1920);
      ctx.fillStyle = accent;
      ctx.font = "600 34px sans-serif";
      ctx.fillText("BATIK TULIS ASLI · GIRILOYO", 72, 120);
      drawCover(ctx, img, 72, 170, 936, 1150);
      ctx.fillStyle = ink;
      ctx.font = "700 72px serif";
      ctx.fillText(wrapLines(ctx, motif, 900, 1)[0] ?? motif, 72, 1430);
      ctx.font = "400 40px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText(`${dims} · ${dye}`, 72, 1495);
      ctx.fillStyle = ink;
      ctx.font = "700 76px sans-serif";
      ctx.fillText(price, 72, 1600);
      ctx.drawImage(qr, 72, 1660, 220, 220);
      ctx.font = "500 32px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText("Pindai untuk melihat baju 3D", 330, 1760);
    } else if (kind === "shopee") {
      canvas.width = 1000;
      canvas.height = 1000;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 1000, 1000);
      drawCover(ctx, img, 60, 60, 880, 620);
      ctx.fillStyle = ink;
      ctx.font = "700 52px sans-serif";
      const lines = wrapLines(ctx, motif, 880, 2);
      lines.forEach((line, i) => ctx.fillText(line, 60, 760 + i * 62));
      ctx.font = "400 34px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText(`${dims} · ${dye} · Batik tulis asli`, 60, 900);
      ctx.fillStyle = ink;
      ctx.font = "700 58px sans-serif";
      ctx.fillText(price, 60, 970);
    } else {
      canvas.width = 1000;
      canvas.height = 638;
      ctx.fillStyle = cream;
      ctx.fillRect(0, 0, 1000, 638);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      roundRect(ctx, 18, 18, 964, 602, 28);
      ctx.stroke();
      drawCover(ctx, img, 48, 90, 430, 430);
      ctx.fillStyle = accent;
      ctx.font = "600 26px sans-serif";
      ctx.fillText("BATIK TULIS ASLI · GIRILOYO", 510, 100);
      ctx.fillStyle = ink;
      ctx.font = "700 46px serif";
      ctx.fillText(wrapLines(ctx, motif, 440, 1)[0] ?? motif, 510, 170);
      ctx.font = "400 28px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText(dims, 510, 220);
      ctx.fillText(dye, 510, 260);
      ctx.fillStyle = ink;
      ctx.font = "700 54px sans-serif";
      ctx.fillText(price, 510, 340);
      ctx.drawImage(qr, 510, 370, 190, 190);
      ctx.font = "400 22px sans-serif";
      ctx.fillStyle = "#5A4A3F";
      ctx.fillText("Pindai: lihat baju 3D", 510, 600);
    }

    return canvas.toDataURL("image/png");
  }

  async function downloadCard(kind: CardKind): Promise<void> {
    setBusyCard(kind);
    setCardError(null);
    try {
      const dataUrl = await renderCard(kind);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${fabric.code}-${kind}.png`;
      a.click();
    } catch (err) {
      setCardError(
        err instanceof Error
          ? `${err.message}. Jika foto kain berasal dari tautan luar, buka halaman ini dari galeri lokal.`
          : "Gagal membuat kartu."
      );
    } finally {
      setBusyCard(null);
    }
  }

  async function runCleanScene(): Promise<void> {
    setCleanBusy(true);
    setCleanError(null);
    setCleanResult(null);
    try {
      const res = await fetch("/api/marketing/clean", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fabric_id: fabric.id, scene: cleanScene }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setCleanError(data?.message_id ?? "Foto latar bersih gagal. Coba lagi nanti.");
        return;
      }
      setCleanResult(data.image_data_url as string);
    } catch {
      setCleanError("Koneksi gagal saat membuat foto latar bersih.");
    } finally {
      setCleanBusy(false);
    }
  }

  function downloadCleanResult(): void {
    if (!cleanResult) return;
    const a = document.createElement("a");
    a.href = cleanResult;
    a.download = `${fabric.code}-clean-ai.png`;
    a.click();
  }

  const captionBlocks: Array<{ key: string; title: string; text: string }> = [
    { key: "ig_story", title: "Caption Instagram: gaya cerita", text: kit.ig_feed_story },
    { key: "ig_direct", title: "Caption Instagram: jual singkat", text: kit.ig_feed_direct },
    { key: "story", title: "Caption story Instagram dan status WhatsApp", text: kit.ig_story },
    { key: "shopee_title", title: "Judul Shopee", text: kit.shopee_title },
    { key: "shopee_desc", title: "Deskripsi Shopee", text: kit.shopee_description },
  ];

  return (
    <div className="relative min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href={`/reka/${fabric.id}`}
          className="jelly-btn-glass jelly-interactive mb-5 inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#1D1612]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke studio 3D
        </Link>

        <header className="liquid-glass relative mb-6 overflow-hidden">
          <BatikTumpalTrim height={6} />
          <div className="relative p-6 sm:p-7">
            <KawungCornerWatermark
              className="absolute -right-6 -bottom-6 h-52 w-52"
              opacity={0.2}
            />
            <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono-num text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B4A1E]">
                  Kit jualan · {fabric.code}
                </p>
                <h1 className="font-editorial mt-1.5 text-3xl font-semibold text-[#1D1612] sm:text-4xl">
                  {motif}
                </h1>
                <p className="font-mono-num mt-1 text-xs text-[#5C4E44]">
                  {dims} · {dye} · <strong className="text-[#1D1612]">{price}</strong>
                </p>
              </div>
              <img
                src={fabric.texture_image_url}
                alt={motif}
                className="h-16 w-16 shrink-0 rounded-2xl border border-[#C5A059]/45 object-cover shadow-xs"
              />
            </div>
          </div>
        </header>

        <section className="liquid-glass mb-6 p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[#1D1612]">
            Kartu gambar siap posting
          </h2>
          <p className="mt-1 text-sm text-[#5C4E44]">
            Gambar memakai foto asli kain. Unduh, lalu unggah ke Instagram, Shopee, atau WhatsApp.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CARDS.map((card) => (
              <button
                key={card.kind}
                onClick={() => void downloadCard(card.kind)}
                disabled={busyCard !== null}
                className="jelly-btn-glass jelly-interactive flex min-h-[54px] items-center justify-between gap-3 rounded-2xl px-4 text-left text-sm font-semibold text-[#1D1612] disabled:opacity-60"
              >
                <span>
                  {card.label}
                  <span className="block text-xs font-normal text-[#5C4E44]">{card.hint}</span>
                </span>
                <Download className="h-4 w-4 text-[#8B4A1E]" />
              </button>
            ))}
          </div>
          {cardError && <p className="mt-3 text-sm text-[#A9281D]">{cardError}</p>}
        </section>

        <section className="liquid-glass mb-6 p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[#1D1612]">Caption siap disalin</h2>
          <div className="mt-4 space-y-4">
            {captionBlocks.map((block) => (
              <div key={block.key} className="rounded-2xl border border-[#C5A059]/30 bg-[#FFFDF9]/85 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wide text-[#8B4A1E]">
                    {block.title}
                  </p>
                  <button
                    onClick={() => void copyText(block.key, block.text)}
                    className="jelly-btn-glass inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#1D1612]"
                  >
                    {copied === block.key ? <Check className="h-3.5 w-3.5 text-[#1E6B47]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === block.key ? "Tersalin" : "Salin"}
                  </button>
                </div>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#1D1612]/90">
                  {block.text}
                </pre>
              </div>
            ))}
            <div className="rounded-2xl border border-[#C5A059]/30 bg-[#FFFDF9]/85 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wide text-[#8B4A1E]">Hashtag</p>
                <button
                  onClick={() => void copyText("hashtags", kit.hashtags)}
                  className="jelly-btn-glass inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#1D1612]"
                >
                  {copied === "hashtags" ? <Check className="h-3.5 w-3.5 text-[#1E6B47]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === "hashtags" ? "Tersalin" : "Salin"}
                </button>
              </div>
              <p className="mt-2 text-sm text-[#1D1612]/90">{kit.hashtags}</p>
            </div>
          </div>
        </section>

        <section className="liquid-glass mb-6 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 font-editorial text-2xl font-semibold text-[#1D1612]">
              <Sparkles className="h-4 w-4 text-[#8B4A1E]" /> Foto latar bersih (AI)
            </h2>
            <span className="rounded-full border border-[#E8DCCB] bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-[#7A6A5D]">
              Opsional · perlu billing Gemini aktif
            </span>
          </div>
          <p className="mt-1 text-sm text-[#5A4A3F]">
            AI hanya membersihkan latar dan cahaya. Bandingkan motif dengan foto asli, lalu setujui
            sebelum dipakai. Tanpa fitur ini, empat kartu komposit dan caption tetap siap pakai
            dan gratis.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SCENES.map((scene) => (
              <button
                key={scene.id}
                onClick={() => setCleanScene(scene.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  cleanScene === scene.id
                    ? "bg-[#241912] text-[#FFF8EE]"
                    : "jelly-btn-glass text-[#1E1510]"
                }`}
              >
                {scene.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => void runCleanScene()}
            disabled={cleanBusy}
            className="jelly-btn-primary jelly-interactive mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {cleanBusy ? "Sedang membuat (10–30 dtk)..." : "Buat foto latar bersih"}
          </button>

          {cleanError && <p className="mt-3 text-sm text-[#B4482E]">{cleanError}</p>}

          {cleanResult && (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <figure>
                  <img
                    src={fabric.texture_image_url}
                    alt="Foto asli"
                    className="w-full rounded-xl border border-[#E8DCCB] object-cover"
                  />
                  <figcaption className="mt-1 text-center text-xs text-[#7A6A5D]">Foto asli</figcaption>
                </figure>
                <figure>
                  <img
                    src={cleanResult}
                    alt="Hasil foto latar bersih"
                    className="w-full rounded-xl border border-[#E8DCCB] object-cover"
                  />
                  <figcaption className="mt-1 text-center text-xs text-[#7A6A5D]">Hasil AI</figcaption>
                </figure>
              </div>
              <p className="text-xs text-[#7A6A5D]">
                Bandingkan dengan foto asli. Jika AI mengubah guratan motif, jangan pakai hasil ini.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={downloadCleanResult}
                  className="jelly-btn-primary jelly-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold"
                >
                  <Download className="h-4 w-4" /> Pakai dan unduh
                </button>
                <button
                  onClick={() => void runCleanScene()}
                  className="jelly-btn-glass jelly-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#1E1510]"
                >
                  Coba lagi
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
