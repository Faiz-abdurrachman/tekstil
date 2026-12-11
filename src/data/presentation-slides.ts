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
 * - W1: Pengelola Digital / Sekretaris Paguyuban Galeri Bersama (27 tahun)
 * - W2: Pengurus Senior & Pendiri Paguyuban Batik Tulis Giriloyo
 */
export const FIELD_EVIDENCE = {
  status: "verified" as const,
  collectionDate: "10 Des 2026 (Wawancara langsung di Giriloyo, Wukirsari)",
  interviewerNote:
    "Wawancara tatap muka dengan Pengelola Digital Galeri (W1) dan Pengurus Senior Paguyuban (W2), identitas disamarkan sesuai Rule 04.",
  revenueSplit: {
    productShare:
      "Saat wisata turun, jual kain naik seimbang (W2) hingga 70% omzet area galeri (W1)",
    experienceShare:
      "Sekitar 30% di area galeri (W1), historis tertinggi sebelum kunjungan turun (W2)",
    monthlyVolume: "100 - 125 ptg/bln",
    monthlyNov: "120 potong (Nov)",
    monthlyPeak: "Hampir 200 ptg",
  },
  visitorFlow: {
    monthlyVisits: "4.000 tamu/bln",
    annualClaim: "45.000 tamu/th",
    peakSeason:
      "Hari aktif sekolah Senin-Jumat (study tour Jabar, Jakarta, Jatim), tahun ini melandai",
  },
  clothAvgPriceIdr: "Rp 800 rb - 2,5 jt",
  clothCraftTime: "2 - 3 bulan (250 x 105-110 cm)",
  tailorFeeLocalIdr: "Rp 250.000",
  tailorFeeCityIdr: "Rp 500 - 700 rb",
  teamGap: "1 dari 35 pengurus aktif pegang digital harian",
  quoteBoutiqueAiGap: {
    speaker: "Pengurus Senior Paguyuban Giriloyo (W2, 10 Des 2026)",
    text: "Butik mitra di Jakarta memajang kain kami dengan AI seolah sudah dipakai orang walau belum dipotong. Kami di desa belum punya alat seperti itu untuk promosi online.",
  },
  pilotCommitment: {
    speaker: "Persetujuan Tatap Muka W2 (10 Des 2026)",
    scope: "Disetujui uji pajang 1 - 2 kain ber-QR langsung di rak Galeri Paguyuban Giriloyo.",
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
  bumdesUnits: "BUMDes Wukir Raya (3 unit usaha)",
  touristsPerYear: "40.512 - 45.000",
  awards: "UN Tourism Best Tourism Village 2024 & Juara 1 ADWI 2023",
} as const;

export const EXTERNAL_BENCHMARKS = [
  {
    source: "Google Official Blog",
    metric: "59%",
    detail: "Pembeli kecewa hasil baju di badan beda dari foto datar",
  },
  {
    source: "Rebecca Minkoff (Shopify)",
    metric: "+44%",
    detail: "Masuk keranjang naik dengan 3D dan +27% pemesanan",
  },
] as const;

export const EVAL_VERIFIED_METRICS = {
  v1Score: "14 / 20",
  v2Score: "20 / 20",
  unitTestsPassed: "39 / 39",
  hallucinationRateV2: "0%",
  fallbackModels: "5 model AI",
} as const;

export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    slug: "hook-kain-kaca",
    chapter: "01 Pembuka",
    chapterShort: "Pembuka",
    title: "Kain tulis dua juta rupiah. Dibayangkan lewat selembar kaca.",
    summary:
      "Pengunjung galeri Giriloyo masih menempelkan kain mahal ke kerangka kaca untuk membayangkan bentuk baju.",
    notes: {
      duration: "00:00 sampai 00:25 (25 detik)",
      storyBeat: {
        start:
          "Buka dengan pengalaman nyata kunjungan ke Kampung Batik Giriloyo: kain tulis manual bernilai Rp 800 ribu sampai Rp 2,5 juta dikerjakan 2 sampai 3 bulan.",
        turn:
          "Pengurus muda galeri sampai membeli kerangka kaca berbentuk baju (didemokan pakai motif Semen Gurda) agar pembeli bisa membayangkan motif itu saat menjadi kemeja.",
        bridge:
          "Klik swatch Sido Mukti atau Sekar Jagad agar kemeja 3D di kanan langsung berubah: inilah yang dibawa SANGGIT ke jalur online.",
      },
      keyNumbers: [
        "Harga batik tulis manual Giriloyo: Rp 800 rb - Rp 2,5 jt per lembar (W2, 10 Des 2026)",
        "Ukuran standar: 2,5 m x 1,05 - 1,10 m, cukup hingga XXL (W2)",
        "Lama pembuatan: 2 - 3 bulan, dua kali pembatikan dan dua kali pewarnaan (W2)",
        "Galeri fisik memakai kerangka pola kaca (motif Semen Gurda) inisiatif pengurus muda (W2)",
      ],
      scriptQuote:
        "Kemarin kami turun langsung ke Kampung Batik Giriloyo, Wukirsari. Di sana, selembar batik tulis bernilai delapan ratus ribu hingga dua setengah juta rupiah dikerjakan hingga tiga bulan. Uniknya, agar pembeli tidak bingung membayangkan kain lembaran jadi baju, pengurus galeri menempelkan kain ke selembar kerangka kaca. Kami hadir membawa inisiatif warga itu menjadi kemeja 3D interaktif.",
      talkingPoints: [
        "Sambil bicara, klik swatch Sido Mukti Indigo atau Sekar Jagad di panel kanan agar juri melihat respons 3D real-time.",
        "Tekankan kita tidak menggantikan kerangka kaca fisik di toko, melainkan melengkapinya untuk pembeli online dan reseller.",
      ],
      stageTip:
        "Bicara tenang dan percaya diri. Biarkan kemeja 3D yang berputar mencuri perhatian mata juri sejak detik pertama.",
      judgeQa: [
        {
          judge: "GSDI (Thomas Tatag)",
          question:
            "Wukirsari sudah menjadi juara desa wisata dunia UN Tourism 2024. Masalah apa yang tersisa?",
          answer:
            "Juara wisata mendatangkan keramaian, tetapi saat kunjungan sekolah melandai tahun ini, omzet desa bertumpu pada penjualan 100 sampai 125 kain per bulan. Di sinilah pembeli jarak jauh terhenti karena hanya melihat foto kain datar.",
        },
      ],
    },
  },
  {
    id: 2,
    slug: "paradoks-online-giriloyo",
    chapter: "02 Paradoks",
    chapterShort: "Paradoks",
    title: "Peringkat satu di Google. Namun pembeli ragu belanja jarak jauh.",
    summary:
      "Website desa mendominasi pencarian organik dan AI, tetapi konversi jarak jauh tetap minim karena pembeli tidak bisa melihat hasil jadi baju.",
    notes: {
      duration: "00:25 sampai 00:45 (20 detik)",
      storyBeat: {
        start:
          "Akui kekuatan desa terlebih dulu: website batikgiriloyo.id dan batikgiriloyo.com duduk di peringkat 1 Google maupun jawaban pencarian AI.",
        turn:
          "Tunjukkan paradoks dari wawancara W1 dan W2: online cuma jadi pintu survei, transaksi dominan tetap offline. Tahun ini kunjungan wisata menurun, sehingga jualan kain 100 - 125 potong per bulan harus menopang desa.",
        bridge:
          "Mengapa calon pembeli luar kota tidak berani checkout? Karena 59% pembeli fesyen pernah kecewa hasil baju berbeda dari bayangan foto datar.",
      },
      keyNumbers: [
        "40.512 - 45.000 wisatawan per tahun atau sekitar 4.000 kunjungan per bulan (Pemkab Bantul & W2)",
        "100 - 125 potong kain terjual per bulan di galeri paguyuban, bulan November 120 potong (W1 & W2)",
        "Website desa peringkat 1 pencarian organik dan AI untuk batik Jogja, tetapi transaksi jarak jauh masih jarang (W1)",
        "59% pembeli fesyen daring kecewa bentuk baju di badan berbeda dari bayangan foto datar (Google Official Blog)",
      ],
      scriptQuote:
        "Secara trafik, Giriloyo sudah luar biasa: website mereka peringkat satu di Google dan menarik empat puluh lima ribu wisatawan per tahun. Namun pengurus mengakui, jalur online baru jadi tempat survei. Transaksi jarak jauh masih jarang karena pembeli ragu membeli kain jutaan rupiah tanpa melihat bentuk bajunya di badan.",
      talkingPoints: [
        "Jelaskan pergeseran omzet tahun ini: wisata belajar batik sempat menurun akibat kondisi ekonomi, sehingga penjualan kain kini menjadi penopang utama.",
        "Jawab keraguan juri soal mengapa menyasar desa yang sudah kuat secara digital: justru karena trafiknya sudah ada, hambatan terbesarnya ada di tahap konversi visual.",
      ],
      stageTip:
        "Beri jeda satu detik setelah menyebut angka 45.000 tamu agar kontras dengan angka transaksi jarak jauh terasa kuat.",
      judgeQa: [
        {
          judge: "BPD HIPMI DIY",
          question:
            "Kalau pembeli memang ingin pegang kain langsung, apakah visualisasi online benar-benar memengaruhi penjualan?",
          answer:
            "Menurut W2, transaksi online murni saat ini hanya terjadi pada pelanggan lama atau pengikut aktif IG yang dilayani foto manual satu per satu. Visualisasi 3D dan Try-On memangkas keraguan pembeli baru dari luar kota sebelum mereka memesan atau datang.",
        },
      ],
    },
  },
  {
    id: 3,
    slug: "celah-lapangan-sdm",
    chapter: "03 Celah Lapangan",
    chapterShort: "Celah SDM",
    title: "Butik Jakarta sudah memakai AI untuk menjual kain desa ini.",
    summary:
      "Mitra butik luar kota sudah memvisualisasikan kain Giriloyo dengan AI sebelum dipotong, sementara di desa baru 1 dari 35 pengurus yang aktif memegang digital harian.",
    notes: {
      duration: "00:45 sampai 01:05 (20 detik)",
      storyBeat: {
        start:
          "Bacakan temuan paling mengejutkan dari wawancara W2: mitra butik di Jakarta membeli kain Giriloyo, memajangnya dengan AI seolah sudah dipakai baju walau belum dipotong, lalu baru membayar kain yang terpilih.",
        turn:
          "Bandingkan dengan kondisi desa: dari 35 pengurus paguyuban, mayoritas pembatik ibu senior dan baru 1 pengurus muda (27 tahun) yang aktif membuat konten harian. Data GSDI 2026 juga mencatat 315 usaha tekstil berbanding 25 penjahit.",
        bridge:
          "Bagaimana memberi kekuatan visual sekelas butik Jakarta itu langsung ke tangan ibu pembatik dan reseller lepas desa?",
      },
      keyNumbers: [
        "35 pengurus Paguyuban (berdiri 2008): baru 1 pengurus muda usia 27 tahun yang rutin kelola konten digital harian (W2)",
        "315 usaha tekstil kain (38%) berbanding 25 usaha penjahit (3%), rasio 12,6 : 1 dari 838 UMKM Wukirsari (GSDI Survey 2026)",
        "Mitra butik Jakarta sudah memajang kain Giriloyo pakai AI sebelum kain dipotong (W2, 10 Des 2026)",
        "Sistem penjualan terbuka: non-pengurus dan reseller lepas boleh bantu menjualkan kain paguyuban dan menerima komisi (W2)",
      ],
      scriptQuote:
        "Ini temuan terpenting kami di lapangan. Ibu pengurus bercerita bahwa mitra butik di Jakarta sudah memakai AI untuk memajang kain Giriloyo seolah sudah dipakai orang, padahal kainnya belum dipotong. Sementara di desa sendiri, dari tiga puluh lima pengurus, mayoritas ibu pembatik senior dan baru satu anak muda yang rutin memegang promosi digital harian.",
      talkingPoints: [
        "Tunjuk kutipan asli W2 di panel kiri lalu arahkan mata juri ke angka 1 / 35 dan grafik 315 vs 25 di kanan.",
        "Tekankan ini bukan asumsi dari ruang rapat, melainkan ketimpangan alat yang diceritakan langsung oleh warga.",
      ],
      stageTip:
        "Ini adalah puncak emosi cerita. Turunkan tempo sedikit saat membacakan kutipan Pengurus Senior.",
      judgeQa: [
        {
          judge: "Noel Cahyanto (DF Labs)",
          question:
            "Kalau pengurus mayoritas ibu senior, apakah mereka sanggup mengoperasikan produk kalian?",
          answer:
            "Ibu pembatik tidak perlu membuka dashboard rumit atau menulis prompt AI. Mereka cukup memfoto kain lewat HP atau mengirim foto ke bot Telegram, lalu menekan satu tombol setuju untuk nama motif.",
        },
      ],
    },
  },
  {
    id: 4,
    slug: "alur-solusi-tiga-langkah",
    chapter: "04 Solusi",
    chapterShort: "Alur Kerja",
    title: "Foto sepuluh detik. Jadi baju 3D, Try-On, dan Kit Jualan.",
    summary:
      "Satu foto kain lewat web atau Telegram menghasilkan stiker QR, pratinjau 3D dan Try-On tanpa aplikasi, Kit Jualan IG/Shopee, serta pola potong WA Jawa Krama.",
    notes: {
      duration: "01:05 sampai 01:25 (20 detik)",
      storyBeat: {
        start:
          "Perkenalkan SANGGIT sebagai tiga langkah super ringkas yang menyambungkan seluruh aktor desa tanpa membuat marketplace baru.",
        turn:
          "Langkah 1: Pengurus atau reseller foto kain 10 detik via HP atau bot Telegram, otomatis terbit QR dan 4 kartu Kit Jualan IG/WA/Shopee. Langkah 2: Pembeli scan di browser 4G tanpa install aplikasi untuk putar 3D dan Try-On. Langkah 3: Rumus 250 cm mengirim pola sanggit via WA Jawa Krama ke penjahit desa.",
        bridge:
          "Mari kita lihat momen ajaibnya ketika kain lembaran langsung menempel di foto badan pembeli.",
      },
      keyNumbers: [
        "10 detik dari foto kain menjadi halaman QR, model 3D 4 potong, dan Kit Jualan 4 format (Feed, Story, Shopee, Pricetag)",
        "0 install aplikasi dan 0 login bagi pembeli (cocok dengan skor sinyal digital Wukirsari 95/100 di GSDI 2026)",
        "Bot Telegram mendukung /kit dan tombol pasca-terbit langsung dari chat",
        "Pola 250 cm otomatis mengecek kecukupan hingga XXL dan menyusun pesan WA Jawa Krama ke penjahit",
      ],
      scriptQuote:
        "Solusi kami, SANGGIT, bekerja dalam tiga langkah tanpa membuat marketplace baru. Pengurus atau reseller cukup memfoto kain sepuluh detik lewat HP atau Telegram. Otomatis tercipta stiker QR, empat kartu Kit Jualan untuk Instagram dan Shopee, ruang 3D di browser pembeli, hingga pesan pola jahit berbahasa Jawa Krama untuk penjahit desa.",
      talkingPoints: [
        "Tunjuk berurutan dari kiri ke kanan: 01 Admin & Reseller, 02 Pembeli Tanpa App, 03 Penjahit Desa.",
        "Sebut Kit Jualan deterministik 0% AI (caption dan 4 poster PNG) yang menjawab langsung keluhan keterbatasan SDM promosi online.",
      ],
      stageTip:
        "Gerakkan tangan perlahan dari kiri ke kanan mengikuti tiga kartu agar audiens mudah menangkap alur end-to-end.",
      judgeQa: [
        {
          judge: "Garuda Spark / STMM",
          question: "Kenapa perlu stiker QR kalau sudah ada website katalog?",
          answer:
            "QR menjembatani dua jalur sekaligus: ditempel di rak galeri fisik untuk 45.000 wisatawan yang datang langsung, dan tautannya dibagikan reseller lepas lewat WA, IG, dan Shopee untuk pembeli jarak jauh.",
        },
      ],
    },
  },
  {
    id: 5,
    slug: "momen-ajaib-tryon",
    chapter: "05 Momen Ajaib",
    chapterShort: "Try-On Live",
    title: "Pembeli melihat batik di badan sebelum gunting menyentuh kain.",
    summary:
      "Slider interaktif sebelum dan sesudah Try-On langsung di panggung sekaligus gerbang menuju demonstrasi aplikasi live.",
    notes: {
      duration: "01:25 sampai 04:05 (15 dtk Slide + 2 mnt 25 dtk Live Demo App)",
      storyBeat: {
        start:
          "Geser langsung slider Before/After Try-On di panggung agar juri melihat perubahan instan dari kaus polos menjadi batik Wahyu Tumurun.",
        turn:
          "Lanjutkan klik tombol Buka Demo Live di sisi kiri untuk mendemonstrasikan alur nyata di sanggit-wukirsari.vercel.app: Unggah -> 3D 360 derajat -> Try-On -> Kit Jualan /pasar -> Kalkulator Jahit & WA.",
        bridge:
          "Setelah juri melihat demo nyata, kembali ke Slide 6 untuk membedah batasan tegas arsitektur AI kami.",
      },
      keyNumbers: [
        "Slider panggung teruji real output SANGGIT (Wahyu Tumurun) sebagai jaring pengaman instan jika sinyal venue melambat",
        "Try-On live berjalan via HuggingFace Neural (IDM-VTON / Leffa / OOTDiffusion) gratis Rp 0 dengan fallback Tier 2 otomatis",
        "Halaman /reka, /pasar, dan /jahit terhubung ke Vercel Blob sehingga QR dapat di-scan lintas HP",
      ],
      scriptQuote:
        "Sebelum gunting menyentuh kain dua juta rupiah, pembeli bisa menggeser pratinjau di badan sendiri seperti ini. Sekarang izinkan saya membuka aplikasi live kami agar juri melihat prosesnya secara nyata dari foto kain hingga Kit Jualan dan pola jahit.",
      talkingPoints: [
        "Geser slider di panggung dari kiri ke kanan sekali dengan halus.",
        "Klik tombol Demo Live untuk masuk ke /unggah atau /reka/kain_wkr_001 dan tunjukkan 3D, Kit Jualan /pasar, serta Kalkulator Jahit.",
        "Jika koneksi Wi-Fi venue padat saat Try-On live, slider ini tetap berdiri sebagai bukti visual yang jujur dan siap pakai.",
      ],
      stageTip:
        "Pastikan tab Demo Live sudah terbuka sebelum naik panggung agar transisi dari Slide 5 ke demo berjalan nol detik tunggu.",
      judgeQa: [
        {
          judge: "Risang Panggalih (DF Labs)",
          question:
            "Bagaimana kalian menjaga akurasi motif batik pada hasil Virtual Try-On?",
          answer:
            "Kami jujur di UI bahwa Virtual Try-On adalah simulasi gaya di badan, sementara detail guratan malam canting asli tetap dikunci pada penampil 3D Three.js yang menempelkan tekstur foto asli tanpa modifikasi piksel generatif.",
        },
      ],
    },
  },
  {
    id: 6,
    slug: "batas-tegas-nol-persen-ai",
    chapter: "06 Batas AI",
    chapterShort: "Batas 0% AI",
    title: "AI merapikan foto miring. Motif dan meteran terkunci nol persen AI.",
    summary:
      "Aturan emas arsitektur SANGGIT: AI hanya di pintu masuk untuk input berantakan, sementara keaslian canting, rumus sanggit, dan caption jualan berjalan deterministik.",
    notes: {
      duration: "04:05 sampai 04:20 (15 detik)",
      storyBeat: {
        start:
          "Batik tulis Keraton Mataram punya pakem acara khusus (pernikahan, lamaran, tujuh bulanan) sehingga tidak boleh dikarang oleh AI.",
        turn:
          "Tunjukkan batas tegas dua kolom: Lapis AI (kiri) hanya merapikan foto miring, menolak foto buram, menulis cerita ID/EN, dan simulasi Try-On. Inti 0% AI (kanan) mengunci tekstur 3D Three.js, rumus meteran TypeScript, dan Kit Jualan deterministik.",
        bridge:
          "Batasan inilah yang membuat akurasi sistem kami terukur dan tahan halusinasi.",
      },
      keyNumbers: [
        "0% piksel AI pada penampil 3D Three.js (tekstur asli foto pembatik)",
        "0% AI pada kalkulator pola potong S sampai XXL sanggit (TypeScript murni)",
        "0% AI pada 4 poster Kit Jualan PNG Canvas dan template caption IG/WA/Shopee (membedakan pewarna alam vs sintetis)",
        "Wajib ACC admin/pengrajin sebelum nama motif pakem disahkan (mencegah halusinasi budaya)",
      ],
      scriptQuote:
        "Di SANGGIT, kami memasang garis batas yang tegas. AI hanya kami izinkan bekerja di pintu masuk untuk meluruskan foto miring, menolak foto buram, dan menerjemahkan narasi turis. Sementara keaslian piksel canting di 3D, hitungan pola potong sanggit, dan template Kit Jualan terkunci nol persen AI.",
      talkingPoints: [
        "Tunjuk lensa perbesaran di sisi kanan sebagai bukti motif asli tidak diubah AI.",
        "Jelaskan kasus pewarna sintetis vs alami di Kit Jualan: aturan deterministik mencegah klaim pewarna alami muncul pada kain sintetis.",
      ],
      stageTip:
        "Slide ini kunci utama untuk meyakinkan juri Kategori 2 tentang ketepatan peran AI.",
      judgeQa: [
        {
          judge: "Shean Michael (DF Labs)",
          question:
            "Kenapa caption dan poster Kit Jualan tidak diserahkan ke LLM saja biar lebih kreatif?",
          answer:
            "Di UMKM desa, kesalahan klaim seperti menyebut kain pewarna sintetis sebagai pewarna alami merusak reputasi galeri. Template deterministik menghasilkan 4 poster PNG dan caption siap salin dalam hitungan milidetik, nol biaya token, dan nol risiko salah klaim.",
        },
      ],
    },
  },
  {
    id: 7,
    slug: "rekayasa-ai-terukur",
    chapter: "07 Bukti Rekayasa",
    chapterShort: "Bukti Eval",
    title: "Terukur, lolos uji kualitas, dan terlacak di setiap panggilan AI.",
    summary:
      "Evaluasi golden dataset naik dari 14/20 menjadi 20/20, didukung 39 tes otomatis di GitHub CI, 5 model fallback, dan observability live di /api/traces.",
    notes: {
      duration: "04:20 sampai 04:35 (15 detik)",
      storyBeat: {
        start:
          "Bukan sekadar prototipe sekali jalan: kami menguji perilaku AI secara sistematis lewat 20 skenario golden dataset.",
        turn:
          "Versi awal gagal di 6 kasus (14/20) karena meloloskan foto buram dan menebak motif. Setelah menambah blur gate dan aturan wajib konfirmasi pengrajin, skor naik menjadi 20/20 dengan 0% halusinasi pakem, disertai 39/39 unit test di CI serta tracer biaya & latensi live di /api/traces.",
        bridge:
          "Teknologi yang kuat harus menghasilkan hitungan bisnis yang masuk akal bagi desa.",
      },
      keyNumbers: [
        "Evaluasi kualitas AI naik dari 14 / 20 (v1) ke 20 / 20 (v2) dengan 0% halusinasi pakem (evals/golden_dataset)",
        "39 / 39 tes otomatis lulus via Vitest dan GitHub Actions CI setiap kali ada Pull Request",
        "Rp 0 biaya server per scan pembeli untuk 3D, Kalkulator, dan Kit Jualan",
        "Observability tanpa library eksternal di /api/traces (Vercel Blob + memory, redaksi secret otomatis) + 5 model AI cadangan",
      ],
      scriptQuote:
        "Untuk membuktikan kualitas AI secara objektif, kami membangun dua puluh skenario uji. Skor kami naik dari empat belas per dua puluh menjadi dua puluh per dua puluh dengan nol halusinasi pakem. Ditambah tiga puluh sembilan tes otomatis di GitHub CI, lima model AI cadangan, serta pelacak latensi dan biaya secara langsung di endpoint traces.",
      talkingPoints: [
        "Tunjuk tiga angka besar secara berurutan: 20/20 Eval, 39/39 Tes & CI, dan Rp 0 per Scan.",
        "Sebut endpoint /api/traces siap dibuka saat sesi tanya jawab juri teknis untuk melihat span real-time beserta keamanan redaksi API key.",
      ],
      stageTip:
        "Nada tegas, lugas, dan berbasis fakta. Juri teknis DF Labs sangat menghargai perbaikan terukur dari 14/20 ke 20/20.",
      judgeQa: [
        {
          judge: "Shean & Risang (DF Labs)",
          question:
            "Bagaimana kalian memantau latensi dan mencegah kebocoran biaya atau API key di produksi?",
          answer:
            "Setiap pemanggilan Gemini dan Try-On dibungkus AsyncLocalStorage tracer di src/ai/observability.ts yang menyensor pola API key/token pada error, mencatat latensi dan estimasi tarif resmi Des 2026, serta menyimpannya ke Vercel Blob agar terbaca lintas serverless route di /api/traces.",
        },
      ],
    },
  },
  {
    id: 8,
    slug: "ekonomi-desa-giriloyo",
    chapter: "08 Ekonomi Desa",
    chapterShort: "Ekonomi",
    title: "Pembeli hemat separuh ongkos jahit. Nilai tambahnya tinggal di desa.",
    summary:
      "Arbitrase nyata di lapangan: jahit lokal Giriloyo Rp 250 ribu vs Rp 500 - 700 ribu di luar kota, nol stok mati untuk kain jutaan, dan pengungkit bagi reseller komisi.",
    notes: {
      duration: "04:35 sampai 04:48 (13 detik)",
      storyBeat: {
        start:
          "Tunjukkan temuan arbitrase harga langsung dari wawancara W1 dan W2: ongkos jahit kualitas rapi di mitra desa Giriloyo Rp 250 ribu, sedangkan di luar kota Rp 500 sampai 700 ribu.",
        turn:
          "Dengan SANGGIT, kain Rp 800 ribu sampai Rp 2,5 juta baru dipotong setelah pembeli deal (0% stok mati), sementara reseller lepas mendapat tautan 3D dan Kit Jualan untuk mempercepat komisi.",
        bridge:
          "Semua angka ini bukan berhenti di kertas, karena galeri sudah memberi lampu hijau uji coba.",
      },
      keyNumbers: [
        "Ongkos jahit mitra lokal Giriloyo Rp 250.000 per baju vs Rp 500 - 700 rb di luar desa (hemat lebih dari 50%, W2)",
        "0% stok mati untuk kain Rp 800 rb - Rp 2,5 jt karena kain baru dipotong setelah deal",
        "KPI Pilot 14 hari: waktu buat katalog+poster turun >90% (~25 mnt -> <1 mnt), >=30 scan QR, 0% salah klaim pewarna",
        "Model bisnis 2 lapis: gratis/iuran kolektif BUMDes Rp 100-150 rb/bln untuk desa + Freemium Pro Rp 99-249 rb/bln untuk butik komersial",
      ],
      scriptQuote:
        "Dari sisi ekonomi, warga mengungkap fakta menarik: ongkos jahit kualitas rapi di penjahit desa hanya dua ratus lima puluh ribu rupiah, separuh dari tarif lima ratus hingga tujuh ratus ribu di luar kota. Kain jutaan rupiah tetap utuh tanpa stok mati, dan ongkos jahit ikut berputar ke dua puluh lima penjahit lokal.",
      talkingPoints: [
        "Soroti batang hijau Rp 250 ribu vs batang abu-abu Rp 500 - 700 ribu sebagai argumen terkuat bagi BPD HIPMI DIY.",
        "Jelaskan secara jujur bahwa angka +44% dari riset Shopify adalah target acuan, sedangkan KPI langsung pilot 14 hari adalah waktu produksi katalog <1 menit, scan QR, dan pesanan jahit lokal.",
      ],
      stageTip:
        "Kontak mata langsung ke juri bisnis/HIPMI DIY saat menyebut penghematan 50% dan nol stok mati.",
      judgeQa: [
        {
          judge: "BPD HIPMI DIY (Ekawati / Roviandi)",
          question: "Dari mana keberlanjutan biaya operasional setelah hackathon selesai?",
          answer:
            "Scan QR, pemutaran 3D, kalkulator potong, dan Kit Jualan berjalan Rp 0 per pembeli di browser. AI Vision hanya dipanggil sekali saat kain masuk galeri (kuota gratis 500 kain/hari; tarif berbayar hanya ~Rp 5.000 untuk 200 kain/bulan). Skema keberlanjutannya 2 lapis: inti gratis atau iuran kolektif Paguyuban/BUMDes Wukir Raya Rp 100-150 rb/bln bila mengaktifkan Try-On kilat berbayar, disubsidi paket Pro Rp 99-249 rb/bln untuk butik komersial.",
        },
        {
          judge: "Panel Juri (KPI & Operasional)",
          question: "Apa KPI terukur kalian di pilot 14 hari, dan celah operasional apa yang belum diselesaikan MVP?",
          answer:
            "KPI 14 hari: waktu bikin katalog+4 poster turun >90% (dari ~25 menit ke <1 menit), minimal 30 scan QR/link 3D, 0% salah klaim pewarna, dan 1-2 konversi ukur jahit desa. Secara jujur, dua hal yang belum ada di MVP adalah status stok live (terjual/booked antar reseller) dan kalkulator seragam B2B multi-ukuran — keduanya masuk Roadmap Bulan 2 dan 3.",
        },
      ],
    },
  },
  {
    id: 9,
    slug: "pilot-replikasi-penutup",
    chapter: "09 Pilot & Skala",
    chapterShort: "Pilot & Skala",
    title: "Diizinkan uji pajang di Giriloyo. Siap direplikasi ke sentra lain.",
    summary:
      "Pengurus senior sudah menyetujui uji pajang kain ber-QR di rak galeri, dengan arsitektur agnostik dimensi siap dibawa ke Lurik Klaten dan Batik Kulon Progo.",
    notes: {
      duration: "04:48 sampai 05:00 (12 detik)",
      storyBeat: {
        start:
          "Sampaikan komitmen nyata yang sudah kami kunci di lokasi pada 10 Des 2026: Pengurus Senior Paguyuban menyetujui uji pajang 1 sampai 2 kain ber-QR langsung di rak Galeri Giriloyo.",
        turn:
          "Jelaskan peta jalan 3 bulan yang disiplin: Bulan 1 pilot 14 hari & evaluasi Go/No-Go di Giriloyo, Bulan 2 fitur stok live reseller + embed di batikgiriloyo.id, Bulan 3 modul B2B seragam & replikasi ke Lurik Klaten dan Batik Kulon Progo.",
        bridge:
          "Sampaikan keterbukaan status sistem dengan tenang, lalu tutup tepat sebelum menit kelima.",
      },
      keyNumbers: [
        "Bulan 1: Pilot 14 hari 2-5 kain ber-QR di Galeri Giriloyo + evaluasi Go/No-Go (target 80% pengurus bisa unggah <2 mnt)",
        "Bulan 2: Status stok live (tersedia/dipesan/terjual) untuk reseller lepas + embed widget ke batikgiriloyo.id",
        "Bulan 3: Modul B2B seragam multi-ukuran + replikasi ke Tenun Lurik Cawas/Pedan Klaten & Batik Gulurejo Kulon Progo",
        "Tim 2 orang (PR + CI): Faiz Abdurrachman (riset lapangan, 3D/Try-On, UI Atelier, pitch) & Muhammad Faris Abdurrohman (Kit Jualan /pasar, Bot Telegram, Tracer & hardening F1-F13)",
      ],
      scriptQuote:
        "Per kemarin, pengurus senior Paguyuban Giriloyo telah mengizinkan kami menguji pajang kain ber-QR langsung di rak galeri mereka. Setelah uji lapangan empat belas hari di Wukirsari, arsitektur yang sama siap direplikasi ke sentra Lurik Klaten dan Batik Kulon Progo. Terima kasih, kami siap berdiskusi.",
      talkingPoints: [
        "Tunjuk peta DIY-Klaten di sebelah kiri dan strip keterbukaan sistem di bawah.",
        "Hentikan presentasi dengan tenang di 04:55 dan persilakan juri bertanya atau mencoba langsung tautan aplikasi.",
      ],
      stageTip:
        "Senyum tenang, ucapkan terima kasih dengan tegas, dan biarkan Slide 9 tetap tampil di layar selama sesi Q&A karena menyediakan akses cepat ke Demo Live dan /api/traces.",
      judgeQa: [
        {
          judge: "Panel Juri Gabungan",
          question: "Mana bagian yang 100% live dan mana yang masih simulasi/mock saat ini?",
          answer:
            "Yang 100% live: Upload + Gemini Vision, 3D 360 derajat, QR Cloud Vercel Blob, Try-On Neural HF + fallback, Kit Jualan 4 poster PNG + caption, Kalkulator Potong + Tech Pack PNG, Bot Telegram, dan Tracer /api/traces. Yang masih simulasi/terbatas: 3 kontak penjahit & 7 kain awal pakai data sampel anonim (Rule 04), WA berupa tautan deep-link siap kirim tanpa payment gateway, dan Foto Clean AI off karena akun Gemini masih Free Tier.",
        },
        {
          judge: "Panel Juri (Tim & Eksekusi)",
          question: "Bagaimana pembagian kerja tim kalian selama 4 hari hackathon ini?",
          answer:
            "Kami berdua bekerja paralel lewat branch, Pull Request, dan GitHub Actions CI. Faiz memegang riset lapangan Giriloyo, arsitektur inti 3D & Try-On, audit keamanan/E2E QA, pitch deck 9 slide, dan UI Modern Keraton Atelier. Mas Faris membangun fitur Asisten Jualan /pasar, Bot Telegram /kit & /stat, sistem AI Observability /api/traces, serta hardening demo-day F1-F13 dan unit test.",
        },
      ],
    },
  },
];
