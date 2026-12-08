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

export default function HomePage() {
  const fabrics = listAllFabrics();

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <TopNav />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Editorial — Clean, human, Wukirsari-first */}
        <section className="grid gap-8 border-b border-[#E3D8CA] pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#E3D8CA] bg-white px-3.5 py-1 text-xs font-semibold tracking-wide text-[#9C5525]">
              <Sparkles className="h-3.5 w-3.5" />
              Studi Kasus Kalurahan Wukirsari · Kampung Batik Giriloyo, Bantul
            </p>
            <h1 className="font-editorial mt-4 text-3xl font-semibold leading-tight tracking-tight text-[#241912] sm:text-5xl">
              Coba kain batik tulis jadi baju 3D sebelum dipotong dan dibeli.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#635449]">
              Pengurus galeri cukup memotret selembar kain dari HP. Pembeli langsung memutar 4
              model baju 3D dengan motif asli, memastikan panjang kain cukup untuk pola{" "}
              <span className="font-medium text-[#241912]">sanggit</span>, lalu meneruskan lembar
              kerja jahit ke penjahit lokal Wukirsari lewat WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/unggah"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#162C49]"
              >
                <Camera className="h-4 w-4" />
                Unggah Foto Kain (Mode Galeri)
              </Link>
              <Link
                href={`/reka/${fabrics[0]?.id ?? "kain_wkr_001"}`}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#D4C5B2] bg-white px-5 text-sm font-semibold text-[#241912] transition-colors hover:bg-[#F1EAE0]"
              >
                Coba Pratinjau 3D Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-[#E3D8CA] bg-white p-4 lg:col-span-4">
            <div>
              <p className="font-editorial text-2xl font-bold text-[#1E3A5F] tabular-nums">315</p>
              <p className="mt-0.5 text-xs text-[#635449]">Usaha tekstil kain Wukirsari</p>
            </div>
            <div className="border-x border-[#E3D8CA] px-3">
              <p className="font-editorial text-2xl font-bold text-[#9C5525] tabular-nums">25</p>
              <p className="mt-0.5 text-xs text-[#635449]">Penjahit lokal di desa</p>
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#1F7A4C] tabular-nums">4G/5G</p>
              <p className="mt-0.5 text-xs text-[#635449]">Skor Digital GSDI 95/100</p>
            </div>
          </div>
        </section>

        {/* How it works — 3 clear roles (AI vs 3D vs Deterministic) */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E3D8CA] bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EAE0] text-[#9C5525]">
              <Camera className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[#241912]">
              1. Studio 10 Detik (AI Vision)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#635449]">
              AI memeriksa foto buram, meluruskan bidang kain miring, dan menyusun kartu cerita
              Indonesia/Inggris tanpa mengarang nama pakem keraton.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E3D8CA] bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EAE0] text-[#1E3A5F]">
              <QrCode className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[#241912]">
              2. Baju 3D 360° (100% Motif Asli)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#635449]">
              Tekstur asli dipasang ke 4 potongan 3D (Kemeja Panjang, Pendek, Outer, Tunik) lewat
              mesin 3D langsung di browser—nol halusinasi corak.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E3D8CA] bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EAE0] text-[#1F7A4C]">
              <Ruler className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[#241912]">
              3. Cek Meteran & Penjahit Desa
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#635449]">
              Rumus konveksi pasti (0% AI) menghitung kecukupan kain dan ekstra sanggit, lalu
              mengirim Tech Pack siap jahit ke penjahit Wukirsari via WA.
            </p>
          </div>
        </section>

        {/* Gallery of Wukirsari Fabrics */}
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#241912]">
                Galeri Kain Wukirsari
              </h2>
              <p className="mt-1 text-sm text-[#635449]">
                Pilih salah satu kain sampel atau kain yang baru diunggah untuk mencoba tampilan 3D.
              </p>
            </div>
            <Link
              href="/unggah"
              className="hidden text-sm font-semibold text-[#1E3A5F] hover:underline sm:inline"
            >
              + Tambah kain baru
            </Link>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fabrics.map((fabric) => (
              <article
                key={fabric.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3D8CA] bg-white transition-all hover:border-[#9C5525]/50 hover:shadow-md"
              >
                <Link href={`/reka/${fabric.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F1EAE0]">
                  <img
                    src={fabric.texture_image_url}
                    alt={fabric.motif_name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#FAF7F2]/95 px-2.5 py-1 text-[11px] font-semibold text-[#241912] shadow-sm">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1F7A4C]" />
                    {fabric.length_cm}×{fabric.width_cm} cm
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-full bg-[#241912]/85 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F2]">
                    Pewarna {fabric.dye_type}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#9C5525]">
                        {fabric.group_name} · {fabric.code}
                      </p>
                      <h3 className="font-editorial mt-0.5 text-lg font-semibold text-[#241912]">
                        {fabric.motif_name}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#635449]">
                    {fabric.story_id}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-[#F1EAE0] pt-3.5">
                    <div>
                      <span className="block text-[11px] text-[#635449]">Harga Kain</span>
                      <span className="text-sm font-bold text-[#241912] tabular-nums">
                        {formatRupiah(fabric.price_idr)}
                      </span>
                    </div>
                    <Link
                      href={`/reka/${fabric.id}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1E3A5F] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#162C49]"
                    >
                      Putar 3D
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Honest Rule 04 footer notice */}
        <footer className="mt-14 border-t border-[#E3D8CA] pt-6 text-xs leading-relaxed text-[#635449]">
          <p>
            <strong className="text-[#241912]">Kejujuran Data & Privasi (Rule 04):</strong> Data
            desa bersumber dari Dashboard GSDI Survey 2026 (Kalurahan Wukirsari, Kode 3402090008).
            Profil kelompok pembatik dan penjahit mitra pada demo ini menggunakan kode sampel
            teranonimkan tanpa data pribadi warga.
          </p>
        </footer>
      </main>
    </div>
  );
}
