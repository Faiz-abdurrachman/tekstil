import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Landmark,
  MapPin,
  Ruler,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";

export const metadata = {
  title: "Warisan Desa & Studi Kasus Giriloyo — SANGGIT",
  description:
    "Profil Kalurahan Wukirsari & Kampung Batik Tulis Giriloyo, sejarah kebangkitan pascagempa 2006, penghargaan resmi, temuan riset lapangan 10 Desember 2026, alur penjualan, dan kamus istilah batik tulis.",
};

const AWARDS = [
  {
    year: "Nov 2024",
    title: "UN Tourism (UNWTO) Best Tourism Villages 2024",
    issuer: "Organisasi Pariwisata Dunia PBB · Cartagena, Kolombia",
    detail:
      "Dinobatkan sebagai salah satu Desa Wisata Terbaik Dunia berkat pelestarian batik tulis & wayang kulit berbasis masyarakat (community-based tourism).",
    badge: "Internasional",
    tone: "jelly-badge-indigo",
  },
  {
    year: "2023",
    title: "Juara 1 ADWI — Kategori Desa Wisata Maju",
    issuer: "Kementerian Pariwisata & Ekonomi Kreatif RI",
    detail:
      "Peringkat pertama nasional Anugerah Desa Wisata Indonesia yang menjadi pijakan Wukirsari mewakili Indonesia di kancah UN Tourism.",
    badge: "Nasional",
    tone: "jelly-badge-sogan",
  },
  {
    year: "DIY",
    title: "Desa Mandiri Budaya / Kalurahan Budaya",
    issuer: "Pemda DIY & Kabupaten Bantul",
    detail:
      "Satu kalurahan yang merawat dua Warisan Budaya Tak Benda UNESCO sekaligus: Batik Tulis (Giriloyo) dan Wayang Kulit / Tatah Sungging (Pucung).",
    badge: "Provinsi DIY",
    tone: "jelly-badge-mint",
  },
];

const FIELD_STATS = [
  {
    value: "Rp 800 rb – 2,5 jt",
    label: "Harga batik tulis manual",
    note: "Proses 2–3 bulan · 2× pembatikan & 2× pewarnaan (W2)",
    accent: "text-[#9C5525]",
  },
  {
    value: "2,5 m × 1,05–1,10 m",
    label: "Ukuran kain standar",
    note: "Lembaran utuh siap potong, cukup hingga ukuran XXL (W2)",
    accent: "text-[#1E3A5F]",
  },
  {
    value: "~100–125 ptg/bln",
    label: "Penjualan galeri Paguyuban",
    note: "November terjual 120 kain; puncak sempat ~200 potong (W1 & W2)",
    accent: "text-[#1E1510]",
  },
  {
    value: "~45.000 / thn",
    label: "Kunjungan wisatawan",
    note: "~4.000/bln; ramai Senin–Jumat study tour sekolah & rombongan (W2)",
    accent: "text-[#1E3A5F]",
  },
  {
    value: "Rp 250 rb / baju",
    label: "Jasa jahit mitra desa",
    note: "Separuh tarif luar desa yang mencapai Rp 500–700 rb/baju (W2)",
    accent: "text-[#1F7A4C]",
  },
  {
    value: "1 dari 35",
    label: "Pengurus penggerak digital",
    note: "Mayoritas pengurus adalah ibu pembatik; promosi harian masih terbatas SDM (W2)",
    accent: "text-[#9C5525]",
  },
];

