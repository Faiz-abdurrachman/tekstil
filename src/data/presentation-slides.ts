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
    slug: "proses-ai-sdlc",
    act: "dampak",
    chapter: "06 Proses AI & SDLC",
    chapterShort: "AI & SDLC",
    title: "Dibangun 0% ke 100% dengan 6 fase SDLC. 3D tetap 0% AI.",
    summary:
      "Orkestrasi 3 model AI (GPT 6.2 Sol, DeepSeek v4.1 Flash, Gemini Neon xHigh), 62 commit, 16 PR, 4x iterasi UI & deck, perbaikan bug AI, Eval 20/20, dan 93/93 CI.",
  },
  {
    id: 7,
    slug: "dampak-biaya-pilot",
    act: "dampak",
    chapter: "07 Biaya & Pilot",
    chapterShort: "Biaya & Pilot",
    title: "Jahit hemat di desa, biaya bisnisnya terukur.",
    summary:
      "Jasa jahit mitra desa Rp 250 rb, izin uji pajang 1-2 kain ber-QR di Giriloyo, serta rincian biaya bisnis nyata (Pilot Rp 325 rb/bln vs Bisnis Penuh WA + GPU ~Rp 1,19 jt/bln).",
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
