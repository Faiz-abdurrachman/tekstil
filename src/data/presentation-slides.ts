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
 * DATA PRIMER TERVERIFIKASI - KUNJUNGAN LAPANGAN GIRILOYO (10 DES 2026)
 * Seluruh identitas narasumber dianonimkan sesuai Rule 04 (tanpa nama pribadi/no HP).
 * - W1: Pengelola Muda / Sekretaris Paguyuban Galeri Bersama (27 tahun)
 * - W2: Pengurus Senior & Pendiri Paguyuban Batik Tulis Giriloyo
 */
export const FIELD_EVIDENCE = {
  status: "verified" as "pending" | "verified",
  collectionDate: "10 Des 2026 (Wawancara langsung di Giriloyo, Wukirsari)",
  interviewerNote:
    "Wawancara tatap muka dengan Pengelola Digital Galeri (W1) dan Pengurus Senior Paguyuban (W2), identitas disamarkan sesuai Rule 04.",
  revenueSplit: {
    productShare: "Wisata turun -> Jual kain naik seimbang (W2) s/d ~70% area galeri (W1)",
    experienceShare: "~30% wisata di galeri (W1), historis paling besar sebelum wisata menurun (W2)",
    monthlyVolume: "100 - 125 ptg/bln",
    monthlyPeak: "Hampir 200 ptg",
  },
  visitorFlow: {
    monthlyVisits: "~4.000 tamu/bln",
    annualClaim: "45.000 tamu/th",
    peakSeason: "Hari aktif sekolah (study tour Jabar, Jakarta, Jatim), tahun ini melandai",
  },
  clothAvgPriceIdr: "Rp 800 rb - 2,5 jt+",
  clothCraftTime: "2 - 3 bulan (250 x 105-110 cm)",
  tailorFeeLocalIdr: "Rp 250.000 / baju",
  tailorFeeCityIdr: "Rp 500 - 700 rb",
  teamGap: "35 pengurus (1 digital muda, mayoritas ibu senior)",
  quoteBoutiqueAiGap: {
    speaker: "Narasumber W2 (Pengurus Senior Paguyuban)",
    text: "Butik mitra di Jakarta memajang kain kami dengan AI seolah sudah dipakai baju walau belum dipotong. Kami sendiri belum punya alat itu untuk promosi online.",
  },
  quoteBuyerHesitation: {
    speaker: "Narasumber W1 & W2 (Galeri Bersama)",
    text: "Pengelola muda berinisiatif menyediakan kerangka pola kaca di galeri fisik (motif Semen Gurda), sementara untuk pembeli online fitur 3D dan Try-On kami nilai saling berkolaborasi.",
  },
  pilotCommitment: {
    speaker: "Persetujuan Langsung W2 (10 Des 2026)",
    scope: "Disetujui uji pajang 1-2 kain ber-QR langsung di rak Galeri Paguyuban Giriloyo.",
  },
} as const;

export const GSDI_VERIFIED_DATA = {
  villageCode: "3402090008",
  population: "18.563 jiwa",
  hamlets: "16 padukuhan (3 dusun batik Giriloyo)",
  totalUmkm: "838 UMKM",
  textileBusinesses: 315,
  tailorBusinesses: 25,
  textileShare: "38%",
  tailorShare: "3%",
  ratioTextileToTailor: "12,6 : 1",
  digitalScore: "95 / 100",
  economyScore: "72 / 100",
  productScore: "23 / 25",
  exportScore: "3 / 5",
  kopinkraCount: "0 koperasi",
  bumdesUnits: "BUMDes Wukir Raya (3 unit usaha)",
  touristsPerYear: "40.512 - 45.000",
  awards: "UN Tourism Best Tourism Village 2024 & Juara 1 ADWI 2023",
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
    detail: "Masuk keranjang naik dengan 3D dan +27% pemesanan",
  },
  {
    source: "Google Retail Insights",
    metric: "+50%",
    detail: "Interaksi visual 3D lebih tinggi dibanding gambar diam",
  },
  {
    source: "McKinsey & Company",
    metric: "70%",
    detail: "Retur fesyen daring dipicu keraguan ukuran dan fit badan",
  },
] as const;