const FIELD_VALIDATIONS = [
  {
    tag: "Validasi Visualisasi Offline → Online",
    title: "Melengkapi Pola Kaca Kerangka Baju di Galeri",
    body: "Di Galeri Paguyuban Giriloyo, pengurus sudah memakai pola kaca kerangka baju (didemokan pada motif Semen Gurda) agar pembeli offline bisa membayangkan bentuk baju. SANGGIT melengkapi inisiatif ini untuk calon pembeli jarak jauh lewat baju 3D 360° dan Try-On di badan.",
  },
  {
    tag: "Nilai Tambah Ekonomi Desa",
    title: "Penjahit Mitra Lokal Wukirsari Lebih Hemat Separuh Harga",
    body: "Wawancara lapangan mengungkap jasa jahit mitra lokal desa hanya sekitar Rp 250 rb/baju (separuh tarif luar desa Rp 500–700 rb/baju). SANGGIT menghubungkan kalkulator ukuran kain langsung ke WhatsApp penjahit desa agar nilai tambah tetap berputar di Wukirsari.",
  },
  {
    tag: "Akar Masalah Distribusi Digital",
    title: "Peringkat #1 Organik untuk Survei, Namun Transaksi Online Tertahan",
    body: "Website (batikgiriloyo.id / .com), Instagram, dan TikTok menjadi pintu survei utama wisatawan, tetapi transaksi jarak jauh masih jarang karena calon pembeli ragu membayangkan jadinya baju dan pembuatan materi promosi rutin bergantung pada segelintir pengurus.",
  },
  {
    tag: "Komitmen Pilot Lapangan",
    title: "Disetujui Uji Pajang 1–2 Kain Ber-QR di Galeri Paguyuban",
    body: "Pengurus senior (W2) menilai pratinjau baju 3D dan kit jualan relevan membantu promosi online serta memberi izin uji pajang awal 1–2 kain ber-QR langsung di rak Galeri Paguyuban Giriloyo.",
  },
];

const SELLING_CHANNELS = [
  {
    num: "01",
    title: "Gazebo / Showroom Paguyuban (Galeri Kolektif)",
    badge: "Konsinyasi · 12 Kelompok",
    steps: [
      "Kelompok pembatik menitipkan kain batik tulis lembaran (2,5 m × 1,05–1,10 m) di galeri bersama milik masyarakat.",
      "Pengurus dan pembatik bergantian memandu wisatawan (sekitar 45.000 tamu/tahun) yang belajar membatik lalu melihat rak kain.",
      "Untuk membantu pembeli membayangkan hasil baju, pengurus menempelkan pola kaca fisik di atas kain sebelum difoto pembeli.",
    ],
    friction:
      "Pembeli ragu mengambil keputusan cepat pada kain Rp 800 rb–2,5 jt jika belum melihat wujud jadinya saat dikenakan, belum yakin kecukupan ukuran XXL, atau bingung mencari penjahit yang paham pola sanggit.",
    solution:
      "Scan stiker QR di rak galeri → pembeli langsung memutar 4 model baju 3D 360° bermotif asli (0% AI), mencoba Try-On di HP sendiri, lalu mengecek rumus meteran kain dan terhubung ke WA penjahit desa.",
  },
  {
    num: "02",
    title: "Sistem Penjualan Terbuka (Pengurus & Reseller Berbasis Fee)",
    badge: "Promosi Online · 1/35 SDM",
    steps: [
      "Paguyuban menerapkan sistem terbuka: siapa pun (pengurus maupun reseller luar) boleh memotret dan memasarkan stok kain untuk mendapatkan fee saat terjadi transaksi.",
      "Aktivitas konten harian di IG, TikTok, dan web saat ini masih terpusat pada segelintir pengurus muda.",
    ],
    friction:
      "Menyiapkan foto baju, variasi potongan, harga promo, dan caption lintas kanal satu per satu memakan waktu sehingga banyak pembatik dan reseller belum sanggup rutin berjualan online.",
    solution:
      "Bot Telegram berbasis tombol mengubah 1 foto kain menjadi 5 kartu siap-post (kain asli + 4 model baju), harga promo 0/5/10/15%, caption IG/TikTok/WA/Shopee, dan tautan baju 3D publik.",
  },
  {
    num: "03",
    title: "Jualan Jarak Jauh via Website, Instagram, TikTok & WA",
    badge: "Survei Online #1 Organik",
    steps: [
      "Calon pembeli luar kota menemukan Kampung Batik Giriloyo dari pencarian Google, web, Instagram, dan TikTok.",
      "Transaksi jarak jauh sejauh ini lebih sering terjadi pada pelanggan lama atau relasi butik yang sudah percaya sejak lama.",
    ],
    friction:
      "Pembeli baru ragu checkout kain lembaran jarak jauh dari foto datar semata, apalagi jika belum pernah melihat jatuhnya motif di badan atau belum yakin kecukupan kain.",
    solution:
      "Setiap postingan membawa 1 tautan 3D interaktif yang ringan dibuka di browser 4G tanpa install aplikasi, dilengkapi cerita filosofi dwibahasa (ID/EN) dan kalkulator ukuran pasti.",
  },
  {
    num: "04",
    title: "Pengiriman Kain ke Butik Kota vs Jahit Langsung di Desa",
    badge: "Nilai Tambah Lokal",
    steps: [
      "Mayoritas pembeli membawa pulang kain lembaran lalu menjahitkannya di luar desa (tarif Rp 500–700 rb/baju) atau memesan lewat butik kota.",
      "Padahal di Wukirsari tersedia penjahit mitra desa dengan ongkos sekitar Rp 250 rb/baju yang hasilnya rapi dan sudah terbiasa menangani batik tulis.",
    ],
    friction:
      "Minimnya kepastian kecukupan kain dan gambaran potongan di awal membuat banyak wisatawan menunda jahit di desa.",
    solution:
      "Kalkulator Jahit 0% AI memverifikasi kecukupan kain hingga XXL plus opsi sanggit/kombinasi polos, lalu menyusun pesan WhatsApp siap kirim ke penjahit mitra Wukirsari agar nilai tambah tetap tinggal di desa.",
  },
];

