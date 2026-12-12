export type StoryAct = "masalah" | "solusi" | "kelanjutan" | "lampiran";

export type PinTone = "alert" | "active" | "solved" | "measured" | "pilot";

export interface ProblemPinState {
  buyer: { label: string; status: string; tone: PinTone };
  seller: { label: string; status: string; tone: PinTone };
}

export interface SlideMeta {
  id: number;
  slug: string;
  act: StoryAct;
  chapter: string;
  chapterShort: string;
  title: string;
  summary: string;
  /** Number of progressive reveal beats within this slide (1 = instant full view). */
  beats: number;
  pins: ProblemPinState;
}

export const STORY_ACTS: {
  id: Exclude<StoryAct, "lampiran">;
  label: string;
  startIndex: number;
}[] = [
  { id: "masalah", label: "Masalah & Data", startIndex: 0 },
  { id: "solusi", label: "Solusi & Demo", startIndex: 2 },
  { id: "kelanjutan", label: "Biaya & Kelanjutan", startIndex: 4 },
];

/**
 * Public slide metadata only.
 * Stage scripts and private Q&A notes stay outside the web bundle.
 */
export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    slug: "latar-belakang-masalah",
    act: "masalah",
    chapter: "01 Latar Belakang",
    chapterShort: "Masalah",
    title: "Batik tulis 3 bulan. Ditemukan online, tapi sulit dibeli jarak jauh.",
    summary:
      "Kain tulis Giriloyo dijual Rp 800 rb sampai 2,5 jt. Saat kunjungan wisata (~45.000/th) melandai, penjualan online tersendat karena foto kain datar.",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Masalah utama", tone: "alert" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Terbebani", tone: "alert" },
    },
  },
  {
    id: 2,
    slug: "data-temuan-lapangan",
    act: "masalah",
    chapter: "02 Data Temuan",
    chapterShort: "Data",
    title: "Kebutuhannya nyata. Di galeri sudah ada pola kaca.",
    summary:
      "Temuan langsung Giriloyo 10 Des 2026: pola kaca fisik 1 model, baru 1 dari 35 pengurus pegang konten harian, ongkos jahit desa Rp 250 rb vs Rp 500-700 rb kota, dan 315 UMKM vs 25 penjahit (GSDI).",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Pola kaca baru offline", tone: "alert" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Terkonfirmasi", tone: "alert" },
    },
  },
  {
    id: 3,
    slug: "solusi-alur-sanggit",
    act: "solusi",
    chapter: "03 Solusi",
    chapterShort: "Solusi",
    title: "Bot membantu penjual promosi. 3D membantu pembeli yakin.",
    summary:
      "Satu alur lurus dari 1 foto kain di Bot Telegram menjadi materi jualan multi-platform, tautan/QR baju 3D 360 derajat (0% AI), hingga cek jahit WA ke penjahit desa.",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Dijawab 3D 360°", tone: "solved" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Dijawab Bot Telegram", tone: "solved" },
    },
  },
  {
    id: 4,
    slug: "demo-live-web-3d-dan-bot",
    act: "solusi",
    chapter: "04 Demo Live",
    chapterShort: "Demo Live",
    title: "Satu kain yang sama. Siap jual di Telegram, siap putar di 3D.",
    summary:
      "Panggung demo langsung: capture frame Web 3D & Cek Jahit dengan tombol 3D Live bebas lag, disandingkan alur generate materi jualan multi-platform di Bot Telegram.",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Demo Web 3D & Jahit", tone: "active" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Demo Bot Telegram", tone: "active" },
    },
  },
  {
    id: 5,
    slug: "peran-ai-dan-biaya",
    act: "kelanjutan",
    chapter: "05 AI & Biaya",
    chapterShort: "Biaya",
    title: "AI hanya di bagian yang tepat. Biayanya terukur sejak hari pertama.",
    summary:
      "Pemisahan tegas 0% AI (3D & rumus potong = Rp 0/scan) vs AI terkendali (Rp 2.604 per kain baru, Rp 0 saat ganti promo via cache), Golden Eval 20/20, dan 93/93 unit test.",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Rp 0 / scan 3D", tone: "measured" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Rp 2.604 / kain baru", tone: "measured" },
    },
  },
  {
    id: 6,
    slug: "kelanjutan-proyek-giriloyo",
    act: "kelanjutan",
    chapter: "06 Kelanjutan",
    chapterShort: "Kelanjutan",
    title: "Dimulai dari 1-2 kain ber-QR di Galeri Giriloyo.",
    summary:
      "Rencana lanjut 3 tahap: Pilot 14 hari berbekal izin tatap muka 1-2 kain ber-QR, Bulan 2 operasional stok live & web desa, Bulan 3+ mandiri via Paguyuban/BUMDes & replikasi desa GSDI.",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Uji QR di Galeri", tone: "pilot" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Pilot 14 Hari", tone: "pilot" },
    },
  },
  {
    id: 7,
    slug: "lampiran-sumber-data-sitasi",
    act: "lampiran",
    chapter: "07 Lampiran Q&A",
    chapterShort: "Sumber Data",
    title: "Semua angka berasal dari lapangan, data resmi, dan log sistem.",
    summary:
      "Tabel verifikasi data primer wawancara Giriloyo (10 Des 2026 W1 & W2) beserta tautan langsung ke BPS Podes/GSDI, UN Tourism, Google, Shopify, dan bukti sistem.",
    beats: 1,
    pins: {
      buyer: { label: "Pembeli ragu wujud baju", status: "Data Terverifikasi", tone: "measured" },
      seller: { label: "1/35 pengurus pegang promosi", status: "Data Terverifikasi", tone: "measured" },
    },
  },
];

