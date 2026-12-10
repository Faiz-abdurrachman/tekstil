import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Plus, Sparkles } from "lucide-react";
import { HomeAtelierHero } from "@/components/HomeAtelierHero";
import { TopNav } from "@/components/TopNav";
import { NitikDivider } from "@/components/ui/BatikOrnaments";
import { listAllFabrics } from "@/lib/storage";

export const dynamic = "force-dynamic";

function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export default async function HomePage() {
  const fabrics = await listAllFabrics();

  return (
    <div className="relative min-h-screen">
      <TopNav />

      <main className="mx-auto max-w-6xl space-y-9 px-4 py-6 sm:px-6 sm:py-9">
        {/* Flagship Konsep A: Keraton Sunlit Gallery Split Hero + Live 3D Pedestal */}
        <HomeAtelierHero fabrics={fabrics} />

        {/* Subtle 3-Step Craft Journey Strip */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="liquid-subcard flex items-center gap-3.5 px-4 py-3.5">
            <span className="font-editorial text-2xl font-bold text-[#8B4A1E]">01</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1D1612]">Foto Kain 10 Detik</p>
              <p className="text-[11.5px] text-[#5C4E44]">
                Unggah dari HP atau Telegram, langsung terbit QR &amp; Kit Jualan.
              </p>
            </div>
          </div>
          <div className="liquid-subcard flex items-center gap-3.5 px-4 py-3.5">
            <span className="font-editorial text-2xl font-bold text-[#1B3654]">02</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1D1612]">Putar 3D &amp; Try-On Badan</p>
              <p className="text-[11.5px] text-[#5C4E44]">
                Pembeli melihat motif asli di 4 model baju tanpa install aplikasi.
              </p>
            </div>
          </div>
          <div className="liquid-subcard flex items-center gap-3.5 px-4 py-3.5">
            <span className="font-editorial text-2xl font-bold text-[#1E6B47]">03</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1D1612]">Pola Pasti &amp; WA Penjahit</p>
              <p className="text-[11.5px] text-[#5C4E44]">
                Rumus 0% AI cek cukup hingga XXL lalu kirim pola WA Jawa Krama.
              </p>
            </div>
          </div>
        </section>

        <NitikDivider label="Koleksi Kain Giriloyo · Provenance" />

        {/* Museum-Grade Batik Tulis Gallery */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#1D1612] sm:text-4xl">
                Pilih Kain <em className="font-medium italic text-[#8B4A1E]">untuk Dicoba</em>
              </h2>
              <p className="mt-1 text-xs text-[#5C4E44] sm:text-sm">
                Ketuk salah satu kain untuk masuk ke Studio 3D 360°, Try-On badan, atau unduh Kit Jualan.
              </p>
            </div>
            <Link
              href="/unggah"
              className="jelly-btn-glass jelly-interactive inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[#1D1612]"
            >
              <Plus className="h-3.5 w-3.5 text-[#8B4A1E]" />
              <span>Tambah Kain Baru</span>
            </Link>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fabrics.map((fabric) => (
              <article
                key={fabric.id}
                className="liquid-glass jelly-card-hover group flex flex-col p-3"
              >
                <div className="relative z-10 flex flex-1 flex-col">
                  <Link
                    href={`/reka/${fabric.id}`}
                    className="relative block aspect-[4/3] overflow-hidden rounded-[16px] border border-[#C5A059]/30 bg-[#EFE6D8]"
                  >
                    <img
                      src={fabric.texture_image_url}
                      alt={fabric.motif_name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="font-mono-num absolute top-3 left-3 rounded-full border border-[#C5A059]/40 bg-[#FFFDF9]/92 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1D1612] backdrop-blur-sm">
                      {fabric.length_cm}×{fabric.width_cm} cm
                    </span>
                    <span className="absolute top-3 right-3 rounded-full bg-[#1D1612]/78 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#FAF6F0] backdrop-blur-sm">
                      Pewarna {fabric.dye_type}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1">
                    <p className="font-mono-num text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8B4A1E]">
                      {fabric.code} · {fabric.dusun}
                    </p>
                    <h3 className="font-editorial mt-1 line-clamp-1 text-2xl font-semibold text-[#1D1612]">
                      {fabric.motif_name}
                    </h3>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#C5A059]/28 pt-3.5">
                      <div>
                        <span className="block text-[10px] font-medium text-[#847467]">
                          Harga Lembaran
                        </span>
                        <span className="font-mono-num text-sm font-bold text-[#1D1612]">
                          {formatRupiah(fabric.price_idr)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/pasar/${fabric.id}`}
                          title="Buka Kit Jualan (Poster & Caption)"
                          className="jelly-btn-glass jelly-interactive inline-flex h-9 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[#5C4E44] hover:text-[#1D1612]"
                        >
                          <Sparkles className="h-3 w-3 text-[#8B4A1E]" />
                          <span>Kit</span>
                        </Link>
                        <Link
                          href={`/reka/${fabric.id}`}
                          className="jelly-btn-primary jelly-interactive inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold"
                        >
                          <span>Reka 3D</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Refined Editorial Footer */}
        <footer className="liquid-subcard flex flex-col gap-3 px-5 py-4 text-xs text-[#5C4E44] sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#1D1612]">
              SANGGIT · Kalurahan Wukirsari
            </strong>{" "}
            (315 usaha batik · 25 penjahit lokal · data GSDI{" "}
            <span className="font-mono-num">3402090008</span>, tanpa data pribadi warga).
          </p>
          <Link
            href="/studi-kasus"
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#1B3654] transition-colors hover:text-[#8B4A1E]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Studi Kasus &amp; Peta Lapangan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </footer>
      </main>
    </div>
  );
}