const GLOSSARY = [
  {
    term: "Mori Primisima & Sutra",
    meaning:
      "Kain putih bahan dasar batik. Primisima adalah katun tenun paling halus dan rapat; bahan sutra lebih jatuh namun sangat sensitif panas saat mencanting/nglorod.",
  },
  {
    term: "Nyorek / Mola",
    meaning:
      "Tahap menggambar atau menjiplak pola dasar motif batik dengan pensil di atas kain putih sebelum dicanting.",
  },
  {
    term: "Nglowong (Klowongan)",
    meaning:
      "Menorehkan malam (lilin panas) dengan canting tulis mengikuti garis luar motif. Dulu pembatik Giriloyo sering menjual kain hanya sampai tahap ini ke juragan.",
  },
  {
    term: "Isen-isen",
    meaning:
      "Mengisi detail halus di dalam bidang motif, seperti titik-titik (cecek) dan garis halus (sawut), yang menentukan kehalusan dan nilai batik tulis.",
  },
  {
    term: "Nembok",
    meaning:
      "Menutup bagian tertentu kain dengan malam tebal agar bagian tersebut tetap putih atau terlindungi dari warna saat dicelup.",
  },
  {
    term: "Medel / Nyelup / Nyoga",
    meaning:
      "Proses pencelupan kain ke bak pewarna secara berulang (terutama pewarna alam) untuk mendapatkan kepekatan warna yang diinginkan.",
  },
  {
    term: "Nglorod",
    meaning:
      "Merebus kain di air mendidih agar seluruh lapisan malam luruh bersih sehingga corak batik tulis muncul utuh.",
  },
  {
    term: "Pewarna Alam vs Sintetis",
    meaning:
      "Pewarna alam khas Giriloyo memakai kulit kayu tingi, tegeran, mahoni, jolawe, secang, dan pasta daun Indigofera (tom) dengan warna lembut klasik. Sintetis (naphtol/remasol) lebih cerah dan cepat.",
  },
  {
    term: "Pakem Mataraman",
    meaning:
      "Motif klasik berakar Keraton Yogyakarta seperti Sido Mukti, Sido Asih, Truntum, Wahyu Tumurun, Parang, dan Kawung. SANGGIT melarang AI menebak nama pakem tanpa konfirmasi pengrajin.",
  },
  {
    term: "Sanggit",
    meaning:
      "Teknik jahit presisi untuk menyambungkan motif kiri dan kanan pada garis kancing depan, saku, dan sambungan agar tidak terpotong patah. Membutuhkan tambahan panjang kain ekstra.",
  },
];

