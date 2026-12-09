export interface JudgeQaItem {
  judge: string;
  question: string;
  answer: string;
}

export interface StoryBeat {
  start: string;
  turn: string;
  bridge: string;
}

export interface SlideNote {
  duration: string;
  storyBeat: StoryBeat;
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
  notes: SlideNote;
}

/**
 * PANEL DATA LAPANGAN PRIMER (SILAKAN ISI SETELAH WAWANCARA GIRILOYO & PENJAHIT)
 * Ubah `status` dari "pending" menjadi "verified" lalu masukkan angka serta kutipan asli.
 * Selama berstatus "pending", deck tidak akan mengarang angka atau kutipan palsu.
 */
export const FIELD_EVIDENCE = {
  status: "pending" as "pending" | "verified",
  collectionWindow: "Jadwal konfirmasi 10-11 Des 2026 (Wukirsari)",
  quoteSlide1: {
    speaker: "Narasumber Galeri Giriloyo",
    text: "Menunggu kutipan asli narasumber tentang tamu yang ragu membeli kain lembaran datar.",
  },
  clothAvgPriceIdr: "Menunggu harga rak galeri",
  tailorFeeLocalIdr: "Menunggu tarif jahit lokal",
  tailorCalibrationCm:
    "Rumus awal memakai standar konveksi (XL Sanggit 255 cm) dan siap disesuaikan usai cek meteran penjahit lokal.",
  pilotCommitment: {
    scope: "Target 5 sampai 15 kain ber-QR pada 1 kelompok batik dan penjahit desa",
    statusLabel: "Menunggu jadwal uji coba 14 hari bersama mitra",
  },
  desireQuoteSlide5: {
    speaker: "Harapan Warga Giriloyo",
    text: "Menunggu kutipan asli harapan pengrajin dan penjahit setelah kunjungan lapangan.",
  },
} as const;

export const GSDI_VERIFIED_DATA = {
  villageCode: "3402090008",
  population: "18.563 jiwa",
  hamlets: "16 padukuhan",
  totalUmkm: "838 UMKM",
  textileBusinesses: 315,
  tailorBusinesses: 25,
  textileShare: "38%",
  tailorShare: "3%",
  ratioTextileToTailor: "12,6 : 1",
  digitalScore: "95 / 100",
  economyScore: "72 / 100",
  productScore: "23 / 25",
  bankAndServicesScore: "20 / 55",
  exportScore: "3 / 5",
  kopinkraCount: "0 koperasi",
  forexDistance: "13,1 km",
  sktmCount: "115 SKTM",
  bltFamilies: "55 keluarga",
  villageTourismScoreChange: "0/5 naik ke 5/5 (6 Nov 2026)",
  bumdesUnits: "BUMDes Wukir Raya (3 unit usaha)",
  touristsPerYear: "40.512",
  awards: "UN Tourism Best Tourism Village 2024 dan Juara 1 ADWI 2023",
  existingSiteAudit:
    "Audit batiktulisgiriloyo.com dan batikgiriloyo.com (8 Des 2026): baru menampilkan foto kain datar serta chat WA manual.",
} as const;

export const EXTERNAL_BENCHMARKS = [
  {
    source: "Google Official Blog",
    metric: "59%",
    detail: "Kecewa hasil baju di badan beda dari bayangan foto datar",
  },
  {
    source: "Rebecca Minkoff (Shopify)",
    metric: "+44%",
    detail: "Keranjang belanja naik dengan 3D dan +27% pesan",
  },
  {
    source: "Google Retail Insights",
    metric: "+50%",
    detail: "Interaksi pembeli naik pada visual produk 3D",
  },
  {
    source: "McKinsey & Company",
    metric: "70%",
    detail: "Retur fesyen online dipicu ragu ukuran di badan",
  },
] as const;

