export interface JudgeQaItem {
  judge: string;
  question: string;
  answer: string;
}

export interface SlideSpeakerNotes {
  duration: string;
  storyBeat: {
    start: string;
    turn: string;
    bridge: string;
  };
  keyNumbers: string[];
  scriptQuote: string;
  talkingPoints: string[];
  stageTip: string;
  judgeQa: JudgeQaItem[];
}

export interface SlideMeta {
  id: number;
  slug: string;
  chapter: string;
  chapterShort: string;
  title: string;
  summary: string;
  notes: SlideSpeakerNotes;
}

export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    slug: "hook-batik-giriloyo",
    chapter: "01 Pembuka",
    chapterShort: "Pembuka",
    title: "Tiga bulan ditulis tangan. Terhenti di foto datar.",
    summary:
      "Kain tulis Giriloyo bernilai Rp 800 rb – 2,5 jt, namun kunjungan 45.000 wisatawan tahun ini menurun sehingga penjualan online menjadi penopang utama.",
    notes: {
      duration: "00:00 – 00:18 (18 detik)",
      storyBeat: {
        start:
          "Buka langsung dengan kontras kerja manual 3 bulan (Rp 800 rb – 2,5 jt) vs kenyataan hampir tidak ada yang berani checkout online.",
        turn:
          "Masuk ke urgensi lapangan Giriloyo: 45.000 wisatawan per tahun tahun ini lagi turun karena ekonomi.",
        bridge:
          "Sambil bicara, klik salah satu lingkaran motif di kanan agar baju 3D langsung berganti motif secara live.",
      },
      keyNumbers: [
        "Harga batik tulis manual: Rp 800 rb – 2,5 jt · proses 2–3 bulan (W2, 10 Des 2026)",
        "Ukuran standar: 2,5 m × 1,05–1,10 m, cukup hingga XXL (W2)",
        "Kunjungan wisata: ~45.000/tahun (~4.000/bln), tahun ini menurun (W2)",
        "Penjualan galeri Paguyuban: ~100–125 potong/bulan, Nov terjual 120 (W1 & W2)",
      ],
      scriptQuote:
        "Bayangin ngerjain batik tulis manual tiga bulan, harganya Rp 800 ribu sampai 2,5 juta — tapi pas dijual online, hampir nggak ada yang berani checkout. Itu yang kami temukan langsung di Kampung Batik Giriloyo, Wukirsari. Tahun ini kunjungan 45.000 wisatawan mereka lagi turun, jadi jualan online harus jadi penopang utama.",
      talkingPoints: [
        "Beri jeda 1 detik setelah kalimat 'hampir nggak ada yang berani checkout'.",
        "Klik swatch Sido Mukti atau Sekar Jagad agar juri langsung lihat baju 3D berputar halus.",
      ],
      stageTip:
        "Jangan baca slide — tatap juri santai, biarkan baju 3D besar di kanan yang menarik perhatian mata.",
      judgeQa: [
        {
          judge: "GSDI (Membaca Desa)",
          question: "Wukirsari kan sudah Juara Desa Wisata Dunia 2024, kenapa masih dibantu?",
          answer:
            "Justru karena saat kunjungan wisata 45.000/th melandai tahun ini, penjualan 100–125 kain per bulan menjadi penopang utama. Di jalur online inilah mereka masih tertahan di dua sisi: promosi dan visualisasi kain.",
        },
      ],
    },
  },
  {
    id: 2,
    slug: "masalah-pembeli-online",
    chapter: "02 Pembeli",
    chapterShort: "Pembeli",
    title: "Tahu dari online. Transaksi tetap offline.",
    summary:
      "Di galeri fisik pembeli butuh pola kaca (baru 1 model kemeja), sedangkan di online masih berupa kain mentahan datar — diperkuat data Google 59% kecewa.",
    notes: {
      duration: "00:18 – 00:36 (18 detik)",
      storyBeat: {
        start:
          "Ungkap fakta wawancara Mas Bachtiar & Mbak Hiptiyah: mayoritas orang tahu Giriloyo dari online, tapi beli tetap offline.",
        turn:
          "Bandingkan langsung: di galeri aja butuh pola kaca (baru 1 bentuk kemeja), di online cuma kain datar.",
        bridge:
          "Tunjuk angka 59% (Google 2023) sebagai bukti global bahwa keraguan visual adalah penyebab utama batal beli.",
      },
      keyNumbers: [
        "Pola pembelian: web & sosmed pintu survei #1, tetapi transaksi dominan offline (W1 & W2)",
        "Galeri fisik memakai pola kaca kerangka kemeja pada motif Semen Gurda (W2)",
        "59% pembeli fashion online kecewa saat baju di badan berbeda dari foto datar (Google, 14 Jun 2023)",
      ],
      scriptQuote:
        "Mayoritas orang baru tahu Giriloyo dari online, tapi transaksinya tetap di offline. Di sisi pembeli, datang langsung ke galeri aja masih butuh pola kaca buat ngebayangin kain jadi kemeja — itu pun baru satu model. Di online cuma kain mentahan datar, belum kebayang jadinya dan takut kurang buat XL atau XXL. Data Google mencatat 59% pembeli online kecewa karena baju di badan beda dari foto datar.",
      talkingPoints: [
        "Tunjuk sisi kiri (pola kaca 1 model vs kain datar) lalu geser mata juri ke angka 59% di kanan.",
      ],
      stageTip: "Sampaikan santai seperti bercerita langsung dari hasil observasi di galeri.",
      judgeQa: [
        {
          judge: "Panel Juri",
          question: "Dari mana angka 59% itu?",
          answer:
            "Dari Google Official Blog (14 Juni 2023) tentang Virtual Try-On for Apparel Shopping — sumber lengkapnya ada di Slide 8 (tekan tombol 0).",
        },
      ],
    },
  },
  {
    id: 3,
    slug: "masalah-penjual-promosi",
    chapter: "03 Penjual",
    chapterShort: "Penjual",
    title: "Baru satu dari 35 pengurus yang rutin promosi online.",
    summary:
      "Mayoritas pengurus adalah ibu pembatik senior sehingga promosi dan pembuatan konten harian tertahan keterbatasan SDM.",
    notes: {
      duration: "00:36 – 00:50 (14 detik)",
      storyBeat: {
        start:
          "Masuk ke sisi kedua: ibu pengurus senior sendiri jujur mengakui kendala utama mereka di marketing & promosi online.",
        turn:
          "Biarkan visual 35 titik (hanya 1 menyala) di layar berbicara soal beban SDM digital.",
        bridge:
          "Transisi mulus: dua sisi sama-sama macet — maka lahirlah SANGGIT.",
      },
      keyNumbers: [
        "35 pengurus Paguyuban (mayoritas ibu pembatik), baru 1 pengurus muda (27 thn) rutin konten harian (W2)",
        "315 UMKM batik & 25 penjahit di Kalurahan Wukirsari (BPS Podes 2024 / GSDI)",
        "Sistem jualan terbuka: siapa pun & reseller luar boleh ikut jualan dapat fee (W2)",
      ],
      scriptQuote:
        "Di sisi penjual, ibu pengurusnya jujur mengakui kendala utama mereka di marketing dan promosi online — mayoritas pembatik di sana ibu-ibu, jadi belum ada waktu dan tenaga untuk bikin konten jualan rutin.",
      talkingPoints: [
        "Tidak perlu mengeja semua angka di mulut — visual 1 / 35 dan 315 UMKM di layar sudah dibaca langsung oleh juri.",
      ],
      stageTip:
        "Beri jeda setengah detik sebelum pindah ke Slide 4 agar visual 1 dari 35 titik terasa kuat.",
      judgeQa: [
        {
          judge: "DF Labs / GSDI",
          question: "Kalau mayoritas ibu-ibu senior, sanggup nggak mereka pakai SANGGIT?",
          answer:
            "Justru karena itu sisi penjual kami taruh di chat bot berbasis tombol — tanpa ngetik kode, tanpa nulis prompt, tanpa buka dashboard desain. Cukup kirim 1 foto lalu ketuk tombol.",
        },
      ],
    },
  },
  {
    id: 4,
    slug: "solusi-sanggit",
    chapter: "04 Solusi",
    chapterShort: "Solusi",
    title: "Satu foto kain. Promosi penjual & ruang coba 3D langsung jadi.",
    summary:
      "Tiga alur utuh: chat bot 5 gambar + promo untuk penjual, klik link / scan QR ke 3D & Try-On untuk pembeli, serta cek ukuran XXL ke WA penjahit desa.",
    notes: {
      duration: "00:50 – 01:35 (45 detik)",
      storyBeat: {
        start:
          "Perkenalkan SANGGIT dalam satu kalimat jernih tanpa jargon.",
        turn:
          "Uraikan berurutan dari kiri ke kanan: 01 Penjual (chat bot 5 kartu + promo), 02 Pembeli (klik link online / scan QR galeri → 3D & Try-On), 03 Penjahit (cek XXL → WA desa).",
        bridge:
          "Masuk ke Slide 5 untuk momen visual Try-On dan langsung lompat ke Demo Live.",
      },
      keyNumbers: [
        "5 gambar jualan: 1 foto kain asli + 4 simulasi baju (Kemeja Pjg, Pdk, Outer, Tunik) + promo 0/5/10/15%",
        "Caption siap salin 0% AI untuk IG, TikTok, WA, dan Shopee",
        "Pembeli online = klik link; tamu galeri = scan QR di label kain (0 install app)",
        "Cek ukuran XXL pakai rumus pasti 0% AI → kirim pesan ke WA penjahit desa",
      ],
      scriptQuote:
        "Jawabannya adalah SANGGIT: dari satu foto kain mentah, langsung jadi materi promosi untuk penjual dan ruang coba baju 3D untuk pembeli. Untuk penjual, cukup kirim satu foto kain lewat chat bot lalu klik tombol — langsung keluar 5 gambar jualan (1 kain asli dan 4 model baju), opsi promo, dan caption siap posting ke IG, TikTok, WA, dan Shopee. Untuk pembeli, yang dari sosmed tinggal klik link sedangkan tamu di galeri tinggal scan QR di label kain — langsung bisa putar baju 3D 360 derajat di 4 model dengan motif 100% asli, lalu coba Try-On di foto badan sendiri tanpa install aplikasi. Dan sebelum beli, pembeli bisa langsung cek apakah kainnya cukup sampai ukuran XXL pakai rumus pasti, lalu kirim pesanan ke WhatsApp penjahit lokal desa.",
      talkingPoints: [
        "Tunjuk berurutan 01 → 02 → 03 agar juri langsung menangkap alur end-to-end.",
      ],
      stageTip: "Jaga tempo tetap tenang dan jelas saat memisahkan 'klik link (online)' vs 'scan QR (galeri)'.",
      judgeQa: [
        {
          judge: "BPD HIPMI DIY",
          question: "Kenapa tidak auto-post langsung ke Shopee/Tokopedia?",
          answer:
            "Di Giriloyo sistem jualannya terbuka — 35 pengurus dan reseller luar pakai akun IG, WA, dan Shopee masing-masing. Paket 5 gambar ukuran pas + caption siap salin membuat siapa pun bisa langsung posting dalam 30 detik tanpa integrasi API toko yang rumit.",
        },
      ],
    },
  },
  {
    id: 5,
    slug: "demo-tryon-interaktif",
    chapter: "05 Demo Live",
    chapterShort: "Demo Live",
    title: "Coba di badan. Sebelum gunting menyentuh kain.",
    summary:
      "Slider perbandingan Sebelum ↔ Sesudah Try-On dan titik masuk ke Demo Live (Telegram 5 Kartu → 3D 360° → Try-On → Kalkulator Jahit WA).",
    notes: {
      duration: "01:35 – 03:45 (2 menit 10 detik: 10 dtk slide + 2 mnt Live Demo)",
      storyBeat: {
        start:
          "Geser cepat slider Before/After di Slide 5 sebagai pemanasan, lalu langsung masuk ke Live Demo.",
        turn:
          "Urutan Live Demo bareng Mas Faris: (1) Bot Telegram 5 Kartu + Diskon 10% (3–4 dtk dari cache Blob Rp 0) → (2) Klik link 3D di web Vercel (putar 3D, ganti model, QR) → (3) Try-On (Contoh Pria + Kemeja Pjg) → (4) Kalkulator Jahit XXL + tombol WA Penjahit.",
        bridge:
          "Jika Wi-Fi bermasalah, putar Video Demo Backup 1080p offline (68 detik) sambil kamu narasi live.",
      },
      keyNumbers: [
        "Pre-warmed cache Blob (WKR-2026-005): ganti diskon 0% → 10% (Rp 750 rb → Rp 675 rb) jadi dalam ~4 detik & Rp 0",
        "Try-On web: privasi aman (foto tidak disimpan) + fallback 3D cepat otomatis anti-crash",
        "JANGAN klik Foto Clean AI di /pasar (Gemini Free Tier image-gen kuota 0/0/0)",
      ],
      scriptQuote:
        "Biar langsung kebayang, yuk kita lihat aplikasinya berjalan langsung! Pertama di sisi penjual, Mas Faris pilih kain dan klik diskon 10% — dalam beberapa detik 5 gambar siap posting dan caption langsung keluar dari cache dengan biaya Rp 0. Lalu saat pembeli klik link-nya, langsung terbuka baju 3D 360 derajat, Try-On di badan, sampai cek ukuran XXL dan kirim ke WA penjahit desa.",
      talkingPoints: [
        "Gunakan Contoh Pria + Kemeja Pjg (atau Contoh Wanita + Tunik) saat live Try-On.",
        "Tunjukkan di Kalkulator Jahit saat XXL memperingatkan 'Kurang 45 cm' lalu 1-klik jadi cukup.",
      ],
      stageTip:
        "Jaga durasi demo maksimal 2 menit agar masih tersisa 1 menit 15 detik untuk Slide 6 & 7!",
      judgeQa: [
        {
          judge: "DF Labs (Teknis)",
          question: "Kalau server GPU publik HuggingFace sedang antre saat pembeli pakai Try-On, aplikasinya error?",
          answer:
            "Tidak pernah crash — tiap engine punya batas tunggu sendiri dan otomatis turun mulus ke Mode Pratinjau Cepat 3D dengan status jujur dan tombol coba ulang.",
        },
      ],
    },
  },
  {
    id: 6,
    slug: "bukti-3d-ai-tepat-guna",
    chapter: "06 Bukti & AI",
    chapterShort: "Bukti & AI",
    title: "3D & rumus potong nol persen AI. Teruji dan terlacak.",
    summary:
      "Data konversi 3D Shopify (+94% / +44%), Golden Eval 20/20 (0% halusinasi), 85/85 tes CI, Rp 0/scan 3D, SDLC 6 tahap, dan /api/traces.",
    notes: {
      duration: "03:45 – 04:25 (40 detik)",
      storyBeat: {
        start:
          "Jawab langsung pertanyaan kritis juri: kenapa harus 3D bukan gambar biasa, dan mana batas AI vs 0% AI?",
        turn:
          "Tunjuk 3 angka besar: +94% konversi 3D (Shopify), 20/20 eval (0% halusinasi) + 85/85 tes CI, dan Rp 0/scan.",
        bridge:
          "Tutup dengan bukti engineering nyata: SDLC 6 tahap dan /api/traces live.",
      },
      keyNumbers: [
        "Shopify Official: +44% add-to-cart, +27% order (Rebecca Minkoff), rata-rata 3D/AR +94%",
        "Golden Dataset Eval: naik dari 14/20 → 20/20 dengan 0% halusinasi nama pakem",
        "Vitest + GitHub Actions CI: 85/85 tes lulus otomatis + 7/7 Live E2E lulus",
        "Biaya scan 3D pembeli: Rp 0 (Three.js di browser) · Cache Blob Rp 0 · batas harian LLM Rp 5 rb / Image Rp 10 rb",
      ],
      scriptQuote:
        "Kenapa 3D, bukan gambar biasa? Data resmi Shopify menunjukkan tampilan 3D menaikkan add-to-cart 44% dan konversi hingga 94%. Di SANGGIT, 3D dan rumus potong kami kunci 0% AI — jadi motif canting jutaan rupiah 100% asli tanpa halusinasi, dan biayanya Rp 0 per scan. AI dipakai tepat di tempatnya, dibangun disiplin lewat SDLC 6 tahap, 20/20 eval dengan 0% halusinasi pakem, 85/85 tes otomatis di GitHub CI, dan pelacak latensi serta biaya real-time di /api/traces.",
      talkingPoints: [
        "Tekankan arsitektur bersama: Bot Telegram ↔ Vercel Blob ↔ Web Next.js.",
      ],
      stageTip: "Jika juri teknis terlihat tertarik di /api/traces, ingatkan bisa dibuka live saat Q&A.",
      judgeQa: [
        {
          judge: "Risang / Shean (DF Labs)",
          question: "Apa bukti kalian memperbaiki kualitas AI bukan sekadar sekali prompting?",
          answer:
            "Evaluasi Golden Dataset kami awalnya 14/20 (6 gagal halusinasi nama pakem & skor blur). Setelah menyuntikkan aturan tegas 'Belum Dinamai' dan fallback 5 model + 85 unit test CI, skornya naik ke 20/20 dengan 0% halusinasi.",
        },
      ],
    },
  },
  {
    id: 7,
    slug: "dampak-desa-pilot",
    chapter: "07 Dampak & Pilot",
    chapterShort: "Pilot",
    title: "Nilai tambah tinggal di desa.",
    summary:
      "Ongkos jahit mitra desa Rp 250 rb (separuh tarif kota), izin uji pajang 1–2 kain ber-QR di Galeri Giriloyo, dan replikasi ke DIY–Klaten.",
    notes: {
      duration: "04:25 – 05:00 (35 detik)",
      storyBeat: {
        start:
          "Tutup dengan dampak ekonomi nyata yang langsung dirasakan warga desa.",
        turn:
          "Sebut angka Rp 250 rb (vs Rp 500–700 rb di kota) dan izin uji pajang 1–2 kain ber-QR di Galeri Paguyuban Giriloyo.",
        bridge:
          "Sampaikan potensi replikasi ke Lurik Klaten & Batik Kulon Progo, lalu tutup tegas tepat di 04:55.",
      },
      keyNumbers: [
        "Jasa jahit mitra desa: ~Rp 250 rb/baju vs Rp 500–700 rb di luar desa (W2)",
        "Izin pilot lapangan (10 Des 2026): uji pajang 1–2 kain ber-QR di rak Galeri Paguyuban Giriloyo (W2)",
        "Roadmap 3 Bulan: Bln 1 pilot 14 hari → Bln 2 stok live reseller & embed web → Bln 3 B2B & replikasi Klaten/Kulon Progo",
      ],
      scriptQuote:
        "Dampaknya nyata bagi ekonomi warga: pembeli hemat separuh ongkos jahit — Rp 250 ribu di desa dibanding Rp 500 sampai 700 ribu di kota — sehingga nilai tambahnya tinggal di desa. Per 10 Desember kemarin, pengurus senior Giriloyo sudah memberi izin uji pajang 1 sampai 2 kain ber-QR langsung di galeri. Dari Wukirsari, arsitektur ini siap direplikasi ke sentra tenun Lurik Klaten dan Batik Kulon Progo. Terima kasih, kami siap berdiskusi!",
      talkingPoints: [
        "Senyum tenang dan berhenti sebelum bel 5 menit.",
        "Saat Q&A, tekan tombol 0 di keyboard kapan saja untuk memunculkan Slide 8 (Lampiran Sumber Data & Sitasi).",
      ],
      stageTip: "Biarkan Slide 7 tetap di layar saat Q&A, atau tekan 0 jika juri menanyakan sumber data.",
      judgeQa: [
        {
          judge: "BPD HIPMI DIY",
          question: "Bagaimana keberlanjutan biayanya setelah hackathon selesai?",
          answer:
            "Inti 3D, kalkulator potong, dan kit web Rp 0/pembeli. Untuk fitur AI promosi berbayar, Paguyuban/BUMDes bisa memakai iuran kolektif kecil (~Rp 100–150 rb/bln untuk seluruh galeri) karena cache Blob membuat cetak ulang & ubah promo Rp 0, didukung skema Pro untuk butik komersial.",
        },
      ],
    },
  },
  {
    id: 8,
    slug: "lampiran-sumber-data-sitasi",
    chapter: "08 Lampiran Q&A",
    chapterShort: "Sumber Data",
    title: "Seluruh angka bersumber dari lapangan, data resmi, dan log terukur.",
    summary:
      "Tabel verifikasi data primer wawancara Giriloyo (10 Des 2026 W1 & W2), BPS Podes 2024 / GSDI, Google 2023, Shopify, serta bukti sistem SANGGIT.",
    notes: {
      duration: "Khusus Sesi Q&A (pintasan tombol 0 atau End)",
      storyBeat: {
        start:
          "Jangan dibacakan di 5 menit utama — simpan khusus untuk membuktikan sumber data saat Q&A.",
        turn:
          "Begitu juri bertanya sumber angka wawancara atau data online, tekan tombol 0 dan tunjuk baris terkait.",
        bridge:
          "Tegaskan rekaman wawancara asli dan /api/traces live tersedia untuk verifikasi langsung.",
      },
      keyNumbers: [
        "W1 & W2 (10 Des 2026): Rp 800 rb–2,5 jt, 2,5m × 1,05–1,10m, 2–3 bln, 100–125 ptg/bln, 45.000 tamu/th, jahit Rp 250 rb, 1/35 pengurus, izin uji 1–2 kain",
        "BPS Podes 2024 / GSDI: 315 UMKM batik, 25 penjahit, 18.563 jiwa, 16 dusun, skor digital 95/100 (solidaritasdigital.id/#desa=3402090008)",
        "Google Official Blog (14 Jun 2023): 59% kecewa beda ekspektasi, 42% kurang terwakili model",
        "Shopify Official: +44% add-to-cart, +27% order (Rebecca Minkoff), rata-rata 3D/AR +94%",
      ],
      scriptQuote:
        "Di slide lampiran ini Bapak-Ibu bisa melihat sumber tiap angka kami: kolom kiri dari rekaman wawancara langsung di Gazebo Giriloyo tanggal 10 Desember (narasumber anonim W1 & W2), sedangkan kolom kanan dari BPS Podes 2024 / GSDI, riset resmi Google & Shopify, serta bukti terukur sistem SANGGIT.",
      talkingPoints: [
        "Kepatuhan Rule 04: identitas pribadi narasumber dianonimkan sebagai W1 & W2 di layar publik.",
      ],
      stageTip: "Tekan tombol 0 atau End kapan saja saat Q&A untuk memunculkan tabel sitasi ini.",
      judgeQa: [
        {
          judge: "Panel Juri",
          question: "Apa saja yang 100% live vs yang masih dibatasi hari ini?",
          answer:
            "Live: Bot Telegram 5 Kartu + Promo + Cache Blob, Baju 3D 360°, QR, Try-On + fallback 3D, Kalkulator Jahit + WA, Kit /pasar, /api/traces, 85/85 tes & 20/20 eval. Terbatas jujur: Foto Clean AI di /pasar nonaktif (Gemini Free Tier image-gen 0/0/0), WA berupa deep-link tanpa payment gateway, dan kontak narasumber/penjahit anonim sesuai Rule 04.",
        },
      ],
    },
  },
];
