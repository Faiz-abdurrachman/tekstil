import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  Landmark,
  MapPin,
  MessageSquare,
  Ruler,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { WaOutreachTemplates } from "@/components/WaOutreachTemplates";

export const metadata = {
  title: "Studi Kasus Wukirsari & Giriloyo — SANGGIT",
  description:
    "Profil lengkap Kalurahan Wukirsari & Kampung Batik Tulis Giriloyo, sejarah, penghargaan resmi, alur jualan 4 kanal saat ini, kamus batik, dan panduan pengumpulan data primer lapangan.",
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

const SELLING_CHANNELS = [
  {
    num: "01",
    title: "Gazebo / Showroom Paguyuban (Jantung Jualan Kolektif)",
    badge: "Konsinyasi + Piket Bergilir",
    steps: [
      "12 kelompok pembatik mendapat kuota menitipkan kain batik tulis (sistem konsinyasi / titip jual) lengkap dengan label kelompok dan harga.",
      "Pengurus & pembatik menjaga galeri dan memandu wisatawan secara bergiliran (piket).",
      "Wisatawan datang → sering ikut paket edukasi membatik (mulai ~Rp25.000) → masuk melihat rak ratusan kain lembaran (±200–250 × 105–115 cm).",
      "Interaksi riil: ibu penjaga membentangkan kain di dada/bahu pembeli sambil menjelaskan motif dan pewarna.",
    ],
    friction:
      "Tembok Imajinasi: pembeli bingung membayangkan kain Rp500rb–Rp1,5jt jadinya seperti apa saat dipotong jadi kemeja/tunik, ragu cukup untuk ukuran XL/sanggit, dan bingung harus jahit ke mana.",
    solution:
      "Cukup scan QR kain di rak Gazebo → pembeli langsung putar 4 model baju 3D 360° bermotif asli, coba Try-On di fotonya sendiri, lalu cek meteran kain dan teruskan ke penjahit desa.",
  },
  {
    num: "02",
    title: "Rumah & Workshop Pembatik di Gang Dusun",
    badge: "Jual Langsung di Teras",
    steps: [
      "Sepanjang gang Dusun Giriloyo, Karang Kulon, dan Cengkehan, rumah warga merangkap bengkel canting sekaligus galeri rumahan.",
      "Pembeli melihat proses mencanting langsung lalu menawar dan memilih kain lembaran di rumah pembatik.",
    ],
    friction:
      "Kain setengah jadi atau lembaran baru selesai nglorod belum pernah dipotret rapi; saat pembeli tidak jadi beli hari itu, tidak ada tautan 3D/katalog yang bisa dibawa pulang untuk diskusi dengan keluarga/kantor.",
    solution:
      "Foto 10 detik dari HP (atau kirim foto ke Bot Telegram) langsung menghasilkan kartu cerita ID/EN + link 3D permanen yang bisa dikirim ulang ke WA calon pembeli.",
  },
  {
    num: "03",
    title: "Jualan Jarak Jauh via WhatsApp / Instagram",
    badge: "Repeat Buyer & Instansi",
    steps: [
      "Calon pembeli luar kota atau kantor meminta foto stok lewat WA.",
      "Pengurus menggelar kain di meja/lantai lalu memotret dari sudut miring dengan cahaya seadanya dan mengirim 10–20 foto mentah.",
      "Tanya-jawab berulang soal ukuran kain, warna asli, dan kecocokan badan.",
    ],
    friction:
      "Foto kain datar sulit dibayangkan menjadi pakaian jadi; risiko kecewa tinggi karena harga batik tulis mahal sehingga banyak chat berhenti di 'nanti saya kabari ya Bu'.",
    solution:
      "AI meluruskan perspektif kain miring (homography dewarp) dan membuat 1 link 3D interaktif yang ringan dibuka di HP pembeli lewat WA.",
  },
  {
    num: "04",
    title: "Suplai B2B ke Pengepul / Butik Kota (Malioboro, Solo)",
    badge: "Margin Lebih Tipis",
    steps: [
      "Sebagian pembatik masih menerima pesanan makloon atau menyetor kain ke juragan/butik luar desa demi perputaran kas cepat.",
    ],
    friction:
      "Nilai tambah terbesar dan merek dinikmati perantara luar desa; pembatik ingin memperbesar porsi jualan langsung (B2C) ke pembeli dan wisatawan agar margin masuk ke warga desa.",
    solution:
      "Mempermudah penjualan langsung B2C lengkap dengan cerita budaya Inggris/Indonesia (untuk 40.512 wisatawan/tahun) dan jejaring 25 penjahit lokal Wukirsari.",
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
      "Mengisi detail halus di dalam bidang motif—seperti titik-titik (cecek) dan garis halus (sawut)—yang menentukan kehalusan & harga batik tulis.",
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
      "Pewarna alam khas Giriloyo memakai kulit kayu tingi, tegeran, mahoni, jolawe, secang, dan pasta daun Indigofera (tom)—warna lembut klasik, favorit kolektor & turis. Sintetis (naphtol/remasol) lebih cerah dan cepat.",
  },
  {
    term: "Pakem Mataraman",
    meaning:
      "Motif klasik berakar Keraton Yogyakarta seperti Sido Mukti, Sido Asih, Truntum, Wahyu Tumurun, Parang, dan Kawung. Etika wajib: jangan menebak/mengarang nama pakem tanpa konfirmasi pengrajin!",
  },
  {
    term: "Sanggit",
    meaning:
      "Teknik jahit presisi untuk menyambungkan motif kiri dan kanan pada garis kancing depan, saku, dan sambungan agar tidak terpotong patah. Membutuhkan tambahan panjang kain ekstra.",
  },
];

const PRIMARY_DATA_MATRIX = [
  {
    dim: "1. Tembok Imajinasi & Batal Beli",
    claim: "Pembeli sering ragu/batal beli kain lembaran Rp350rb–Rp1,5jt karena tidak bisa membayangkan jadinya baju.",
    ask: "Ceritakan kejadian minggu lalu saat ada tamu sudah pegang/bentangkan kain lama tapi akhirnya tidak jadi beli—biasanya apa alasan yang mereka ucapkan?",
    evidence:
      "Kutipan verbatim 2–3 ibu penjaga galeri/pembatik + estimasi berapa dari 10 pengunjung galeri atau chat WA yang bertanya tapi batal deal.",
    target: "Slide 1 (Konfirmasi Masalah · Bobot 35%)",
  },
  {
    dim: "2. Alur Jualan Gazebo, WA & Beban Foto",
    claim: "Admin galeri/piket kewalahan foto kain berulang kali untuk WA dan tidak punya waktu pakai aplikasi rumit.",
    ask: "Kalau ada pembeli luar kota minta foto lewat WA, siapa yang memotret, di mana kain digelar, dan berapa menit habis buat melayani 1 pembeli sampai deal/tidak?",
    evidence:
      "Alur riil foto → kirim WA + contoh kendala pencahayaan/sudut miring + siapa pemegang HP piket di Gazebo.",
    target: "Slide 1 & Slide 2 (Alur Nyata Warga)",
  },
  {
    dim: "3. Turis Asing (40.512/th) & Pakem Motif",
    claim: "Turis mancanegara butuh penjelasan makna motif dalam bahasa Inggris, dan pengrajin sensitif jika nama pakem salah sebut.",
    ask: "Saat turis asing datang ke Gazebo, kesulitan apa yang paling sering muncul saat menjelaskan filosofi motif? Bagaimana perasaan Ibu kalau ada AI salah menebak nama motif?",
    evidence:
      "Konfirmasi kebutuhan kartu cerita dwibahasa ID/EN + validasi bahwa fitur 'Wajib Disetujui Pengrajin' (anti-halusinasi pakem) memang dihargai pembatik.",
    target: "Slide 2 & Slide 3 (Ketepatan Peran AI)",
  },
  {
    dim: "4. Kalibrasi Rumus Potong Penjahit (cm)",
    claim: "Rumus konveksi di SANGGIT (L/XL/XXL + ekstra sanggit + lebar <110cm) sesuai kebiasaan potong penjahit Wukirsari.",
    ask: "Untuk kain 225×115 cm vs 250×115 cm, ukuran kemeja lengan panjang maksimal apa yang masih cukup kalau minta motif sanggit di kancing? Kalau kain kurang 20 cm, biasanya Ibu sarankan kombinasi polos di bagian mana?",
    evidence:
      "Tabel angka cm asli dari minimal 1–2 penjahit lokal Wukirsari untuk mengkalibrasi langsung file src/core/cutting-engine.ts!",
    target: "Slide 3 (Evaluasi & Perbaikan · Bobot 25%)",
  },
  {
    dim: "5. Relasi 315 Pembatik ↔ 25 Penjahit",
    claim: "Banyak pembeli kain ingin langsung dijahitkan di desa, tetapi sering terjadi miskomunikasi letak motif & ukuran lewat WA.",
    ask: "Apakah pembeli di galeri sering minta rekomendasi penjahit lokal? Saat order jahit masuk lewat WA, salah paham apa yang paling sering terjadi (letak motif, panjang baju, kancing sanggit)?",
    evidence:
      "Konfirmasi jalur rujukan galeri → penjahit + hasil tes penjahit membaca langsung Tech Pack PNG & pesan WA Bahasa Jawa Krama di HP beliau.",
    target: "Slide 2 & Slide 4 (Kesesuaian Ekosistem)",
  },
  {
    dim: "6. Realitas Perangkat, Sinyal & Bahasa",
    claim: "Solusi bisa dipakai langsung di HP Android sehari-hari warga tanpa install app dan nyaman dengan Bahasa Indonesia / Jawa Krama.",
    ask: "(Saat serahkan HP di akhir obrolan) Ibu coba langsung tekan tombolnya di HP ini—bagian mana yang bikin bingung, tulisannya kekecilan, atau kepanjangan?",
    evidence:
      "Catatan jenis HP yang dipakai warga, kondisi sinyal 4G di dalam Gazebo, serta minimal 2 temuan friksi UI asli untuk diperbaiki sebelum Demo Day.",
    target: "Slide 4 (Kondisi Penggunaan Nyata · Bobot 20%)",
  },
  {
    dim: "7. Pilot Pertama 10–15 Kain & Desire Warga",
    claim: "Pengurus galeri mau menguji coba SANGGIT pada 10–15 kain unggulan tanpa paksaan.",
    ask: "Kalau kami bantu pasangkan label QR 3D gratis untuk 10–15 kain di rak Gazebo minggu depan, kira-kira siapa yang bersedia mencoba dulu dan apa syarat dari Paguyuban? Kalau ini membantu, apa keinginan/harapan terbesar Ibu untuk kampung batik 2 tahun ke depan?",
    evidence:
      "Sinyal kesediaan pilot nyata (siapa PIC, kapan bisa mulai, syarat dari Paguyuban) + kutipan 'desire' (harapan warga, bukan sekadar keluhan).",
    target: "Slide 4 (Kelayakan Uji Coba · Bobot 15%)",
  },
];

const EVIDENCE_CHECKLIST = [
  "Minimal 2 narasumber Galeri/Pembatik Giriloyo (dicatat kode anonim: Narasumber G1, G2 — tanpa nama asli & nomor WA pribadi di slide).",
  "Minimal 1–2 narasumber Penjahit Lokal Wukirsari (kode anonim: Penjahit P1) lengkap dengan angka cm kalibrasi sanggit.",
  "Foto suasana Gazebo/rak kain/proses membatik (izin lisan dulu; blur wajah atau ambil angle kain/tangan/papan nama agar 100% Rule 04).",
  "Foto atau tangkapan layar 1 kain asli yang dijepret langsung dari HP lalu dites masuk ke https://sanggit-wukirsari.vercel.app di lokasi.",
  "Catatan reaksi jujur & minimal 2 kritik/masukan dari pengurus galeri & penjahit saat mencoba demo 3D dan Tech Pack WA Jawa Krama.",
  "Data kuantitatif lapangan yang dikonfirmasi: kisaran harga riil kain di rak, rata-rata ukuran kain (cm), dan estimasi tingkat batal beli karena ragu visual.",
  "Keputusan konkret pilot pertama: apakah Paguyuban/kelompok bersedia uji coba 10–15 kain ber-QR dan bagaimana pembagian peran piketnya.",
  "Kutipan 'Desire' (harapan warga ke depan) — sangat disukai Koordinator GSDI (Mas Thomas Tatag) dalam kerangka Membaca Desa.",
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
                Studi Kasus Terverifikasi · Kode Desa 3402090008
              </span>
              <span className="jelly-badge-indigo inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold">
                <Award className="h-3.5 w-3.5 shrink-0" />
                UN Tourism Best Tourism Villages 2024
              </span>
            </div>

            <h1 className="font-editorial text-3xl font-semibold leading-[1.15] tracking-tight text-[#1E1510] sm:text-4xl">
              Kalurahan Wukirsari &amp; Kampung Batik Tulis Giriloyo
            </h1>

            <p className="max-w-3xl text-[14.5px] leading-relaxed text-[#5A4A3F]">
              Halaman ini merangkum profil desa, sejarah kebangkitan pascagempa 2006, penghargaan
              resmi, alur penjualan batik tulis saat ini di lapangan, kamus istilah pembatik, hingga
              matriks <strong className="text-[#1E1510]">data primer wajib</strong> yang perlu
              dikonfirmasi langsung saat turun lapangan ke Imogiri, Bantul.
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
                href="#alur-jualan"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
              >
                3. Alur Jualan 4 Kanal
              </a>
              <a
                href="#kamus-batik"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-semibold text-[#1E1510]"
              >
                4. Kamus Istilah Batik
              </a>
              <a
                href="#lokasi-maps"
                className="jelly-btn-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#1E3A5F]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Google Maps Lokasi
              </a>
              <a
                href="#template-wa"
                className="jelly-btn-sogan inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-semibold"
              >
                Salin Template Chat WA
              </a>
              <a
                href="#data-primer"
                className="jelly-btn-primary inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-semibold"
              >
                5. Matriks Data Primer &amp; Pertanyaan Wajib
              </a>
            </div>
          </div>
        </section>

        {/* PUBLIC GOOGLE MAPS LOCATIONS (RULE 04 SAFE — PUBLIC LANDMARKS ONLY) */}
        <section id="lokasi-maps" className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-indigo flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <MapPin className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                Peta Lokasi Lapangan (Google Maps)
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                ±13 km selatan Kota Yogyakarta (~30–40 menit) · Jam buka Gazebo Wisata 08.00–16.00 WIB
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Kampung+Batik+Tulis+Giriloyo+Karang+Kulon+Wukirsari+Bantul"
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass jelly-card-hover flex flex-col justify-between p-4"
            >
              <div>
                <span className="jelly-badge-indigo inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                  Titik 1 · Wajib
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  Gazebo &amp; Galeri Giriloyo
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Jl. Imogiri Timur KM 14, Dusun Karang Kulon, Wukirsari, Bantul (08.00–16.00 WIB).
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
                  Titik 2 · Wajib
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  Penjahit Lokal Wukirsari
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Cari sekitar Karang Kulon / Imogiri atau minta rekomendasi langsung dari ibu galeri.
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
                  Titik 3 · Opsional
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  Kantor Kalurahan Wukirsari
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Dusun Nogosari I, Wukirsari (±5 menit dari Karang Kulon, hari kerja 08.30–14.00).
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F7A4C]">
                Buka Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>

            <a
              href="https://www.google.com/maps/search/?api=1&query=BUMDes+Wukir+Raya+Wukirsari+Bantul"
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass jelly-card-hover flex flex-col justify-between p-4"
            >
              <div>
                <span className="jelly-badge-mint inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-bold">
                  Titik 3b · Opsional
                </span>
                <h3 className="font-editorial mt-2 text-base font-semibold text-[#1E1510]">
                  BUMDes Wukir Raya
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Nogosari I, Wukirsari (3 unit usaha desa · potensi mitra pilot berkelanjutan).
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F7A4C]">
                Buka Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        </section>

        {/* INTERACTIVE WA OUTREACH TEMPLATES (1-CLICK COPY) */}
        <WaOutreachTemplates />

        {/* SECTION 1: PROFIL DESA & SEJARAH */}
        <section id="profil-desa" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-indigo flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                1. Profil Kalurahan Wukirsari vs Kampung Batik Giriloyo
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Data BPS Podes 2024 · Dashboard GSDI (solidaritasdigital.id/#desa=3402090008)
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
              <p className="mt-1 text-xs text-[#5A4A3F]">UMKM batik (38% #1)</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1E1510]">25</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Penjahit desa (12,6:1)</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1F7A4C]">95/100</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Skor Digital 4G/5G</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#1E3A5F]">40.512</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Wisatawan / tahun</p>
            </div>
            <div className="liquid-glass p-4">
              <p className="font-mono-num text-2xl font-bold text-[#9C5525]">12</p>
              <p className="mt-1 text-xs text-[#5A4A3F]">Kelompok Paguyuban</p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="liquid-glass space-y-3 p-5 sm:p-6 lg:col-span-5">
              <span className="jelly-badge-sogan inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold">
                Pembedaan Penting (Jangan Salah Sebut!)
              </span>
              <h3 className="font-editorial text-xl font-semibold text-[#1E1510]">
                Wukirsari = Desanya · Giriloyo = Sentra Batiknya
              </h3>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[#5A4A3F]">
                <li>
                  <strong className="text-[#1E1510]">Kalurahan Wukirsari</strong> (Kapanewon
                  Imogiri, Bantul) menaungi <strong>16 padukuhan</strong> dan{" "}
                  <strong>838 UMKM</strong> (batik, wayang kulit, kuliner 128 warung, penginapan 50
                  unit, 6 koperasi, BUMDes Wukir Raya).
                </li>
                <li>
                  <strong className="text-[#1E1510]">Kampung Batik Tulis Giriloyo</strong>{" "}
                  terkonsentrasi di <strong>3 padukuhan</strong>: <strong>Giriloyo</strong>,{" "}
                  <strong>Karang Kulon</strong>, dan <strong>Cengkehan</strong>. Di 3 dusun ini,{" "}
                  <strong>~90% warga perempuannya</strong> adalah pembatik tulis turun-temurun.
                </li>
                <li>
                  Selain batik, Dusun <strong className="text-[#1E1510]">Pucung</strong> di
                  Wukirsari terkenal sebagai sentra <strong>Wayang Kulit (Tatah Sungging)</strong>.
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
                    3. Gempa 27 Mei 2006 → Kebangkitan Paguyuban 12 Kelompok &amp; Gazebo 2008
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                    Gempa Bantul meluluhlantakkan Wukirsari. Didampingi LSM (Jogja Heritage Society
                    &amp; mitra pemulihan), warga bangkit menguasai seluruh rantai produksi sendiri
                    hingga pewarnaan &amp; pemasaran melalui{" "}
                    <strong>Paguyuban Batik Tulis Giriloyo (PBTG · 12 kelompok)</strong> dan{" "}
                    <strong>Gazebo Wisata</strong> (2008).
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
                Prestasi nyata yang membawa 40.512 wisatawan/tahun dan tuntutan standar layanan
                digital dwibahasa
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

        {/* SECTION 3: ALUR JUALAN SAAT INI & KENAPA JUAL KAIN LEMBARAN */}
        <section id="alur-jualan" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-mint flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <Store className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                3. Konsep &amp; Alur Penjualan Saat Ini (4 Kanal Riil)
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Memahami interaksi jual-beli harian pembatik agar SANGGIT masuk ke alur kerja mereka,
                bukan memaksa kebiasaan baru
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
                <p className="text-xs font-bold text-[#9C5525]">Waktu Pembuatan 1–1,5 Bulan</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Satu lembar batik tulis tangan asli (katun primisima atau sutra) dikerjakan
                  berminggu-minggu melalui 6+ tahap manual.
                </p>
              </div>
              <div className="liquid-subcard p-3.5">
                <p className="text-xs font-bold text-[#1E3A5F]">Nilai Kain Rp350rb – Rp3jt+</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Katun primisima umumnya Rp350rb–Rp1,5jt; pewarna alam halus &amp; sutra bisa di
                  atas Rp2jt–Rp3jt per lembar (±200–250 × 105–115 cm).
                </p>
              </div>
              <div className="liquid-subcard p-3.5">
                <p className="text-xs font-bold text-[#B42318]">Risiko Modal Macet Jika Dipotong</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4A3F]">
                  Kalau kain mahal sudah terlanjur dipotong jadi ukuran M lalu pembeli berukuran XL,
                  kain tidak bisa dikembalikan jadi lembaran. Maka kain wajib dijual utuh dulu!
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

        {/* SECTION 4: KAMUS ISTILAH BATIK */}
        <section id="kamus-batik" className="scroll-mt-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-sogan flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                4. Kamus 10 Istilah Lapangan Batik Giriloyo
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                Bekal kosakata teknis agar langsung nyambung saat berdialog dengan ibu pembatik dan
                penjahit desa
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

        {/* SECTION 5: MATRIKS DATA PRIMER & PERTANYAAN WAJIB */}
        <section id="data-primer" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="jelly-badge-indigo flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
              <ClipboardCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1E1510]">
                5. Matriks Data Primer: Apa yang Wajib Ditanyakan &amp; Dikumpulkan
              </h2>
              <p className="text-xs text-[#5A4A3F]">
                7 dimensi pembuktian mengalir (teknik Mom Test: jangan buka aplikasi di 15 menit
                pertama!) agar klaim Slide 1–4 tak terbantahkan
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {PRIMARY_DATA_MATRIX.map((row) => (
              <article key={row.dim} className="liquid-glass p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3D8CA]/80 pb-2.5">
                  <h3 className="font-editorial text-base font-semibold text-[#1E1510]">
                    {row.dim}
                  </h3>
                  <span className="jelly-badge-indigo rounded-full px-3 py-0.5 text-[11px] font-semibold">
                    {row.target}
                  </span>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  <div className="liquid-subcard p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#5A4A3F]">
                      Hipotesis yang Diuji
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#1E1510]">{row.claim}</p>
                  </div>
                  <div className="rounded-2xl border border-[#9C5525]/25 bg-[#F7EADC]/65 p-3">
                    <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#9C5525]">
                      <MessageSquare className="h-3 w-3" />
                      Contoh Pertanyaan Mengalir
                    </p>
                    <p className="mt-1 text-xs italic leading-relaxed text-[#1E1510]">
                      &ldquo;{row.ask}&rdquo;
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#1F7A4C]/25 bg-[#ECFDF3]/70 p-3">
                    <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#1F7A4C]">
                      <CheckCircle2 className="h-3 w-3" />
                      Bukti Primer Wajib Kumpul
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#14532D]">{row.evidence}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* 8-Point Mandatory Field Evidence Checklist */}
          <div className="liquid-glass p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#1F7A4C]" />
                <h3 className="font-editorial text-xl font-semibold text-[#1E1510]">
                  8 Aset Bukti Primer yang Wajib Dibawa Pulang (Rule 04 Safe)
                </h3>
              </div>
              <span className="jelly-badge-mint rounded-full px-3 py-1 text-[11px] font-bold">
                Wajib Anonimkan Nama &amp; Nomor Pribadi di Slide
              </span>
            </div>

            <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {EVIDENCE_CHECKLIST.map((item, idx) => (
                <li
                  key={item}
                  className="liquid-subcard flex items-start gap-2.5 p-3 text-xs leading-relaxed text-[#1E1510]"
                >
                  <span className="font-mono-num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F] text-[10px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>

            {/* Quick action buttons into live product */}
            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E3D8CA]/80 pt-5">
              <Link
                href="/reka/kain_wkr_001"
                className="jelly-btn-primary jelly-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                Tes Demo 3D &amp; Try-On Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/unggah"
                className="jelly-btn-sogan jelly-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold sm:text-sm"
              >
                <Camera className="h-4 w-4" />
                Unggah Foto Kain Lapangan
              </Link>
              <Link
                href="/jahit/kain_wkr_001"
                className="jelly-btn-glass jelly-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold text-[#1E1510] sm:text-sm"
              >
                <Scissors className="h-4 w-4" />
                Cek Rumus Sanggit &amp; Tech Pack
              </Link>
              <Link
                href="/"
                className="jelly-btn-glass jelly-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold text-[#1E1510] sm:text-sm"
              >
                <Compass className="h-4 w-4" />
                Kembali ke Galeri
              </Link>
            </div>
          </div>
        </section>

        <footer className="liquid-subcard flex items-start gap-2.5 p-4 text-xs leading-relaxed text-[#5A4A3F]">
          <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-[#9C5525]" />
          <p>
            <strong className="text-[#1E1510]">Transparansi Sumber Data:</strong> Data profil desa
            berasal dari BPS Podes 2024 / Dashboard GSDI (Kalurahan Wukirsari, Kode{" "}
            <span className="font-mono-num">3402090008</span>), pengumuman resmi UN Tourism Best
            Tourism Villages 2024, ADWI Kemenparekraf 2023, serta publikasi Paguyuban Batik Tulis
            Giriloyo. Seluruh angka kalibrasi potong &amp; bukti wawancara lapangan wajib diisi dari
            hasil kunjungan nyata sebelum Demo Day.
          </p>
        </footer>
      </main>
    </div>
  );
}
