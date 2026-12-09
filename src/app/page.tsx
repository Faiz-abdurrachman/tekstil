import React from "react";
import Link from "next/link";
import { ArrowRight, Camera, CheckCircle2, QrCode, Ruler, Sparkles } from "lucide-react";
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

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6 sm:py-10">
        {/* Hero Liquid Glass Card — Calm editorial, Wukirsari-first */}
        <section className="liquid-glass p-6 sm:p-8">
          <div className="relative z-10 grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <Link
                href="/studi-kasus"
                className="jelly-badge-sogan jelly-interactive inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Studi Kasus Kalurahan Wukirsari · Kampung Batik Giriloyo, Bantul →
              </Link>
              <h1 className="font-editorial mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-[#1E1510] sm:text-5xl">
                Coba kain batik tulis jadi baju 3D sebelum dipotong dan dibeli.
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#5A4A3F]">
                Pengurus galeri cukup memotret selembar kain dari HP. Pembeli langsung memutar 4
                model baju 3D dengan motif asli, memastikan panjang kain cukup untuk pola{" "}
                <span className="font-semibold text-[#1E1510]">sanggit</span>, lalu meneruskan
                lembar kerja jahit ke penjahit lokal Wukirsari lewat WhatsApp.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <Link
                  href="/unggah"
                  className="jelly-btn-primary jelly-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-center text-sm font-semibold sm:w-auto sm:whitespace-nowrap"
                >
                  <span className="relative z-10 inline-flex items-center justify-center gap-2">
                    <Camera className="h-4 w-4 shrink-0" />
                    Unggah Foto Kain (Mode Galeri)
                  </span>
                </Link>
                <Link
                  href={`/reka/${fabrics[0]?.id ?? "kain_wkr_001"}`}
                  className="jelly-btn-glass jelly-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-center text-sm font-semibold text-[#1E1510] sm:w-auto sm:whitespace-nowrap"
                >
                  Coba Pratinjau 3D Sekarang
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>

            {/* 3 Stat Cushions (Concentric Nested Glass Tiles) */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:col-span-4">
              <div className="liquid-subcard jelly-card-hover p-3 sm:p-3.5">
                <p className="font-mono-num text-xl font-semibold text-[#1E3A5F] sm:text-2xl">
                  315
                </p>
                <p className="mt-1 text-[11px] leading-snug text-[#5A4A3F]">
                  Usaha tekstil kain Wukirsari
                </p>
              </div>
              <div className="liquid-subcard jelly-card-hover p-3 sm:p-3.5">
                <p className="font-mono-num text-xl font-semibold text-[#9C5525] sm:text-2xl">
                  25
                </p>
                <p className="mt-1 text-[11px] leading-snug text-[#5A4A3F]">
                  Penjahit lokal di desa
                </p>
              </div>
              <div className="liquid-subcard jelly-card-hover p-3 sm:p-3.5">
                <p className="font-mono-num whitespace-nowrap text-xl font-semibold text-[#1F7A4C] sm:text-2xl">
                  95<span className="text-xs font-medium text-[#5A4A3F]">/100</span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-[#5A4A3F]">
                  Skor Digital GSDI 4G/5G
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works — 3 clear roles (AI vs 3D vs Deterministic) */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="liquid-glass jelly-card-hover p-5">
            <div className="relative z-10">
              <div className="jelly-badge-sogan flex h-11 w-11 items-center justify-center rounded-2xl">
                <Camera className="h-5 w-5" />
              </div>
              <h2 className="mt-3.5 text-[15px] font-semibold text-[#1E1510]">
                1. Studio 10 Detik (AI Vision)
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A4A3F]">
                AI memeriksa foto buram, meluruskan bidang kain miring, dan menyusun kartu cerita
                Indonesia/Inggris tanpa mengarang nama pakem keraton.
              </p>
            </div>
          </div>

          <div className="liquid-glass jelly-card-hover p-5">
            <div className="relative z-10">
              <div className="jelly-badge-indigo flex h-11 w-11 items-center justify-center rounded-2xl">
                <QrCode className="h-5 w-5" />
              </div>
              <h2 className="mt-3.5 text-[15px] font-semibold text-[#1E1510]">
                2. Baju 3D 360° (100% Motif Asli)
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A4A3F]">
                Tekstur asli dipasang ke 4 potongan 3D (Kemeja Panjang, Pendek, Outer, Tunik) lewat
                mesin 3D langsung di browser—nol halusinasi corak.
              </p>
            </div>
          </div>

          <div className="liquid-glass jelly-card-hover p-5">
            <div className="relative z-10">
              <div className="jelly-badge-mint flex h-11 w-11 items-center justify-center rounded-2xl">
                <Ruler className="h-5 w-5" />
              </div>
              <h2 className="mt-3.5 text-[15px] font-semibold text-[#1E1510]">
                3. Cek Meteran & Penjahit Desa
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A4A3F]">
                Rumus konveksi pasti (0% AI) menghitung kecukupan kain dan ekstra sanggit, lalu
                mengirim Tech Pack siap jahit ke penjahit Wukirsari via WA.
              </p>
            </div>
          </div>
        </section>

        {/* Gallery of Wukirsari Fabrics */}
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510] sm:text-[28px]">
                Galeri Kain Wukirsari
              </h2>
              <p className="mt-1 text-sm text-[#5A4A3F]">
                Pilih salah satu kain sampel atau kain yang baru diunggah untuk mencoba tampilan 3D
                dan Try-On badan.
              </p>
            </div>
            <Link
              href="/unggah"
              className="jelly-btn-glass jelly-interactive hidden h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[#1E3A5F] sm:inline-flex"
            >
              + Tambah kain baru
            </Link>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fabrics.map((fabric) => (
              <article
                key={fabric.id}
                className="liquid-glass jelly-card-hover group flex flex-col p-2.5"
              >
                <div className="relative z-10 flex flex-1 flex-col">
                  <Link
                    href={`/reka/${fabric.id}`}
                    className="relative block aspect-[4/3] overflow-hidden rounded-[20px] border border-white/80 bg-[#EEE5D8]"
                  >
                    <img
                      src={fabric.texture_image_url}
                      alt={fabric.motif_name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="font-mono-num absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/85 bg-white/88 px-2.5 py-1 text-[11px] font-semibold text-[#1E1510] shadow-sm backdrop-blur-md">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1F7A4C]" />
                      {fabric.length_cm}×{fabric.width_cm} cm
                    </div>
                    <div className="absolute bottom-3 right-3 rounded-full border border-white/25 bg-[#1E1510]/78 px-2.5 py-1 text-[11px] font-medium capitalize text-[#FAF7F2] backdrop-blur-md">
                      Pewarna {fabric.dye_type}
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4">
                    <p className="text-[11px] font-semibold tracking-wide text-[#9C5525]">
                      {fabric.group_name} · <span className="font-mono-num">{fabric.code}</span>
                    </p>
                    <h3 className="font-editorial mt-0.5 text-xl font-semibold text-[#1E1510]">
                      {fabric.motif_name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5A4A3F]">
                      {fabric.story_id}
                    </p>

                    <div className="mt-auto flex items-center justify-between border-t border-[#E3D8CA]/70 pt-3.5">
                      <div>
                        <span className="block text-[11px] text-[#5A4A3F]">Harga Kain</span>
                        <span className="font-mono-num text-sm font-semibold text-[#1E1510]">
                          {formatRupiah(fabric.price_idr)}
                        </span>
                      </div>
                      <Link
                        href={`/reka/${fabric.id}`}
                        className="jelly-btn-primary jelly-interactive inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold"
                      >
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          Putar 3D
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

        {/* Honest Rule 04 footer notice */}
        <footer className="liquid-subcard p-4 text-xs leading-relaxed text-[#5A4A3F]">
          <p>
            <strong className="text-[#1E1510]">Kejujuran Data & Privasi (Rule 04):</strong> Data
            desa bersumber dari Dashboard GSDI Survey 2026 (Kalurahan Wukirsari, Kode{" "}
            <span className="font-mono-num">3402090008</span>). Profil kelompok pembatik dan
            penjahit mitra pada demo ini menggunakan kode sampel teranonimkan tanpa data pribadi
            warga.
          </p>
        </footer>
      </main>
    </div>
  );
}
