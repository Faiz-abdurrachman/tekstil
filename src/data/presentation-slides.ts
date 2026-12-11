export type StoryAct = "masalah" | "solusi" | "dampak" | "lampiran";

export interface SlideMeta {
  id: number;
  slug: string;
  act: StoryAct;
  chapter: string;
  chapterShort: string;
  title: string;
  summary: string;
}

export const STORY_ACTS: {
  id: Exclude<StoryAct, "lampiran">;
  label: string;
  startIndex: number;
}[] = [
  { id: "masalah", label: "Masalah", startIndex: 0 },
  { id: "solusi", label: "Solusi & Demo", startIndex: 3 },
  { id: "dampak", label: "Bukti & Dampak", startIndex: 5 },
];

/**
 * Public slide metadata only.
 * Stage scripts and internal Q&A notes are intentionally kept offline outside the web bundle.
 */
export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    slug: "hook-batik-giriloyo",
    act: "masalah",
    chapter: "01 Pembuka",
    chapterShort: "Pembuka",
    title: "Batik tulis 3 bulan. Pembeli online ragu checkout.",
    summary:
      "Kain tulis Giriloyo dijual Rp 800 rb sampai 2,5 jt, sementara kunjungan 45.000 wisatawan per tahun sedang turun sehingga jualan online makin penting.",
  },
  {
    id: 2,
    slug: "masalah-pembeli-online",
    act: "masalah",
    chapter: "02 Pembeli",
    chapterShort: "Pembeli",
    title: "Tahu dari online, tapi belinya tetap offline.",
    summary:
      "Di galeri fisik pembeli butuh pola kaca (baru 1 model kemeja), sedangkan di online cuma foto kain datar. Data Google mencatat 59% pembeli online kecewa.",
  },
  {
    id: 3,
    slug: "masalah-penjual-promosi",
    act: "masalah",
    chapter: "03 Penjual",
    chapterShort: "Penjual",
    title: "Kendala utama di lapangan: promosi online.",
    summary:
      "Baru 1 dari 35 pengurus yang rutin memegang konten jualan harian karena mayoritas pengurus adalah ibu pembatik senior.",
  },
  {
    id: 4,
    slug: "solusi-sanggit",
    act: "solusi",
    chapter: "04 Solusi",
    chapterShort: "Solusi",
    title: "Dari 1 foto kain, materi promosi dan ruang coba 3D langsung jadi.",
    summary:
      "Tiga alur utuh: chat bot 5 gambar + promo untuk penjual, link/QR ke baju 3D & Try-On untuk pembeli, serta cek ukuran XXL ke WA penjahit desa.",
  },
  {
    id: 5,
    slug: "demo-tryon-interaktif",
    act: "solusi",
    chapter: "05 Demo Live",
    chapterShort: "Demo Live",
    title: "Lihat di badan sebelum kain dipotong.",
    summary:
      "Perbandingan sebelum dan sesudah Try-On serta tombol buka langsung ke Studio 3D dan Kalkulator Jahit XXL.",
  },
  {
    id: 6,
    slug: "bukti-3d-ai-tepat-guna",
    act: "dampak",
    chapter: "06 Bukti & AI",
    chapterShort: "Bukti & AI",
    title: "3D dan rumus potong 0% AI. Semua teruji dan tercatat.",
    summary:
      "Data konversi 3D Shopify (+94% / +44%), Golden Eval 20/20 (0% salah motif), 85/85 tes CI, Rp 0 per scan 3D, SDLC 6 tahap, dan /api/traces.",
  },
  {
    id: 7,
    slug: "dampak-desa-pilot",
    act: "dampak",
    chapter: "07 Dampak & Pilot",
    chapterShort: "Pilot",
    title: "Ongkos jahit lebih hemat, uangnya tetap berputar di desa.",
    summary:
      "Jasa jahit mitra desa Rp 250 rb (separuh tarif luar desa), izin uji pajang 1-2 kain ber-QR di Galeri Giriloyo, dan rencana replikasi.",
  },
  {
    id: 8,
    slug: "lampiran-sumber-data-sitasi",
    act: "lampiran",
    chapter: "08 Lampiran Q&A",
    chapterShort: "Sumber Data",
    title: "Semua angka berasal dari lapangan, data resmi, dan log sistem.",
    summary:
      "Tabel verifikasi data primer wawancara Giriloyo (10 Des 2026 W1 & W2) beserta tautan langsung ke BPS Podes 2024, UN Tourism, Google, Shopify, dan bukti sistem.",
  },
];