export const EVAL_VERIFIED_METRICS = {
  datasetSize: 20,
  v1Score: "14 / 20",
  v1Percent: 70,
  v2Score: "20 / 20",
  v2Percent: 100,
  unitTestsPassed: "16 / 16",
  hallucinationRateV2: "0%",
  highlights: [
    {
      id: "blur",
      label: "Foto Buram",
      v1: "Foto gelap dan buram sempat lolos masuk katalog.",
      v2: "Ditolak otomatis di awal disertai instruksi foto ulang.",
    },
    {
      id: "pakem",
      label: "Pakem Motif",
      v1: "Model sempat menebak nama motif tanpa kepastian.",
      v2: "Wajib ACC pembatik senior, nol karangan pakem.",
    },
    {
      id: "bilingual",
      label: "Ukuran & Bahasa",
      v1: "Panjang kain sempat terlewat di teks Inggris turis.",
      v2: "Ukuran cm selalu tampil bersama pesan WA Jawa Krama.",
    },
  ],
} as const;

export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    slug: "masalah-wukirsari",
    chapter: "01 Masalah Desa",
    chapterShort: "Masalah",
    title: "315 Pembatik. Hanya 25 Penjahit.",
    summary: "Produksi kain tulis sangat kuat, tetapi transaksi macet di keraguan visual.",
    notes: {
      duration: "00:00 sampai 00:55 (55 detik)",
      storyBeat: {
        start: "Pegang perhatian juri lewat kontras angka GSDI: 315 penjual kain vs 25 penjahit.",
        turn: "Putar baju 3D di kanan: tunjukkan jurang antara foto datar kain tulis vs wujud kemeja.",
        bridge: "Tutup slide 1: kalau pembeli sudah melihat baju 3D, bagaimana prosesnya di galeri?",
      },
      keyNumbers: [
        "315 usaha tekstil (38%) vs 25 penjahit (3%), rasio 12,6 : 1",
        "40.512 wisatawan per tahun dan Produk Desa GSDI 23/25",
        "Celah GSDI: Ekspor 3/5, Kopinkra 0, 115 SKTM, 55 keluarga BLT",
        "Riset Google: 59% kecewa hasil, Shopify 3D: +44% keranjang",
      ],
      scriptQuote:
        "Ini selembar batik tulis Giriloyo buatan 1 sampai 3 bulan. Data GSDI mencatat ada 315 penjual kain lembaran di Wukirsari, penjahitnya cuma 25. Pembeli jatuh cinta dengan motifnya, lalu ragu: kalau dijahit kemeja seperti apa bentuknya, dan cukupkah untuk ukuran saya?",
      talkingPoints: [
        "Klik motif Sekar Jagad atau Sido Mukti di kanan saat bicara agar baju 3D bergerak di depan juri.",
        "Jawab keraguan juri GSDI: nilai Produk memang 23/25, tetapi Ekspor baru 3/5 dan Kopinkra masih nol, jadi nilai tambah harus dijembatani di hilir.",
        "Tekankan kontras pesaing: batik printing pabrik sudah berbentuk kemeja rapi di gantungan, sementara batik tulis asli tertahan berupa lembaran datar.",
      ],
      stageTip:
        "Tatap juri sambil memutar kemeja 3D di sebelah kanan. Biarkan grafik perbandingan 315 vs 25 berbicara sendiri.",
      judgeQa: [
        {
          judge: "GSDI / Thomas Tatag",
          question: "Produk dan Usaha Wukirsari sudah 23 per 25 di GSDI. Mengapa desa ini butuh alat bantu lagi?",
          answer:
            "Skor tinggi ada di hulu produksi kain. Data GSDI menunjuk celah hilir: 315 penjual kain vs 25 penjahit, Ekspor 3/5, Kopinkra 0, dan Wisata Desa baru naik ke 5/5 pada 6 Nov 2026. SANGGIT menjaga nilai jahit dan jual tetap tinggal di desa.",
        },
      ],
    },
  },
  {
    id: 2,
    slug: "solusi-dan-demo",
    chapter: "02 Solusi & Demo",
    chapterShort: "Solusi",
    title: "10 Detik Foto. Langsung Jadi Baju 3D.",
    summary: "Tiga langkah sederhana dari kamera HP galeri sampai pola pasti untuk penjahit.",
    notes: {
      duration: "00:55 sampai 03:20 (30 dtk Slide + 2 mnt Live Demo)",
      storyBeat: {
        start: "Jelaskan bahwa pembatik senior tidak disuruh belajar 3D dan tidak perlu menyetok baju jadi.",
        turn: "Tunjuk 3 alur kanan-kiri: Admin foto -> Turis scan QR 0-login -> Penjahit terima ukuran cm + WA Krama.",
        bridge: "Klik Demo Live di pojok bawah kartu, lalu jalankan skenario nyata turis.",
      },
      keyNumbers: [
        "10 detik foto dari HP biasa atau chat Telegram",
        "0 aplikasi tambahan dan 0 login untuk pembeli atau turis",
        "4 model baju 3D siap putar di browser 4G desa (Digital 95/100)",
        "Bahasa Indonesia, Inggris, dan pesan WA Jawa Krama",
      ],
      scriptQuote:
        "Ibu pembatik tidak kami suruh memakai aplikasi 3D, dan pengrajin tetap menjual kain utuh tanpa risiko salah potong. Admin muda cukup memotret 10 detik, pembeli memindai QR tanpa install apa pun, lalu penjahit menerima hitungan sentimeter pasti lewat WhatsApp berbahasa Jawa Krama.",
      talkingPoints: [
        "Tunjuk tiga adegan di layar dari kiri ke kanan, tidak lebih dari 25 detik sebelum masuk ke Live Demo.",
        "Jelaskan batas lingkup yang sengaja dipilih: kami tidak membuat marketplace baru atau AI pencipta motif batik.",
        "Klik Unggah -> Reka 3D -> Jahit untuk memutar demo langsung.",
      ],
      stageTip:
        "Buka satu tab cadangan berisi Try-On yang sudah jadi supaya panggung 5 menit tidak habis menunggu proses render.",
      judgeQa: [
        {
          judge: "GSDI / Thomas Tatag",
          question: "Apakah pembatik berusia lanjut di Giriloyo sanggup mengoperasikan sistem ini?",
          answer:
            "Pembatik tidak perlu mengoperasikan editor. Admin muda kelompok atau kirim foto lewat Telegram saja yang meluruskan kain dalam 10 detik, sedangkan pembatik cukup melihat hasil di HP dan menyetujui nama motifnya.",
        },
        {
          judge: "Noel Cahyanto (DF Labs)",
          question: "Fitur apa yang sengaja tidak kalian bangun agar produk ini tetap fokus?",
          answer:
            "Kami mencoret dompet pembayaran, marketplace baru, wajib akun pembeli, dan generator motif batik AI agar modal pengrajin aman dan keaslian canting tidak rusak.",
        },
      ],
    },
  },
  {
    id: 3,
    slug: "peran-ai-tepat-guna",
    chapter: "03 Peran AI",
    chapterShort: "Peran AI",
    title: "AI Merapikan Input. Motif Tetap Asli.",
    summary: "Memisahkan tegas tugas AI dari bagian yang harus presisi demi menjaga batik jutaan rupiah.",
    notes: {
      duration: "03:20 sampai 03:55 (35 detik)",
      storyBeat: {
        start: "Patahkan klise: batik tulis jutaan rupiah bisa hancur jika AI mengarang motif atau salah hitung meteran.",
        turn: "Beda peran 3 lapis: AI hanya merapikan foto miring dan bahasa, Three.js menjaga canting, TypeScript menghitung potong.",
        bridge: "Setelah arsitekturnya bersih, bagaimana bukti bahwa sistem ini benar-benar diuji?",
      },
      keyNumbers: [
        "Gemini Vision merapikan foto miring + narasi turis ID/EN",
        "5 model AI cadangan otomatis dengan total kuota gratis 1.060 req/hari",
        "0% AI pada penampil 3D Three.js untuk menjaga keaslian canting",
        "0% AI pada rumus potong 255 cm sanggit XL dan pesan Jawa Krama",
      ],
      scriptQuote:
        "Di produk batik tulis bernilai jutaan rupiah, halusinasi satu sentimeter berarti kain gagal dipotong. Karena itu AI hanya kami taruh di pintu masuk yang berantakan: meluruskan foto miring di meja dan menulis narasi turis. Tampilan 3D dan rumus potong kami kunci nol persen AI.",
      talkingPoints: [
        "Jelaskan kolom kiri: foto miring di warung dan kendala bahasa Inggris turis diselesaikan AI Vision plus Try-On gaya.",
        "Jelaskan kolom tengah: titik malam dan isen canting pengrajin ditempel mentah ke model 3D tanpa diubah AI.",
        "Jelaskan kolom kanan: rumus keliling dada, sanggit, dan kancing memakai matematika pasti agar penjahit aman.",
      ],
      stageTip:
        "Arahkan kontak mata ke Risang dan Shean dari DF Labs saat menyebut pemisahan AI dan lapisan deterministik.",
      judgeQa: [
        {
          judge: "Risang Panggalih (DF Labs)",
          question: "Jika 3D dan kalkulator tidak memakai AI, mengapa AI tetap dibutuhkan di sini?",
          answer:
            "Pengrajin memotret kain di meja dengan sudut miring serta butuh narasi bahasa Inggris untuk puluhan ribu turis. Tugas pembersihan visual berantakan dan terjemahan itulah yang ditangani AI Vision sekali di awal.",
        },
      ],
    },
  },
  {
    id: 4,
    slug: "bukti-uji-dan-kejujuran",
    chapter: "04 Bukti & Batas",
    chapterShort: "Validasi",
    title: "Diuji di 20 Kasus. Terbuka Soal Batas.",
    summary: "Temuan kegagalan awal AI, perbaikan pagar pengaman, serta batas jujur sistem.",
    notes: {
      duration: "03:55 sampai 04:30 (35 detik)",
      storyBeat: {
        start: "Akui dengan percaya diri bahwa AI awal sempat gagal 6 dari 20 kasus uji.",
        turn: "Tunjukkan grafik lonjakan ke 20/20 beserta 16 tes otomatis dan batasan sistem di sebelah kanan.",
        bridge: "Dengan sistem yang aman dan jujur, bagaimana biaya dan uji cobanya minggu depan?",
      },
      keyNumbers: [
        "Evaluasi v1: 14/20 (70%) -> v2: 20/20 (100%)",
        "0% halusinasi nama pakem setelah aturan wajib ACC pembatik",
        "16/16 tes otomatis rumus potong dan keamanan lolos",
        "Wajib jujur: VTON simulasi gaya, data anonim, menunggu pilot 14 hari",
      ],
      scriptQuote:
        "Pada uji coba pertama terhadap 20 skenario lapangan, AI kami sempat meloloskan foto buram dan menebak motif keliru di 6 kasus. Kami pasang pagar penolak foto jelek dan kunci persetujuan pembatik sampai seluruh 20 kasus lolos, sembari terbuka menyebut keterbatasan kami.",
      talkingPoints: [
        "Klik tombol Foto Buram -> Pakem Motif -> Bahasa di bawah grafik untuk membuktikan perbaikan nyata.",
        "Bacakan singkat pembagian kanan: bagian yang sudah berjalan live dibanding bagian yang masih simulasi.",
        "Sebutkan penyesuaian dari kunjungan lapangan Giriloyo jika sudah dilakukan.",
      ],
      stageTip:
        "Kejujuran memisahkan fitur teruji dan simulasi sangat dihargai panitia karena menjadi syarat resmi penilaian.",
      judgeQa: [
        {
          judge: "Shean Michael (DF Labs)",
          question: "Apa pengaman jika sinyal lemah atau layanan Try-On sedang penuh saat demo?",
          answer:
            "Server memasang batas tunggu ketat, lalu otomatis turun ke pratinjau 3D lokal browser yang tidak butuh server AI, dilengkapi kartu panduan jelas dan pemantauan /api/health.",
        },
      ],
    },
  },
  {
    id: 5,
    slug: "ekonomi-dan-pilot-desa",
    chapter: "05 Ekonomi & Pilot",
    chapterShort: "Ekonomi",
    title: "Nol Rupiah untuk Pembeli. Siap Pilot.",
    summary: "Struktur biaya ringan berkelanjutan dan peta uji coba 14 hari menuju sentra wastra lain.",
    notes: {
      duration: "04:30 sampai 05:00 (30 detik)",
      storyBeat: {
        start: "Kunci sisi bisnis: 3D dan scan pembeli berjalan di browser dengan biaya nol rupiah.",
        turn: "Tunjukkan peta ekspansi DIY-Klaten dan jadwal 14 hari pilot dengan 5 sampai 15 kain ber-QR.",
        bridge: "Tutup tegas sebelum menit ke-5 dengan kalimat harapan pengrajin atau ajakan uji minggu depan.",
      },
      keyNumbers: [
        "Rp 0 biaya server per scan QR, 3D, dan kalkulator potong",
        "AI Vision hanya 1x saat daftar kain (kuota gratis 500/hari)",
        "Kelompok PBTG atau BUMDes Wukir Raya (3 unit usaha)",
        "Pilot 14 hari: 5 sampai 15 kain, skalabel ke Klaten & Kulon Progo",
      ],
      scriptQuote:
        "Karena 3D dan meteran berjalan di HP pembeli dengan biaya nol rupiah, dan AI hanya dipanggil satu kali saat pengrajin mendaftarkan kain, biayanya sangat ringan untuk dikelola kelompok batik atau BUMDes Wukir Raya. Minggu depan kami siap menguji 5 sampai 15 kain ber-QR selama 14 hari.",
      talkingPoints: [
        "Tegaskan angka +44% keranjang dan +27% beli dari studi Rebecca Minkoff Shopify adalah target ukur pilot, bukan klaim hasil sebelum tes.",
        "Tunjuk peta sentra: ubah ukuran lebar kain, sistem langsung siap dipakai sentra Tenun Lurik Cawas/Pedan Klaten maupun Batik Gulurejo Kulon Progo.",
        "Berhenti tepat sebelum timer 5 menit habis.",
      ],
      stageTip:
        "Akhiri dengan nada tenang dan yakin, lalu sambut sesi tanya jawab juri.",
      judgeQa: [
        {
          judge: "BPD HIPMI DIY (Ekawati / Roviandi)",
          question: "Bagaimana sistem ini membiayai operasional jangka panjang setelah lomba selesai?",
          answer:
            "Pemindaian pembeli gratis di sisi server. Beban AI hanya muncul satu kali per kain saat didaftarkan memakai kuota gratis 500 request per hari atau iuran kas sangat kecil di bawah kelompok batik dan BUMDes Wukir Raya.",
        },
        {
          judge: "Garuda Spark / STMM Komdigi",
          question: "Apakah sistem ini hanya bekerja untuk Wukirsari atau bisa dibawa ke desa lain?",
          answer:
            "Langsung siap dibawa ke desa lain. Mesin 3D dan kalkulator tidak mengunci motif tertentu. Cukup mengubah preset ukuran panjang dan lebar lembaran, SANGGIT siap melayani Tenun Lurik Klaten hingga songket daerah lain.",
        },
      ],
    },
  },
];