export const SOLUTION_STATIONS = [
  {
    id: "foto",
    step: "01",
    short: "Foto Kain",
    owner: "Penjual · Telegram",
    title: "Kirim 1 foto kain lewat Bot Telegram",
    detail:
      "Pengurus tidak perlu mengetik prompt atau kode kain. Cukup kirim foto, lalu koreksi harga, ukuran, dan pewarna lewat tombol.",
    metric: "Berbasis tombol · ramah pengurus",
    pin: "seller" as const,
  },
  {
    id: "kit",
    step: "02",
    short: "Kit Multi-Platform",
    owner: "Bot · AI + Cache",
    title: "5 kartu jualan + caption IG, TikTok, WA, Shopee",
    detail:
      "Kartu 1 kain asli + 4 ilustrasi baju (Kemeja Pjg, Kemeja Pdk, Outer, Tunik) dengan pilihan promo 0/5/10/15% siap unggah.",
    metric: "Sekali generate · ubah promo Rp 0",
    pin: "seller" as const,
  },
  {
    id: "3d",
    step: "03",
    short: "Pratinjau 3D 360°",
    owner: "Pembeli · Browser HP",
    title: "Pengganti pola kaca langsung di HP pembeli",
    detail:
      "Link dan QR membuka baju 3D 360° di browser tanpa install aplikasi. Motif 100% piksel kain asli (0% AI) agar canting tidak berubah.",
    metric: "0% AI · Rp 0 per kunjungan",
    pin: "buyer" as const,
  },
  {
    id: "jahit",
    step: "04",
    short: "Cek Jahit WA Desa",
    owner: "Pembeli → Penjahit Desa",
    title: "Cek kain 2,5 m cukup sampai XXL lalu pesan jahit",
    detail:
      "Rumus potong sanggit menghitung kebutuhan kain secara deterministik dan meneruskan detail order ke WA penjahit mitra desa (~Rp 250 rb).",
    metric: "Hemat separuh tarif kota",
    pin: "buyer" as const,
  },
] as const;