export default function StudiKasusPage() {
  return (
    <div className="relative min-h-screen">
      <TopNav />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6 sm:py-10">
        {/* Hero Header */}
        <section className="liquid-glass p-6 sm:p-8">
          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="jelly-badge-sogan inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold">
                <Landmark className="h-3.5 w-3.5 shrink-0" />
                Warisan Desa · Kode Desa 3402090008
              </span>
              <span className="jelly-badge-indigo inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold">
                <Award className="h-3.5 w-3.5 shrink-0" />
                UN Tourism Best Tourism Villages 2024
              </span>
              <span className="jelly-badge-mint inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                Tervalidasi Lapangan · 10 Des 2026
              </span>
            </div>

            <h1 className="font-editorial text-3xl font-semibold leading-[1.15] tracking-tight text-[#1E1510] sm:text-4xl">
              Kalurahan Wukirsari &amp; Kampung Batik Tulis Giriloyo
            </h1>

            <p className="max-w-3xl text-[14.5px] leading-relaxed text-[#5A4A3F]">
              Kisah sentra batik tulis Mataraman di kaki Makam Raja-Raja Imogiri, Bantul — mulai
              dari kebangkitan paguyuban pascagempa 2006, prestasi tingkat dunia, temuan wawancara
              lapangan langsung bersama pengurus Paguyuban Giriloyo (10 Desember 2026), hingga cara
              SANGGIT memperkuat pemasaran digital dan ekosistem penjahit desa.
            </p>

            {/* Quick Anchor Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="#profil-desa"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
              >
                1. Profil &amp; Sejarah
              </a>
              <a
                href="#penghargaan"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
              >
                2. Penghargaan Resmi
              </a>
              <a
                href="#temuan-lapangan"
                className="jelly-btn-primary inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-semibold"
              >
                3. Temuan Lapangan (10 Des 2026)
              </a>
              <a
                href="#alur-jualan"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
              >
                4. Alur Penjualan
              </a>
              <a
                href="#kamus-batik"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
              >
                5. Kamus Istilah Batik
              </a>
              <a
                href="#lokasi-maps"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#1E3A5F]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Lokasi Galeri
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 1: PROFIL DESA & SEJARAH */}
        <section id="profil-desa" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-indigo flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                1. Profil Kalurahan Wukirsari &amp; Kampung Batik Giriloyo
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Data BPS Podes 2024 · Peta Desa GSDI (Kode 3402090008) &amp; Observasi Lapangan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1E3A5F]">18.563</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Jiwa · 16 padukuhan</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#9C5525]">315</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">UMKM batik (#1 desa)</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1E1510]">25</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Penjahit desa</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1F7A4C]">95/100</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Skor Digital 4G/5G</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1E3A5F]">~45.000</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Wisatawan / tahun</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#9C5525]">35</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Pengurus · 12 kelompok</p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="liquid-glass space-y-3 p-5 sm:p-6 lg:col-span-5">
              <span className="jelly-badge-sogan inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold">
                Ekosistem Kalurahan Wukirsari
              </span>
              <h3 className="font-editorial text-xl font-semibold text-[#1E1510]">
                16 Padukuhan · 3 Dusun Sentra Batik Tulis
              </h3>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#5A4A3F]">
                <li>
                  <strong className="text-[#1E1510]">Kalurahan Wukirsari</strong> (Kapanewon
                  Imogiri, Bantul) menaungi <strong>16 padukuhan</strong>: 3 dusun pelestari batik
                  (<strong>Kampung Batik Giriloyo</strong>), 3 dusun sentra{" "}
                  <strong>Wayang Kulit</strong>, dan wisata alam <strong>Watu Gagak</strong> di
                  Singosaren.
                </li>
                <li>
                  <strong className="text-[#1E1510]">Kampung Batik Tulis Giriloyo</strong>{" "}
                  terkonsentrasi di <strong>Giriloyo</strong>, <strong>Karang Kulon</strong>, dan{" "}
                  <strong>Cengkehan</strong> — tempat pembatik perempuan merawat batik tulis
                  tradisional Keraton Mataram secara turun-temurun.
                </li>
                <li>
                  Dikelola secara gotong royong berbasis masyarakat (<em>community-based tourism</em>
                  ) melalui <strong>Paguyuban Batik Tulis Giriloyo</strong> sejak 2008.
                </li>
              </ul>
            </div>

            <div className="liquid-glass space-y-3.5 p-5 sm:p-6 lg:col-span-7">
              <span className="jelly-badge-indigo inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold">
                3 Babak Sejarah Kampung Batik Giriloyo
              </span>
              <div className="space-y-3">
                <div className="liquid-subcard p-3.5">
                  <p className="text-xs font-bold text-[#1E3A5F]">
                    1. Abad ke-17 · Akar Keraton &amp; Makam Raja-Raja Imogiri
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                    Berada di kaki Kompleks Makam Raja-Raja Mataram Imogiri (era Sultan Agung),
                    warga setempat banyak menjadi <em>abdi dalem</em> dan belajar membatik pakem
                    Mataraman langsung dari lingkungan keraton.
                  </p>
                </div>
                <div className="liquid-subcard p-3.5">
                  <p className="text-xs font-bold text-[#9C5525]">
                    2. Era Lama · Puluhan Tahun Menjadi &ldquo;Buruh Canting&rdquo;
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                    Sampai awal 2000-an, pembatik Giriloyo umumnya hanya mengerjakan kain setengah
                    jadi (<em>klowongan</em>) lalu disetor murah ke juragan/pengepul kota
                    (Malioboro, Beringharjo, Solo). Pewarnaan dan margin besar dinikmati pihak luar.
                  </p>
                </div>
                <div className="liquid-subcard p-3.5">
                  <p className="text-xs font-bold text-[#1F7A4C]">
                    3. Gempa 27 Mei 2006 → Kebangkitan Paguyuban &amp; Gazebo 2008
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                    Gempa Bantul meluluhlantakkan Wukirsari. Warga bangkit menguasai seluruh rantai
                    produksi hingga pewarnaan dan pemasaran mandiri melalui{" "}
                    <strong>Paguyuban Batik Tulis Giriloyo</strong> dan{" "}
                    <strong>Gazebo Wisata</strong> (berdiri 2008) hingga menjuarai UN Tourism 2024.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: PENGHARGAAN RESMI */}
        <section id="penghargaan" className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-sogan flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <Award className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                2. Penghargaan Resmi Terverifikasi
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Rekam jejak yang membawa puluhan ribu tamu wisata setiap tahun ke Wukirsari
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {AWARDS.map((a) => (
              <article key={a.title} className="liquid-glass flex flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`${a.tone} rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>
                    {a.badge}
                  </span>
                  <span className="font-mono-num text-xs font-semibold text-[#5A4A3F]">
                    {a.year}
                  </span>
                </div>
                <h3 className="font-editorial mt-3 text-lg font-semibold leading-snug text-[#1E1510]">
                  {a.title}
                </h3>
                <p className="mt-1 text-[11px] font-semibold text-[#9C5525]">{a.issuer}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#5A4A3F]">{a.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 3: TEMUAN RISET LAPANGAN PRIMER (10 DES 2026) */}
        <section id="temuan-lapangan" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-mint flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                3. Temuan Riset Lapangan Primer (10 Desember 2026)
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Hasil kunjungan &amp; wawancara langsung di Gazebo Paguyuban Giriloyo dengan 2
                pengurus inti (kode anonim W1 &amp; W2 sesuai kaidah privasi)
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {FIELD_STATS.map((item) => (
              <div key={item.label} className="liquid-glass p-5">
                <p className={`font-mono-num text-2xl font-bold ${item.accent}`}>{item.value}</p>
                <p className="mt-1 text-sm font-semibold text-[#1E1510]">{item.label}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A4A3F]">{item.note}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {FIELD_VALIDATIONS.map((v) => (
              <article key={v.title} className="liquid-glass space-y-2 p-5">
                <span className="jelly-badge-indigo inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold">
                  {v.tag}
                </span>
                <h3 className="font-editorial text-lg font-semibold leading-snug text-[#1E1510]">
                  {v.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#5A4A3F]">{v.body}</p>
              </article>
            ))}
          </div>

          {/* Real Field Documentation Gallery (10 Dec 2026 · Rule 04 Safe) */}
          <div className="liquid-glass space-y-3.5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#9C5525]">
                  Dokumentasi Kunjungan Lapangan · 10 Desember 2026
                </p>
                <p className="text-xs text-[#5A4A3F]">
                  Foto asli lokasi Kampung Batik Giriloyo &amp; Galeri Paguyuban (tanpa menampilkan wajah narasumber sesuai Rule 04)
                </p>
              </div>
              <span className="jelly-badge-mint rounded-full px-3 py-0.5 text-[11px] font-bold">
                Bukti Primer
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  src: "/dokumentasi/plang-giriloyo.jpg",
                  title: "Gerbang Kampung Batik Giriloyo",
                  caption: "Penanda lokasi Wukirsari & plakat UN Tourism Best Tourism Villages.",
                },
                {
                  src: "/dokumentasi/pola-kaca-galeri.jpg",
                  title: "Pola Kaca Kemeja di Galeri",
                  caption: "Alat bantu fisik (1 model kemeja) di depan rak kain tulis Paguyuban.",
                },
                {
                  src: "/dokumentasi/galeri-rak-giriloyo.jpg",
                  title: "Rak Pajangan Galeri Giriloyo",
                  caption: "Lokasi rencana uji pajang awal 1-2 lembar kain ber-QR SANGGIT.",
                },
                {
                  src: "/dokumentasi/pakem-sertifikat.jpg",
                  title: "Sertifikat & Katalog Pakem Parang",
                  caption: "Alasan SANGGIT mengunci 0% halusinasi penamaan pakem batik.",
                },
              ].map((photo) => (
                <figure
                  key={photo.src}
                  className="overflow-hidden rounded-2xl border border-[#E5D7C6] bg-white/90"
                >
                  <div className="h-40 w-full overflow-hidden bg-[#FAF7F2]">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <figcaption className="p-3">
                    <p className="text-xs font-bold text-[#1E1510]">{photo.title}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#5A4A3F]">
                      {photo.caption}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: ALUR JUALAN SAAT INI & KENAPA JUAL KAIN LEMBARAN */}
        <section id="alur-jualan" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-indigo flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <Store className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                4. Mengapa Kain Lembaran &amp; Alur Penjualan Riil di Lapangan
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                SANGGIT dirancang masuk ke kebiasaan kerja pengurus dan pembatik, bukan memaksa
                sistem baru yang rumit
              </p>
            </div>
          </div>

          {/* Why raw cloth instead of ready-to-wear */}
          <div className="liquid-glass border-l-4 border-l-[#9C5525] p-5 sm:p-6">
            <h3 className="font-editorial text-lg font-semibold text-[#1E1510]">
              Kenapa Giriloyo Menjual Kain Lembaran (Bukan Baju Jadi)?
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="liquid-subcard p-3.5">
                <p className="text-xs font-bold text-[#9C5525]">Proses Tulis Manual 2–3 Bulan</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Satu lembar kain 2,5 m × 1,05–1,10 m dikerjakan manual lewat 2× pembatikan dan 2×
                  pewarnaan sehingga setiap lembar bersifat unik (1 kain = 1 karya).
                </p>
              </div>
              <div className="liquid-subcard p-3.5">
                <p className="text-xs font-bold text-[#1E3A5F]">Nilai Karya Rp 800 rb – 2,5 jt</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Kain tulis halus memiliki nilai seni tinggi dan sering dibeli untuk seragam acara
                  adat, busana resmi, maupun koleksi jangka panjang.
                </p>
              </div>
              <div className="liquid-subcard p-3.5">
                <p className="text-xs font-bold text-[#B42318]">Risiko Modal Macet Jika Dipotong</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Jika kain mahal sudah terlanjur dipotong jadi ukuran M lalu pembeli berukuran XXL,
                  kain tidak bisa dikembalikan menjadi lembaran. Maka kain wajib dijual utuh dulu.
                </p>
              </div>
            </div>
          </div>

          {/* 4 Channels */}
          <div className="grid gap-4 lg:grid-cols-2">
            {SELLING_CHANNELS.map((ch) => (
              <article key={ch.num} className="liquid-glass flex flex-col space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-num flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1E3A5F] text-xs font-bold text-white">
                      {ch.num}
                    </span>
                    <h3 className="font-editorial text-base font-semibold leading-snug text-[#1E1510]">
                      {ch.title}
                    </h3>
                  </div>
                  <span className="jelly-badge-sogan shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                    {ch.badge}
                  </span>
                </div>

                <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#5A4A3F]">
                  {ch.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>

                <div className="mt-auto space-y-2 pt-2">
                  <div className="rounded-2xl border border-[#B42318]/20 bg-[#FEF3F2]/90 p-3 text-xs leading-relaxed text-[#7A271A]">
                    <strong>Titik Friksi Saat Ini:</strong> {ch.friction}
                  </div>
                  <div className="rounded-2xl border border-[#1F7A4C]/25 bg-[#ECFDF3]/90 p-3 text-xs leading-relaxed text-[#14532D]">
                    <strong>Peran SANGGIT:</strong> {ch.solution}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 5: KAMUS ISTILAH BATIK */}
        <section id="kamus-batik" className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-sogan flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                5. Kamus 10 Istilah Batik Tulis Giriloyo
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Kosakata autentik proses mencanting, pewarnaan alam, pakem Mataraman, dan teknik
                jahit sanggit
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {GLOSSARY.map((g) => (
              <div key={g.term} className="liquid-glass p-4">
                <p className="text-xs font-bold text-[#1E3A5F]">{g.term}</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#5A4A3F]">{g.meaning}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: PETA LOKASI PUBLIK & CTA */}
        <section id="lokasi-maps" className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-indigo flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <MapPin className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                Kunjungi Kampung Batik Giriloyo, Wukirsari
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                ±13 km selatan Kota Yogyakarta (~30–40 menit) · Gazebo Wisata buka 08.00–16.00 WIB
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Kampung+Batik+Tulis+Giriloyo+Karang+Kulon+Wukirsari+Bantul"
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass jelly-card-hover flex flex-col justify-between p-4"
            >
              <div>
                <span className="jelly-badge-indigo inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                  Galeri Utama
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  Gazebo &amp; Galeri Giriloyo
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Jl. Imogiri Timur KM 14, Dusun Karang Kulon, Wukirsari, Bantul.
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                Buka Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>

            <a
              href="https://www.google.com/maps/search/?api=1&query=Penjahit+Wukirsari+Imogiri+Bantul"
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass jelly-card-hover flex flex-col justify-between p-4"
            >
              <div>
                <span className="jelly-badge-sogan inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                  Jejaring Mitra
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  Penjahit Lokal Wukirsari
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Sekitar Karang Kulon &amp; Imogiri · jasa jahit mitra lokal ~Rp 250 rb/baju.
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9C5525]">
                Cari di Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>

            <a
              href="https://www.google.com/maps/search/?api=1&query=Kantor+Kalurahan+Wukirsari+Imogiri+Bantul"
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass jelly-card-hover flex flex-col justify-between p-4"
            >
              <div>
                <span className="jelly-badge-mint inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                  Kalurahan &amp; BUMDes
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  Kantor Kalurahan &amp; BUMDes Wukir Raya
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Dusun Nogosari I, Wukirsari (±5 menit dari Kampung Batik Giriloyo).
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F7A4C]">
                Buka Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>

          {/* Action CTAs into live product */}
          <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-editorial text-lg font-semibold text-[#1E1510]">
                Coba Langsung Pratinjau Batik Tulis Giriloyo
              </p>
              <p className="text-xs text-[#5A4A3F]">
                Putar 3D 360° tanpa install app, uji kecukupan pola jahit XXL, atau lihat deck
                presentasi proyek.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/reka/kain_wkr_001"
                className="jelly-btn-primary jelly-interactive inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                Studio 3D &amp; Try-On
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/jahit/kain_wkr_001"
                className="jelly-btn-glass jelly-interactive inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold text-[#1E1510] sm:text-sm"
              >
                <Scissors className="h-4 w-4" />
                Cek Rumus Jahit
              </Link>
              <Link
                href="/"
                className="jelly-btn-glass jelly-interactive inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold text-[#1E1510] sm:text-sm"
              >
                <Compass className="h-4 w-4" />
                Kembali ke Koleksi
              </Link>
            </div>
          </div>
        </section>

        <footer className="liquid-subcard flex items-start gap-2.5 p-4 text-xs leading-relaxed text-[#5A4A3F]">
          <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-[#9C5525]" />
          <p>
            <strong className="text-[#1E1510]">Transparansi Sumber Data:</strong> Profil desa
            bersumber dari BPS Podes 2024 / Peta Desa GSDI (Kalurahan Wukirsari, Kode{" "}
            <span className="font-mono-num">3402090008</span>), pengumuman resmi UN Tourism Best
            Tourism Villages 2024 &amp; ADWI 2023, serta wawancara lapangan langsung di Kampung
            Batik Tulis Giriloyo pada 10 Desember 2026 bersama dua pengurus inti (ditampilkan dengan
            kode anonim W1 dan W2 untuk menjaga privasi narasumber).
          </p>
        </footer>
      </main>
    </div>
  );
}