export const EVAL_VERIFIED_METRICS = {
  v1Score: "14 / 20",
  v2Score: "20 / 20",
  unitTestsPassed: "39 / 39",
  hallucinationRateV2: "0%",
} as const;

export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    slug: "masalah-wukirsari",
    chapter: "01 Masalah & Fakta Desa",
    chapterShort: "Masalah",
    title: "315 Pembatik. 25 Penjahit. Terkunci Kain Datar.",
    summary: "Produk tulis bernilai tinggi dan web peringkat 1, tetapi pembeli ragu melihat kain lembaran.",
    notes: {
      duration: "00:00 sampai 00:55 (55 detik)",
      storyBeat: {
        start: "Hantam juri lewat data GSDI (315 vs 25) plus temuan wawancara hari ini: saat wisata melandai, jualan kain 100-125 potong/bln justru jadi penopang utama omzet.",
        turn: "Bongkar inisiatif warga: di galeri offline pengurus muda sampai membeli kerangka pola kaca (motif Semen Gurda), tetapi online belum punya visual 3D dan Try-On.",
        bridge: "Putar kemeja 3D di kanan: bagaimana membawa inisiatif warga itu menjadi baju 3D & Try-On dalam 10 detik?",
      },
      keyNumbers: [
        "315 usaha tekstil (38%) vs 25 pakaian jadi (3%), rasio 12,6 : 1 (GSDI Survey 2026)",
        "100-125 potong kain/bln (pernah ~200), jual kain naik saat kunjungan wisata menurun hingga setara/unggul 70:30 di galeri (W1 & W2, 10 Des)",
        "40.512 - 45.000 wisatawan/th (~4.000/bln, ramai Senin-Jumat musim study tour, Pemkab Bantul & W2)",
        "59% pembeli kecewa bentuk baju beda dari foto datar (Google Official Blog)",
      ],
      scriptQuote:
        "Tadi pagi kami turun langsung ke Giriloyo menemui pengurus muda dan pendiri paguyuban. Saat kunjungan wisata melandai tahun ini, penjualan 100-125 kain per bulan menjadi penopang utama desa. Bahkan pengurus muda mereka sampai membeli kerangka pola kaca fisik agar tamu di toko terbayang bentuk bajunya, tapi di jalur online pembeli baru melihat kain datar.",
      talkingPoints: [
        "Klik swatch Sido Mukti atau Sekar Jagad di sebelah kanan saat berbicara agar kemeja 3D berganti langsung.",
        "Jelaskan kolaborasi dengan warga: SANGGIT bukan menyingkirkan kerangka kaca di galeri, tetapi membawanya naik kelas ke jalur online dan reseller (sesuai kata W2: saling melengkapi).",
        "Sebut fakta SDM dari W2: dari 35 pengurus (berdiri 2008), baru 1 pengurus muda (27 tahun) yang aktif pegang digital.",
      ],
      stageTip:
        "Penyebutan kerangka pola kaca Semen Gurda dari riset hari ini membuktikan kita benar-benar masuk galeri Giriloyo.",
      judgeQa: [
        {
          judge: "GSDI / Thomas Tatag",
          question: "Wukirsari sudah juara dunia UN Tourism dan punya web ranking 1. Apa yang benar-benar dibutuhkan warga?",
          answer:
            "Pengurus muda mereka sudah membuktikan kebutuhan itu sendiri dengan membeli alat kerangka pola kaca di galeri offline. Namun untuk pembeli online dan 34 pengurus senior lain yang tidak mahir desain, alat 3D dan Try-On AI masih kosong, padahal saat wisata edukasi turun, konversi jual kain harus menopang omzet.",
        },
      ],
    },
  },
  {
    id: 2,
    slug: "solusi-dan-tryon",
    chapter: "02 Solusi Produk & Demo",
    chapterShort: "Solusi + Demo",
    title: "10 Detik Foto. Jadi 3D & Try-On.",
    summary: "Mengubah foto galeri menjadi stiker QR, kemeja 3D, Try-On di foto badan, dan pola potong pasti.",
    notes: {
      duration: "00:55 sampai 03:15 (35 dtk Slide + 1m 45d Live Demo)",
      storyBeat: {
        start: "Tunjukkan 3 alur: Admin/reseller foto 10 dtk -> Pembeli lihat 3D & Try-On tanpa app -> Penjahit terima ukuran pasti.",
        turn: "Geser slider Before/After Try-On tepat di kartu tengah sebagai pembuktian instan anti-gagal koneksi.",
        bridge: "Klik Demo Live di pojok bawah kartu (/unggah, /reka, /jahit) atau tunjukkan alur Telegram bot.",
      },
      keyNumbers: [
        "10 detik foto dari HP biasa atau chat bot Telegram, ibu pembatik cukup ACC motif",
        "0 aplikasi tambahan dan 0 login di browser 4G desa (Skor Digital GSDI 95/100)",
        "Kain 250 x 105-110 cm (W2) otomatis dicek cukup hingga ukuran XXL",
        "Mendukung reseller lepas non-pengurus untuk bantu posting dapat fee (W2)",
      ],
      scriptQuote:
        "Di lapangan, siapa pun, termasuk reseller lepas, boleh memfoto dan menjualkan stok paguyuban untuk dapat komisi. Dengan SANGGIT, foto miring 10 detik otomatis jadi QR dan baju 3D. Pembeli tinggal scan di HP, bahkan bisa mencoba langsung ke foto badan seperti slider ini sebelum kain dipotong.",
      talkingPoints: [
        "Praktekkan menggeser garis Try-On Before/After di kartu tengah di depan juri!",
        "Tunjuk pola potongan 250 x 115 cm di kartu kanan: menjawab kebutuhan penjahit agar kain jutaan rupiah tidak salah gunting.",
        "Klik 1. Unggah / 2. Reka 3D / 3. Jahit di dok bawah untuk demo live web.",
      ],
      stageTip:
        "Jika Wi-Fi venue melambat saat demo Try-On live, slider di Slide 2 ini adalah jaring pengaman instanmu.",
      judgeQa: [
        {
          judge: "Noel Cahyanto (DF Labs)",
          question: "Bagaimana sistem ini membantu 34 pengurus lain yang bukan anak IT?",
          answer:
            "SANGGIT meringkas kerja pemasaran: cukup 1 foto dari HP atau chat Telegram tanpa install aplikasi. Reseller luar atau ibu pengurus bisa langsung membagikan link 3D + Try-On dan cerita motif Keraton Mataram tanpa harus tahu teknik AI.",
        },
      ],
    },
  },
  {
    id: 3,
    slug: "keunggulan-teknologi-moat",
    chapter: "03 Keunggulan Teknologi",
    chapterShort: "Moat AI",
    title: "AI Merapikan Input. Motif Tetap Asli.",
    summary: "Pemisahan tegas antara AI Vision/VTON di depan dengan Three.js dan rumus potong 0% AI di inti.",
    notes: {
      duration: "03:15 sampai 03:50 (35 detik)",
      storyBeat: {
        start: "Batik tulis dikerjakan 2-3 bulan (W2) dengan pakem khusus Keraton Mataram, jadi tidak boleh diacak-acak AI generatif.",
        turn: "Pisahkan tegas: AI hanya di pintu masuk (luruskan foto + narasi turis & filosofi), 3D Three.js dan kalkulator 0% AI.",
        bridge: "Sebut angka bukti singkat di bawah: lulus 20/20 uji anti-halusinasi & 39/39 tes rumus + keamanan, lalu masuk ke dampak ekonomi.",
      },
      keyNumbers: [
        "2-3 bulan lama buat 1 kain tulis (pewarnaan 2x, W2), jadi 0% toleransi salah motif/ukuran",
        "20 / 20 kasus lolos uji anti-halusinasi (naik dari 14/20 v1, evals/golden_dataset)",
        "39 / 39 tes otomatis kalkulator potong, template jualan, tracer & keamanan lolos (vitest + CI)",
        "5 model AI fallback otomatis (total kuota gratis 1.060 req/hari)",
      ],
      scriptQuote:
        "Satu kain tulis Giriloyo dikerjakan dua sampai tiga bulan dan punya filosofi pakem Keraton Mataram. Karena itu AI tidak kami izinkan menggambar ulang motif atau menghitung meteran. AI hanya meluruskan foto miring dan menerjemahkan cerita, sedangkan tekstur Three.js dan rumus potongnya nol persen AI.",
      talkingPoints: [
        "Sebut temuan W2 bahwa tiap motif punya acara khusus (nikahan, lamaran, 7 bulanan), maka aturan wajib ACC pembatik melarang AI mengarang nama pakem.",
        "Tunjuk lensa perbesaran di kartu tengah sebagai bukti keaslian piksel canting.",
        "Sebut 20/20 eval dan 39/39 test dengan ringkas dari bar paling bawah.",
      ],
      stageTip:
        "Ini amunisi utama untuk menang kategori 'Pemanfaatan AI Paling Tepat Guna'.",
      judgeQa: [
        {
          judge: "Risang & Shean (DF Labs)",
          question: "Apa bukti bahwa AI kalian tidak asal mengarang nama motif keraton atau meloloskan foto buram?",
          answer:
            "Di golden dataset 20 skenario kami, versi awal sempat salah 6 kasus. Setelah menambah blur gate dan aturan wajib ACC pengrajin senior, akurasi naik dari 14/20 ke 20/20 dengan 0% halusinasi pakem, disertai 39/39 tes otomatis untuk rumus meteran, template jualan, observability, dan keamanan di GitHub CI.",
        },
      ],
    },
  },
  {
    id: 4,
    slug: "mesin-nilai-investor",
    chapter: "04 Mesin Nilai & Bukti Lapangan",
    chapterShort: "Nilai Bisnis",
    title: "Nol Stok Mati. Nilai Jahit Tinggal di Desa.",
    summary: "Membawa teknologi AI milik butik Jakarta langsung ke pengrajin dan menghubungkannya ke penjahit desa.",
    notes: {
      duration: "03:50 sampai 04:30 (40 detik)",
      storyBeat: {
        start: "Ceritakan kontras menyentuh dari wawancara W2: butik Jakarta pakai AI jual kain Giriloyo tanpa motong, sementara pengrajin di desa belum punya alatnya!",
        turn: "Tunjukkan keuntungan nyata buat pembeli & desa: jahit di desa Rp 250rb vs kota Rp 500-700rb (hemat 50%+!), kain tetap aman tanpa dead stock.",
        bridge: "Tutup kuat: pengurus galeri SUDAH setuju uji pajang 1-2 kain ber-QR di rak mereka!",
      },
      keyNumbers: [
        "Ongkos jahit premium desa Rp 250.000 vs Rp 500-700 rb di kota (hemat >50%, W1 & W2)",
        "0% stok mati untuk kain Rp 800 rb - 2,5 jt+ (baru dipotong sesudah deal, W2)",
        "+44% masuk keranjang & +27% beli pada riset 3D ritel luar (Shopify / Rebecca Minkoff)",
        "Izin uji coba langsung: disetujui pajang 1-2 kain ber-QR di Galeri Paguyuban (W2, 10 Des)",
      ],
      scriptQuote:
        "Ini temuan terkuat kami di Giriloyo: mitra butik Jakarta sebenarnya sudah memakai AI untuk menjual kain Giriloyo sebelum kainnya dipotong, sementara ibu pembatik di desa belum punya akses alat itu. Di sisi lain, ongkos jahit kualitas premium di desa cuma Rp 250 ribu dibanding Rp 500 sampai 700 ribu di luar kota! SANGGIT menutup dua celah ini sekaligus, dan pengurus sudah mengizinkan kami menguji pajang di rak galeri.",
      talkingPoints: [
        "Soroti perbandingan grafik ongkos jahit Rp 250rb vs Rp 700rb, sebab investor dan HIPMI DIY paling peka sama arbitrase nilai seperti ini!",
        "Jelaskan bagaimana reseller lepas (sistem komisi fee W2) makin cepat jualan karena tinggal bagikan link 3D + Try-On.",
        "Tegaskan bahwa angka +44% (Shopify) adalah rujukan industri yang bakal kita ukur pada uji pajang galeri.",
      ],
      stageTip:
        "Ini slide pembunuh utama (killer slide) untuk investor dan HIPMI DIY. Bicaralah dengan intonasi paling mantap di sini.",
      judgeQa: [
        {
          judge: "BPD HIPMI DIY (Ekawati / Roviandi)",
          question: "Mengapa pembatik mau memakai alat ini kalau pembeli sudah banyak yang punya penjahit langganan?",
          answer:
            "Ada dua mesin cuan: pertama, untuk pasar online dan reseller lepas yang menyumbang pemasaran baru, SANGGIT memberi visual Try-On sekelas butik Jakarta agar konversi beli kain naik. Kedua, bagi wisatawan yang sadar ongkos jahit desa Rp 250 ribu lebih murah separuh harga kota dan pas melihat pola 250 cm, order jahit ikut tinggal di 25 penjahit lokal.",
        },
      ],
    },
  },
  {
    id: 5,
    slug: "ekonomi-ekspansi-transparan",
    chapter: "05 Ekonomi, Skala & Status",
    chapterShort: "Ekonomi & Uji",
    title: "Biaya Nol di Pembeli. Siap Replikasi.",
    summary: "Ekonomi unit sangat ringan dikelola galeri bersama/BUMDes, terukur ekspansinya, dan jujur soal batas.",
    notes: {
      duration: "04:30 sampai 05:00 (30 detik)",
      storyBeat: {
        start: "Tutup sisi finansial: pembeli 0 rupiah di browser, AI Vision cuma 1x saat daftar kain (500/hr gratis).",
        turn: "Tunjuk peta replikasi GSDI (Wukirsari Bantul -> Lurik Klaten -> Kulon Progo) dan jadwal 14 hari uji pajang di rak.",
        bridge: "Akui dengan jujur dan elegan status sistem (strip teruji vs batas terbuka di bawah), lalu ucapkan terima kasih.",
      },
      keyNumbers: [
        "Rp 0 biaya server per scan QR, putar 3D, dan hitung meteran di HP pembeli",
        "1x panggilan AI Vision saat daftar kain (kuota gratis 500/hari), berkelanjutan via kas Paguyuban / BUMDes Wukir Raya (3 unit)",
        "Cakupan replikasi langsung sesuai peta GSDI: DIY, Magelang, dan Klaten",
        "Status jujur: sudah teruji live 39 tes + 20 eval, Try-On simulasi gaya, siap uji galeri 14 hari",
      ],
      scriptQuote:
        "Karena pemindaian QR, pemutaran 3D, dan kalkulator berjalan di HP pembeli dengan biaya nol rupiah, biayanya sangat ringan dikelola Paguyuban maupun BUMDes Wukir Raya. Setelah uji coba di 5 sampai 15 kain galeri minggu ini, arsitektur agnostik dimensi ini siap langsung dipakai sentra Lurik Klaten maupun Batik Kulon Progo.",
      talkingPoints: [
        "Gunakan timeline yang jernih dari kiri ke kanan (Pasang QR -> Uji Galeri & Reseller -> Hitung Konversi -> Duplikasi Sentra Lain).",
        "Baca singkat status keterbukaan di paling bawah agar juri mencatat kepatuhan penuh atas syarat kejujuran sistem.",
      ],
      stageTip:
        "Berhenti tepat di detik 04:55 dengan senyum tenang dan kontak mata ke panel juri.",
      judgeQa: [
        {
          judge: "Garuda Spark / STMM Komdigi",
          question: "Apa bukti solusi ini siap uji coba dan tidak berhenti di hackathon?",
          answer:
            "Per hari ini (10 Des) Pengurus Senior Paguyuban Giriloyo sudah memberi izin menguji pajang 1-2 kain ber-QR langsung di galeri mereka, didukung kesiapan sinyal 95/100 di GSDI dan biaya server Rp 0 untuk setiap scan pembeli.",
        },
      ],
    },
  },
];