export const DEMO_CHANNELS = [
  {
    id: "instagram",
    label: "IG Feed",
    ratio: "1080 × 1080 (1:1)",
    deliverable: "Album 5 slide: Slide 1 foto kain asli + 4 simulasi potongan baju + QR 3D",
    captionSample:
      "Batik Tulis Wahyu Tumurun (2,5 × 1,10 m · proses 2-3 bln). Penasaran jatuhnya kalau dijahit? Putar 3D 360° di tautan bio sebelum kain dipotong.",
  },
  {
    id: "tiktok",
    label: "TikTok / Story",
    ratio: "1080 × 1920 (9:16)",
    deliverable: "Kartu vertikal siap unggah + hook singkat & tombol tautan ruang coba 3D",
    captionSample:
      "Kain tulis Rp 1,2 jt dari Giriloyo. Geser lihat 4 model bajunya, lalu cek ukuran S-XXL langsung dari HP sebelum pesan jahit ke desa.",
  },
  {
    id: "whatsapp",
    label: "WA Status",
    ratio: "9:16 & Ringkas",
    deliverable: "Gambar ringan siap teruskan ke grup pelanggan & reseller + format pesan balas cepat",
    captionSample:
      "Ready 1 lembar batik tulis Giriloyo (2,5 m cukup sampai XXL). Bisa lihat pratinjau 3D dulu dan sekalian jahit di mitra desa Rp 250 rb.",
  },
  {
    id: "shopee",
    label: "Shopee",
    ratio: "1000 × 1000 (1:1)",
    deliverable: "Foto produk katalog bersih + deskripsi spesifikasi ukuran, pewarnaan jujur, & opsi jahit",
    captionSample:
      "Batik Tulis Asli Kampung Batik Giriloyo | Ukuran 250×110 cm | Termasuk QR Pratinjau 3D & estimasi potong sanggit S-XXL.",
  },
] as const;

export const COST_VOLUME_PRESETS = [25, 50, 100, 125] as const;
export const AI_KIT_COST_PER_NEW_FABRIC_IDR = 2604;
export const WORKER_MONTHLY_BASE_IDR = 65000;

export const ROADMAP_STATIONS = [
  {
    id: "pilot",
    step: "01",
    horizon: "14 Hari Pertama",
    tag: "IZIN TATAP MUKA · 10 DES 2026",
    title: "Uji Pajang 1-2 Kain Ber-QR di Galeri Giriloyo",
    summary:
      "Memulai kecil di rak galeri Paguyuban tanpa mengganggu operasional, mendampingi 1 pengurus aktif dan 3 reseller lepas memakai Bot Telegram.",
    bullets: [
      "Pasang stiker pricetag + QR 3D pada 1-2 kain pilihan di Galeri Giriloyo.",
      "Ukur langsung: waktu buat kit jualan (< 1 menit), jumlah scan QR/klik 3D, dan inquiry jahit ke penjahit desa.",
      "Gerbang Go/No-Go: lanjut ke skala penuh hanya jika pengurus mandiri < 2 menit per kain.",
    ],
    badge: "Bukan klaim penjualan hari ini · target verifikasi lapangan",
  },
  {
    id: "desa",
    step: "02",
    horizon: "Bulan 2",
    tag: "OPERASIONAL PENUH GALERI & RESELLER",
    title: "Status Stok Live & Tanam 3D di Web Desa",
    summary:
      "Menutup kendala reseller lepas dan menyambungkan SANGGIT langsung ke aset digital yang sudah ramai di Giriloyo.",
    bullets: [
      "Worker bot 24 jam (Dockerfile.bot) + status stok real-time (Tersedia / Dipesan / Terjual) cegah double-order.",
      "Tanam tombol 'Lihat Baju 3D' langsung di katalog batikgiriloyo.id / batiktulisgiriloyo.com.",
      "Integrasi daftar penjahit mitra desa (~Rp 250 rb/baju) agar ongkos jahit tetap berputar di desa.",
    ],
    badge: "Menempel di alur web & WA desa yang sudah berjalan",
  },
  {
    id: "mandiri",
    step: "03",
    horizon: "Bulan 3+",
    tag: "KEBERLANJUTAN & REPLIKASI GSDI",
    title: "Mandiri via BUMDes + Replikasi Sentra Kain",
    summary:
      "Skema biaya dua lapis agar fitur inti tetap gratis bagi pembatik desa dan arsitektur bisa direplikasi lintas sentra.",
    bullets: [
      "Desa gratis fitur inti; biaya kredit AI + worker (~Rp 150-300 rb/bln) ditopang kas kolektif Paguyuban / BUMDes Wukir Raya (< harga 1 kain).",
      "Subsidi silang dari paket Pro berbayar untuk butik komersial & modul seragam B2B (Rp 99-249 rb/bln).",
      "Arsitektur agnostik motif: siap direplikasi ke Tenun Lurik Klaten dan Batik Kulon Progo.",
    ],
    badge: "Tanpa potongan komisi per lembar dari pembatik",
  },
] as const;
