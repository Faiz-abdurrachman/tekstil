import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Camera } from "lucide-react";
import { TopNav } from "@/components/TopNav";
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

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-9">
        {/* Clean Compact Hero — Straight to the value in 3 seconds */}
        <section className="liquid-glass p-5 sm:p-8">
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#9C5525]">
                Kampung Batik Tulis Giriloyo · Wukirsari, Bantul
              </p>
              <h1 className="font-editorial mt-2 text-3xl font-semibold leading-[1.15] tracking-tight text-[#1E1510] sm:text-5xl">
                Coba kain batik tulis jadi baju 3D sebelum dipotong.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5A4A3F] sm:text-[15px]">
                Foto selembar kain dari HP, putar 4 model baju 3D dengan motif asli, pastikan ukuran
                cukup untuk pola <strong className="text-[#1E1510]">sanggit</strong>, lalu teruskan
                ke penjahit desa lewat WhatsApp.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Link
                  href={`/reka/${fabrics[0]?.id ?? "kain_wkr_001"}`}
                  className="jelly-btn-primary jelly-interactive inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold"
                >
                  <span className="relative z-10 inline-flex items-center gap-2">
                    Coba Baju 3D Sekarang
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </span>
                </Link>
                <Link
                  href="/unggah"
                  className="jelly-btn-glass jelly-interactive inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-[#1E1510]"
                >
                  <Camera className="h-4 w-4 shrink-0 text-[#9C5525]" />
                  Unggah Foto Kain (Galeri)
                </Link>
              </div>
            </div>

            {/* Compact 3-Step Strip */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:w-[340px] lg:shrink-0">
              <div className="liquid-subcard p-3 text-center">
                <span className="font-mono-num text-xs font-bold text-[#9C5525]">01</span>
                <p className="mt-0.5 text-xs font-semibold text-[#1E1510]">Foto Kain</p>
                <p className="text-[11px] text-[#5A4A3F]">Dapat QR &amp; Link</p>
              </div>
              <div className="liquid-subcard p-3 text-center">
                <span className="font-mono-num text-xs font-bold text-[#1E3A5F]">02</span>
                <p className="mt-0.5 text-xs font-semibold text-[#1E1510]">Putar 3D</p>
                <p className="text-[11px] text-[#5A4A3F]">+ Try-On Badan</p>
              </div>
              <div className="liquid-subcard p-3 text-center">
                <span className="font-mono-num text-xs font-bold text-[#1F7A4C]">03</span>
                <p className="mt-0.5 text-xs font-semibold text-[#1E1510]">Cek &amp; Jahit</p>
                <p className="text-[11px] text-[#5A4A3F]">WA Penjahit Desa</p>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery of Wukirsari Fabrics — Clean, Above-the-Fold Focus */}
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                Pilih Kain untuk Dicoba
              </h2>
              <p className="mt-0.5 text-xs text-[#5A4A3F] sm:text-sm">
                Ketuk salah satu kain untuk melihat tampilan 3D 360° dan simulasi badan.
              </p>
            </div>
            <Link
              href="/unggah"
              className="hidden text-xs font-semibold text-[#1E3A5F] hover:underline sm:inline-block"
            >
              + Tambah kain baru
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fabrics.map((fabric) => (
              <article
                key={fabric.id}
                className="liquid-glass jelly-card-hover group flex flex-col p-2.5"
              >
                <div className="relative z-10 flex flex-1 flex-col">
                  <Link
                    href={`/reka/${fabric.id}`}
                    className="relative block aspect-[4/3] overflow-hidden rounded-[18px] border border-white/80 bg-[#EEE5D8]"
                  >
                    <img
                      src={fabric.texture_image_url}
                      alt={fabric.motif_name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="font-mono-num absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E1510] shadow-xs backdrop-blur-sm">
                      {fabric.length_cm}×{fabric.width_cm} cm
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3.5">
                    <p className="text-[11px] font-medium capitalize text-[#5A4A3F]">
                      Pewarna {fabric.dye_type} · {fabric.dusun}
                    </p>
                    <h3 className="font-editorial mt-0.5 line-clamp-1 text-lg font-semibold text-[#1E1510]">
                      {fabric.motif_name}
                    </h3>

                    <div className="mt-3 flex items-center justify-between border-t border-[#E3D8CA]/65 pt-3">
                      <span className="font-mono-num text-sm font-semibold text-[#1E1510]">
                        {formatRupiah(fabric.price_idr)}
                      </span>
                      <Link
                        href={`/reka/${fabric.id}`}
                        className="jelly-btn-primary jelly-interactive inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold"
                      >
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          Coba 3D
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Minimal Footer with Case Study Link & Honest Rule 04 Note */}
        <footer className="liquid-subcard flex flex-col gap-3 p-4 text-xs text-[#5A4A3F] sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed">
            <strong className="text-[#1E1510]">SANGGIT · Kalurahan Wukirsari</strong> (315 usaha
            batik · 25 penjahit lokal · data GSDI{" "}
            <span className="font-mono-num">3402090008</span>, tanpa data pribadi warga).
          </p>
          <Link
            href="/studi-kasus"
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#1E3A5F] hover:underline"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Studi Kasus &amp; Peta Lapangan →
          </Link>
        </footer>
      </main>
    </div>
  );
}
