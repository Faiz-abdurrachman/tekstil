# Proposal & Blueprint Teknis SANGGIT

> **Ajang:** Mini Hackathon *Gotong Royong Desa Berdaya 2026* (DF Labs x GSDI x Garuda Spark Innovation Hub Yogyakarta x BPD HIPMI DIY)
> **Studi Kasus Lapangan:** Kampung Batik Giriloyo, Kalurahan Wukirsari, Kapanewon Imogiri, Kabupaten Bantul, DIY (Kode Desa GSDI: `3402090008`)
> **Aplikasi Live:** `https://sanggit-wukirsari.vercel.app` | **Pitch Deck:** `https://sanggit-wukirsari.vercel.app/presentasi`
> **Status Kode:** **85/85 unit test lulus** (17 file via Vitest + GitHub Actions CI), **20/20 evaluasi kualitas AI** (`0%` halusinasi pakem), dan **7/7 alur Live E2E** terverifikasi pada 11 Desember 2026.

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

### Nama Solusi / Produk
**SANGGIT** (*Bot Penjual Telegram 5 Kartu, Studio Baju 3D, Virtual Try-On, Kit Jualan, dan Ukur Potong Batik Tulis Wukirsari*).
Kata *sanggit* dalam tata busana batik Jawa berarti teknik menyambungkan motif kain pada garis jahitan atau kancing depan agar pola menyatu utuh dan simetris.

### One-Liner Pitch
SANGGIT membantu pengurus galeri, ibu pembatik senior, dan reseller lepas Kampung Batik Giriloyo mengatasi keraguan pembeli jarak jauh serta keterbatasan SDM promosi online dengan mengubah satu foto kain lewat Bot Telegram berbasis tombol menjadi lima kartu baju plus promo diskon, caption siap salin (IG, TikTok, WA, Shopee), ruang baju 3D 360 derajat, simulasi Try-On di badan, dan kalkulator potong terhubung ke penjahit desa via WhatsApp.

### Nilai Utama (*Core Value Proposition*)
Mengunggah foto kain datar ke Instagram, WhatsApp, TikTok, atau Shopee biasa tidak menyelesaikan empat hambatan inti penjualan batik tulis lembaran bernilai Rp 800.000 sampai Rp 2.500.000:

1. **Mengubah kain datar menjadi wujud baju sebelum dipotong.** Marketplace umum hanya memajang kain persegi 250 x 110 cm. SANGGIT menyediakan 5 kartu baju langsung dari Bot Telegram sekaligus ruang 3D 360 derajat (Kemeja Panjang, Kemeja Pendek, Outer Modern, Tunik/Dress) dan Virtual Try-On di browser pembeli tanpa install aplikasi.
2. **Menjaga akurasi budaya, bahan, dan anggaran AI secara ketat.** Generator konten generik rawan mengarang pakem keraton atau melabeli kain pewarna sintetis sebagai pewarna alam. SANGGIT mengunci tekstur 3D, rumus potong *sanggit*, dan template bahan pada aturan deterministik 0% AI, mewajibkan konfirmasi nama motif oleh pengrajin, serta menerapkan batas anggaran harian AI per chat (`Rp 5.000` LLM dan `Rp 10.000` gambar) plus cache Vercel Blob agar ganti promo tidak membeli gambar baru.
3. **Menghapus beban promosi harian dari 1 pengurus muda ke seluruh komunitas.** Penjual cukup mengetuk tombol di Bot Telegram tanpa mengetik kode kain: kirim foto, koreksi harga atau diskon promo `0/5/10/15%` via tombol, lalu langsung menerima 5 kartu PNG siap unggah dan caption terpisah untuk IG, TikTok, WA, dan Shopee.
4. **Menyambungkan promosi visual langsung ke produksi penjahit lokal desa.** SANGGIT menghitung kecukupan panjang kain (ukuran S sampai XXL atau meteran kustom, termasuk kebutuhan pola *sanggit*) lalu menyusun lembar pola PNG dan pesan WhatsApp berbahasa Indonesia atau Jawa Krama halus ke penjahit mitra Wukirsari (ongkos jahit desa Rp 250.000 dibanding Rp 500.000 sampai Rp 700.000 di luar desa).

---

## 2. Latar Belakang & Identifikasi Masalah (*Problem Statement*)

### Konteks Industri & UMKM Batik
Desa Wisata Wukirsari (18.563 jiwa, 16 padukuhan) meraih Juara 1 ADWI 2023 dan *Best Tourism Village UN Tourism 2024*. Basis ekonomi kreatif utamanya terkonsentrasi di tiga dusun Kampung Batik Giriloyo. Data Pemetaan Potensi Desa GSDI 2026 (`3402090008`) mencatat **838 UMKM** di Wukirsari, terdiri atas **315 usaha tekstil/batik (38%)** dan **25 usaha penjahit (3%)** dengan rasio **12,6 : 1** serta skor infrastruktur sinyal digital **95 / 100**.

Berbeda dari sentra batik cetak massal, Paguyuban Batik Tulis Giriloyo (berdiri 2008, model galeri milik bersama berbasis komunitas) memproduksi **batik tulis manual** berukuran standar **2,5 m x 1,05 sampai 1,10 m** dengan proses pengerjaan **2 hingga 3 bulan** (dua kali pembatikan dan dua kali pewarnaan). Harga jual berkisar **Rp 800.000 hingga Rp 2.500.000 per lembar**.

### Empat *Pain Points* Pemasaran & Penjualan
Wawancara tatap muka pada 10 Desember 2026 di Galeri Paguyuban Giriloyo bersama dua narasumber kunci, yaitu **Pengelola Digital / Sekretaris Paguyuban (W1, 27 tahun)** dan **Pengurus Senior Paguyuban (W2)** (nama pribadi dan nomor telepon disamarkan sesuai Rule 04), mengonfirmasi empat titik friksi nyata:

1. **Sulit menjelaskan filosofi motif, pakem acara, dan keaslian proses secara konsisten.**
   Batik Giriloyo membawa tradisi Keraton Mataram yang memiliki kesesuaian acara khusus (pernikahan, lamaran, tujuh bulanan). Ketika pembeli menawar karena mengira batik berharga Rp 100.000 sampai Rp 200.000 (temuan W1), penjual harus menjelaskan proses canting 2 hingga 3 bulan, jenis pewarna, dan makna motif secara berulang. Tanpa kartu narasi standar dwibahasa (ID/EN), edukasi bergantung penuh pada ingatan penjaga galeri atau reseller saat membalas chat satu per satu.
2. **Pembuatan katalog, *lookbook* baju jadi, dan materi promosi menyita waktu dan terkendala SDM.**
   Dari **35 pengurus Paguyuban**, mayoritas adalah pembatik ibu-ibu senior. Baru **1 pengurus muda (W1)** yang rutin membuat konten foto dan video harian. Di sisi lain, W2 mengungkapkan bahwa **butik mitra di Jakarta sudah memajang kain kiriman Giriloyo memakai AI seolah sudah dikenakan orang sebelum kain dipotong**, membayar kain yang terpilih, lalu mengembalikan sisanya ke desa. Galeri desa belum memiliki alat serupa untuk promosi online mereka sendiri.
3. **Trafik online tinggi, tetapi konversi jarak jauh rendah karena hambatan bayangan visual.**
   Website desa (`batikgiriloyo.id` dan `batikgiriloyo.com`) sudah menempati peringkat pertama pencarian organik Google maupun jawaban pencarian AI untuk wisata dan batik Jogja. Namun W1 dan W2 mengakui jalur online baru berfungsi sebagai pintu survei, sedangkan transaksi dominan tetap berlangsung offline di galeri karena calon pembeli takut motif kain jutaan rupiah terlihat berbeda saat menjadi baju. Riset resmi *Google Official Blog* (14 Juni 2023) mencatat **59% pembeli pakaian online kecewa** karena baju di badan berbeda dari foto datar, dan **42% merasa tidak terwakili oleh foto model generik**. Di galeri fisik sendiri, W1 sampai membeli **kerangka pola kaca berbentuk baju** (didemokan W2 memakai motif *Semen Gurda*) agar tamu bisa membayangkan potongan kemeja. Alat fisik ini tidak bisa diakses pembeli luar kota.
4. **Hambatan operasional ukuran kain, koordinasi jahit, dan celah stok lintas penjual.**
   - *Ukuran & jahit:* Mayoritas pembeli hanya membawa pulang kain lembaran karena ragu kain cukup atau tidak untuk ukuran tubuh mereka dan pola *sanggit*, padahal 25 penjahit mitra lokal menawarkan tarif sekitar **Rp 250.000 per baju** (separuh dari tarif kota Rp 500.000 sampai Rp 700.000).
   - *Celah operasional yang kami catat secara kritis:* Sistem penjualan Giriloyo bersifat terbuka. Pengurus maupun reseller non-pengurus boleh memfoto kain galeri dan mendapat komisi saat laku. Kondisi ini memunculkan dua kebutuhan lanjutan di luar cakupan MVP hari ini: (a) pelacakan status stok *live* (tersedia / dipesan / terjual) agar dua reseller tidak menjual selembar kain unik yang sama, dan (b) alur *pre-order* seragam instansi multi-ukuran. Kedua hal ini kami pisahkan jujur ke Roadmap Bulan 2 dan 3.

### Ringkasan Bukti Validasi Primer & Sekunder

| Bukti / Data | Angka Terverifikasi | Sumber |
|---|---|---|
| Harga kain batik tulis manual | Rp 800.000 sampai Rp 2.500.000 / lembar | Wawancara W2 (10 Des 2026) |
| Ukuran & durasi pengerjaan | 2,5 m x 1,05 sampai 1,10 m (cukup hingga XXL); 2 sampai 3 bulan | Wawancara W2 |
| Volume penjualan galeri induk | Rata-rata 100 sampai 125 potong/bulan (Nov: 120; puncak ~200) | Wawancara W1 & W2 |
| Arus kunjungan wisatawan | 40.512 sampai 45.000/tahun (~4.000/bulan; tahun ini melandai) | Pemkab Bantul & W2 |
| Pergeseran komposisi omzet | W2 mencatat wisata historis tertinggi namun kini seimbang dengan jual kain karena wisata turun; W1 mencatat wisata ~30% dan jual kain dominan di area galeri | Wawancara W1 & W2 (dicatat proporsional) |
| Rasio SDM digital & penjahit | 1 dari 35 pengurus aktif pegang konten harian; 315 usaha tekstil vs 25 penjahit | Wawancara W2 & GSDI 2026 (`3402090008`) |
| Arbitrase ongkos jahit lokal | Rp 250.000/baju di penjahit mitra desa vs Rp 500.000 sampai Rp 700.000 di luar desa | Wawancara W2 |
| Komitmen uji coba awal | Persetujuan tatap muka uji pajang 1 sampai 2 kain ber-QR di rak Galeri Paguyuban | Wawancara W2 (10 Des 2026) |
| Kekecewaan foto pakaian 2D | 59% kecewa hasil baju berbeda dari foto datar; 42% tak terwakili model generik | Google Official Blog (14 Juni 2023) |
| Dampak visualisasi 3D di fesyen | +44% masuk keranjang & +27% pemesanan (*Rebecca Minkoff*); hingga +94% rata-rata konversi 3D/AR | Shopify Official Case Study & Merchant Data |

---

## 3. Target Pengguna & Persona (*Target Audience*)

### Pengguna Utama (*Primary Users* Harian)

| Persona | Peran di Ekosistem Giriloyo | Perangkat & Kondisi Nyata | Pekerjaan yang Diselesaikan SANGGIT |
|---|---|---|---|
| **1. Pengurus Digital / Sekretaris Galeri** (1/35 pengurus, usia ~27 thn) | Mengelola katalog online, akun IG/TikTok, dan merespons pertanyaan calon pembeli luar kota | Smartphone Android 4G + Telegram/WhatsApp harian | Mengunggah kain baru lewat Bot Telegram berbasis tombol, membuat album 5 kartu + promo `0/5/10/15%`, menyalin caption IG/TikTok/WA/Shopee, dan memantau biaya/latensi lewat `/stat`. |
| **2. Ibu Pembatik Senior & Penjaga Galeri** (mayoritas dari 35 pengurus) | Menerima rombongan tamu, menjelaskan makna kain, dan mengelola rak fisik galeri | Smartphone pribadi, enggan mengetik kode kain atau menulis prompt AI | Mengetuk tombol **Tambah Kain** di Bot Telegram, mengirim foto, mengoreksi harga/ukuran/pewarna lewat tombol tanpa mengetik kode, lalu mencetak stiker **Pricetag + QR** untuk rak fisik. |
| **3. Reseller Lepas / Penjual Non-Pengurus Berbasis Fee** | Membantu memasarkan kain galeri ke grup WA, IG, atau TikTok demi komisi transaksi | Smartphone + WhatsApp Status + Instagram/TikTok | Mengambil paket 5 kartu dari Telegram atau membuka `/pasar/[id]` untuk menyalin caption akurat (bebas salah klaim pewarna) beserta tautan 3D interaktif agar pembeli bisa mencoba motif di HP sendiri. |

### Pembeli Akhir (*End Buyers*)

| Segmen Pembeli | Profil & Perilaku Belanja | Hambatan Utama | Manfaat Langsung dari SANGGIT |
|---|---|---|---|
| **1. Pembeli Ritel Jarak Jauh / Pencinta Wastra** | Menemukan Giriloyo lewat Google/IG/TikTok dari luar DIY; mencari batik tulis asli untuk acara resmi | Ragu mentransfer Rp 800 rb sampai Rp 2,5 jt hanya dari foto kain datar | Memutar baju 3D 360 derajat (0% distorsi motif), mencoba gaya di foto badan sendiri (Try-On), membaca narasi motif, dan memastikan kain cukup untuk ukuran badan. |
| **2. Wisatawan Galeri Fisik** (45.000 tamu/tahun, domestik & mancanegara) | Datang ke Giriloyo; sempat melihat kerangka pola kaca di galeri namun perlu perbandingan cepat | Keterbatasan waktu kunjungan rombongan; wisatawan asing butuh penjelasan bahasa Inggris | Memindai stiker QR di rak kain langsung di browser tanpa login, membaca kartu cerita bilingual **ID/EN**, dan memesan jahit langsung ke penjahit desa Rp 250.000. |
| **3. Butik Mitra & Pembeli B2B / Seragam Instansi** | Memilih beberapa kain terlebih dahulu sebelum memutuskan potongan untuk klien kantor/keluarga | Butuh persetujuan visual cepat kepada atasan atau anggota tim yang tidak ikut ke galeri | Membagikan satu tautan halaman `/reka/[id]` atau album 5 kartu kepada pengambil keputusan agar mereka melihat pratinjau baju sebelum kain dipotong dan dikirim. |

---

## 4. Ide Solusi & Fitur Utama (*Proposed Solution & Key Features*)

### Gambaran Alur Solusi
SANGGIT tidak memaksa desa berpindah ke marketplace baru. SANGGIT bekerja sebagai **lapisan otomatisasi penjual di Telegram dan katalog interaktif 3D + Try-On + kalkulator jahit di web** yang menempel langsung pada kanal harian warga (rak galeri fisik, WhatsApp, Instagram, TikTok, Shopee, Telegram, dan website desa).

### Pemisahan Tegas: *MVP Scope* Siap Demo vs Fitur Lanjutan (*Nice-to-Have*)

| Kategori | Fitur Inti MVP (Sudah Berjalan & Teruji) | Fitur Lanjutan (*Nice-to-Have* Pasca-Hackathon) |
|---|---|---|
| **Fokus Marketing & Distribusi** | 1. **Bot Telegram Penjual Berbasis Tombol (`src/telegram/bot-handler.ts`, PR #7):** Tambah Kain, kirim foto, koreksi harga/ukuran/pewarna lewat tombol tanpa ketik kode, terbitkan ke cloud Blob.<br>2. **Album 5 Kartu + Promo Diskon (`kit-render.ts`, `kit-service.ts`):** pilih promo `0/5/10/15%` (harga katalog web tetap harga awal), terima 5 kartu Canvas (kain asli + kemeja panjang/pendek + outer pendek + tunik) + unduh 5 PNG, format Story/TikTok, Marketplace, serta **caption terpisah IG, TikTok, WA, dan Shopee**.<br>3. **LLM Marketing Agent + OpenRouter Image Cache:** guard anggaran harian per chat (`Rp 5.000` LLM, `Rp 10.000` gambar) + cache Blob `v3-short-outer` agar ubah promo/format tidak membeli gambar baru (`Rp 0`).<br>4. **Halaman Kit Web 0% AI (`/pasar/[id]`):** 4 kartu PNG Canvas + QR (Feed IG 1080x1080, Story IG 1080x1920, Shopee 1000x1000, Pricetag 8,5x5,4 cm) + caption deterministik. | 1. **Foto Clean AI Web (`/api/marketing/clean`)**: kode & gerbang konfirmasi Asli vs Hasil sudah selesai, menunggu aktivasi billing Gemini Image (akun Free Tier kuota image-gen `0/0/0`).<br>2. Penjadwalan posting otomatis ke Instagram/TikTok.<br>3. Rekomendasi jadwal kampanye berbasis musim acara (Lebaran, wisuda, pernikahan). |
| **Fokus Penjualan & Produksi** | 1. **Smart Catalog 3D 360 Derajat (`/reka/[id]`):** 4 model baju sculpted Three.js (Kemeja Panjang, Kemeja Pendek, Outer Modern, Tunik/Dress), fitur geser/skala motif, toggle **Pola Sanggit**, kombinasi lengan/kerah polos, dan kartu cerita bilingual **ID/EN**.<br>2. **Virtual Try-On Badan:** Neural VTON (`Leffa`, `IDM-VTON`, `OOTDiffusion` gratis Rp 0; siap *plug-and-play* `FASHN v1.6` via `FAL_KEY`) dengan timeout per-engine 23 dtk + fallback proyeksi 3D terkalibrasi & banner status transparan.<br>3. **Stiker QR Lintas Perangkat:** penyimpanan Vercel Blob sehingga QR bisa dipindai dari HP mana saja.<br>4. **Kalkulator Kecukupan Kain 0% AI (`/jahit/[id]` & tombol Cek Jahit di Bot Telegram):** rumus deterministik S sampai XXL & meteran kustom (LD/PB/PL), saran solusi 1-klik (kombinasi polos / lengan pendek / 2 lembar kain), unduh **Tech Pack PNG**, dan **Lead/Order Capture WhatsApp** bahasa Indonesia atau Jawa Krama halus. | 1. **Manajemen Stok Live (*Tersedia / Dibooking / Terjual*)** berbasis database SQL untuk mencegah double-order antar reseller lepas.<br>2. **Modul B2B / Custom Order Seragam Massal** (input daftar ukuran banyak orang sekaligus menghitung total lembar kain).<br>3. Integrasi pembayaran (QRIS/VA) dan cek ongkir otomatis.<br>4. Embed tombol *"Lihat Baju 3D"* langsung ke halaman katalog `batikgiriloyo.id`. |
| **Kualitas & Tata Kelola AI** | 1. **Evaluasi Golden Dataset 20 Kasus** (`14/20` ke `20/20`, `0%` halusinasi pakem).<br>2. **85 Unit Test (17 File) + GitHub Actions CI**.<br>3. **Observability Live (`/api/traces` & `/stat`)** berbasis `AsyncLocalStorage` + Vercel Blob dengan redaksi API key otomatis. | 1. Dashboard analitik jumlah scan QR per motif & rasio klik WA.<br>2. Manajemen peran multi-kelompok batik di luar Galeri Paguyuban induk. |

### Peta Kompetitor & Pembeda (*Competitive Landscape & Differentiator*)
Butik mitra Jakarta bukan kompetitor perangkat lunak kami, melainkan pembeli B2B yang memakai alat AI luar secara manual untuk toko mereka sendiri. Di pasar, SANGGIT berhadapan dengan tiga kelompok kompetitor nyata:

| Kelompok Kompetitor | Contoh Nyata | Kelemahan untuk Batik Tulis Desa | Pembeda Tegas SANGGIT |
|---|---|---|---|
| **1. Tools AI Fashion Global** | *FASHN, Botika, VModel, Canva AI, ChatGPT Image* | Langganan USD (`$20 sampai $99/bln`), butuh laptop & keahlian *prompting*, rawan mengubah piksel motif canting asli, dan tidak paham ukuran 250 cm / *sanggit*. | Berbasis tombol di Telegram tanpa prompt, 3D mempertahankan **100% piksel canting asli (`0% AI`)**, lengkap dengan batas anggaran harian & kalkulator potong. |
| **2. Marketplace & Katalog Statis** | *Shopee, Tokopedia, IG, web katalog biasa* | Hanya menampilkan foto datar kain persegi; pembeli tetap ragu bentuk baju di badan dan kecukupan ukuran. | Bukan lawan, melainkan pelengkap: SANGGIT memasok 5 kartu visual, caption IG/TikTok/WA/Shopee, dan tautan 3D untuk dipakai di kanal mereka. |
| **3. VTON Baju Jadi & Pola Kaca Fisik** | *Google Shopping VTON* & *pola kaca Galeri Giriloyo* | VTON global dibuat untuk baju *ready-to-wear* (sudah dijahit), bukan kain lembaran mentah; pola kaca fisik hanya bisa diakses pengunjung toko. | Menutup celah unik (*white space*): **kain lembaran mentah 2,5 m -> 5 kartu + 3D/Try-On online -> hitung potong -> penjahit lokal desa**. |

---

## 5. Arsitektur Teknis & Alur Kerja (*Technical Architecture & Flow*)

### Alur Pengguna (*User Flow* Langkah demi Langkah)

**A. Alur Penjual / Admin Galeri (Bot Telegram Berbasis Tombol -> Cloud Vercel Blob)**
1. Penjual mengetuk **Tambah Kain** di Bot Telegram (atau membuka jalur cadangan web `/unggah`), lalu mengirim satu foto kain.
2. `src/ai/analyze-fabric.ts` (Gemini Vision + `src/ai/guardrails.ts`) memeriksa ketajaman, pencahayaan, memastikan objek benar kain, meluruskan 4 sudut, dan menyusun draf narasi ID/EN tanpa mengarang nama pakem.
3. Penjual memeriksa ringkasan dan mengoreksi harga (`±Rp 50 rb / ±Rp 100 rb`), ukuran (`225/250 x 105/110/115 cm`), atau pewarna (`alam/sintetis`) cukup lewat tombol, lalu mengetuk **Sudah Benar, Terbitkan** (tersimpan di Vercel Blob).
4. Penjual mengetuk **Buat Kit Jualan (5 gambar)** dan memilih diskon promo (`0/5/10/15%`). `src/telegram/kit-service.ts` dan `kit-render.ts` memanfaatkan cache Blob (`catalog-cache.ts`) atau memanggil OpenRouter Images API (`openrouter-image.ts`) dengan pengecekan anggaran harian, lalu mengirim **album 5 kartu PNG** plus **caption terpisah untuk IG, TikTok, WA, dan Shopee** beserta tombol unduh PNG, Story/TikTok, Marketplace, dan **Link Baju 3D**.

**B. Alur Pembeli (`/reka/[id]` -> `/jahit/[id]`)**
1. Pembeli memindai stiker QR di rak galeri atau mengklik tautan dari IG/TikTok/WA/Shopee.
2. Di tab **Baju 3D 360 Derajat**, Three.js (`src/three/GarmentCanvas.tsx`) menempelkan tekstur kain asli langsung ke 4 model baju sculpted di browser (**Rp 0 biaya server**). Pembeli bisa mengganti potongan, mengaktifkan pola *sanggit* atau kombinasi polos, dan membaca kartu cerita ID/EN.
3. Di tab **Coba di Badan (Try-On)**, pembeli mengunggah foto berdiri (diproses sementara di memori, tidak pernah disimpan ke database). `POST /api/try-on` memanggil orkestrator Neural VTON (`src/ai/vton-neural.ts`) dengan timeout per-engine 23 detik (`Leffa` -> `IDM-VTON` -> `OOTDiffusion`, bobot `viton_hd` agar celana pembeli tetap utuh) dan jaring pengaman proyeksi 3D terkalibrasi (`src/core/body-composite.ts`) disertai strip status jujur di atas foto.
4. Pembeli klik **Cek Ukuran & Pesan Jahit** menuju `/jahit/[id]` (penjual juga bisa mengecek via tombol **Cek Kain untuk Jahit** di Telegram). Rumus deterministik `src/core/cutting-engine.ts` menampilkan status **Cukup / Pas / Kurang**, menawarkan solusi 1-klik, lalu merakit **Tech Pack PNG** dan pesan WhatsApp santun (`src/core/wa-formatter.ts`) berbahasa Indonesia atau Jawa Krama halus ke penjahit lokal.

### Stack & Komponen Sistem Beserta Alasan Pemilihan

| Komponen | Teknologi / Model | Peran di Sistem | Alasan Pemilihan Teknis & Ekonomi |
|---|---|---|---|
| **Web Full-Stack** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 | UI mobile-first (*Modern Keraton Atelier*) + 11 serverless API routes | Satu basis kode ringan, SSR cepat di jaringan 4G desa, nol install bagi pembeli. |
| **Visualisasi Baju 3D** | Three.js & React Three Fiber (`GarmentCanvas.tsx`, 4 model GLB v6) | Pratinjau 360 derajat bermotif 100% piksel kain asli | Berjalan penuh di browser pengguna (**0% AI = Rp 0 per scan**), menjaga keaslian motif canting. |
| **AI Vision & Guardrail** | Google Gemini (`@google/genai`), rantai fallback 5 model (`gemini-3.5-flash-lite` utama) | Deteksi sudut kain, tolak foto buram/gelap/bukan kain, draf cerita ID/EN | Free Tier **500 RPD gratis** cukup untuk galeri harian; tarif Paid Tier Des 2026 hanya ~Rp 25/kain (`$0.30/$2.50` per 1M token). |
| **Bot Penjual 5 Kartu & LLM Agent** | Bot Telegram (`bot-handler.ts`, `agent/`), `@napi-rs/canvas`, OpenRouter Images (`google/gemini-2.5-flash-image`), LLM dinamis (OpenRouter/MUX) | Alur penjual berbasis tombol, 5 kartu PNG + promo 0/5/10/15%, caption IG/TikTok/WA/Shopee | Uji berbayar nyata (`WKR-2026-005`): `Rp 2.604` (`37,5 dtk`) untuk 4 foto pertama, lalu **`Rp 0` (`3,7 dtk`) dari cache Blob** saat ganti promo/format; dilindungi budget guard harian. |
| **Virtual Try-On Web** | HuggingFace Spaces publik (`Leffa`, `IDM-VTON`, `OOTDiffusion`), siap *plug-and-play* fal.ai (`FASHN v1.6`) | Simulasi lipatan baju fotorealistik di foto badan pembeli | Gratis Rp 0 untuk uji coba; siap beralih ke `FASHN v1.6` (~Rp 1.238/gambar, 5 sampai 12 detik) bila trafik komersial naik. |
| **Penyimpanan & Worker** | Vercel Blob (`@vercel/blob`) + Polling Worker (`scripts/telegram-bot-polling.ts`, `Dockerfile.bot`) | Simpan kain, foto, cache kartu, dan trace lintas perangkat; eksekusi kit >60 dtk | Nol maintenance DB SQL di tahap MVP; worker polling membebaskan bot 5 kartu dari batas timeout 60 detik serverless Vercel. |
| **Observability & Mutu** | `AsyncLocalStorage` Tracer (`src/ai/observability.ts`) + Vitest + GitHub Actions CI | Catat latensi, token, dan biaya di `/api/traces` & `/stat` dengan sensor API key otomatis | Nol biaya pihak ketiga, audit-ready lintas serverless Lambda via Vercel Blob. |

### Disiplin SDLC & Bukti Pengujian Kualitas
Kami membangun SANGGIT mengikuti siklus **SDLC 6 tahap** (*Riset Lapangan Giriloyo -> Spec/PRD -> Build Modular lewat 7 Pull Request -> Evaluasi Golden Dataset -> GitHub CI Otomatis -> Live E2E & Tracer*):
- **Evaluasi Golden Dataset (`evals/reports/latest-eval-report.json`):** Naik dari **`14/20` (`v1`)** menjadi **`20/20` (`v2`) dengan `0%` halusinasi pakem**. Enam kegagalan `v1` diperbaiki tuntas: foto buram (`E04`), terlalu gelap (`E05`), mengarang *"Batik Kotak Geometris"* (`E07`) dan *"Batik Poleng"* (`E08`), awalan *"Batik"* ganda (`E09`), serta hilangnya dimensi riil di narasi Inggris (`E20`).
- **Pengujian Otomatis & CI:** **`85/85` unit test lulus (17 file)** mencakup rumus potong, anti-salah-klaim pewarna, tarif simulasi, prompt fallback, rate limiting, keamanan webhook, LLM client, OpenRouter image, cache Blob, render 5 kartu, retry jaringan Telegram, agent tools, dan observability.
- **Uji E2E Live Production (11 Desember 2026 di `sanggit-wukirsari.vercel.app`):** **7/7 alur lulus** dengan 0 console error dan 0 HTTP error >= 400.

### Rencana Demo MVP saat Presentasi (Pemisahan Jujur: LIVE vs MOCK/TERBATAS)

| Bagian Sistem | Status saat Demo Panggung | Catatan Transparansi & Jaring Pengaman |
|---|---|---|
| Bot Telegram Penjual 5 Kartu + Promo | **100% LIVE (Worker Polling di Laptop Operator)** | Dijalankan lewat `TELEGRAM_POLLING_OWNS_BOT=1 pnpm bot:telegram` dengan `NEXT_PUBLIC_APP_URL=https://sanggit-wukirsari.vercel.app` & `BLOB_READ_WRITE_TOKEN` yang sama dengan Vercel (1 kain demo sudah ter-cache di Blob agar cepat & `Rp 0`). |
| Studio Baju 3D 360 Derajat + QR (`/reka/[id]`) | **100% LIVE di Vercel** | Berjalan instan di browser (0% AI); tautan & QR dari Bot langsung bisa dibuka di HP juri. |
| Virtual Try-On Badan (`/reka/[id]` tab Try-On) | **LIVE + Slider Pengaman** | Di slot 5 menit memakai slider *Before/After* interaktif Slide 5 (hasil asli SANGGIT, 0 dtk tunggu); saat Q&A bisa jalankan live (`Contoh Pria` + `Kemeja Pjg` atau `Contoh Wanita` + `Tunik/Dress`). |
| Kit Jualan Web (`/pasar/[id]`) | **100% LIVE di Vercel** | Unduh 4 poster PNG Canvas + QR dan salin caption deterministik 0% AI di browser. |
| Kalkulator Potong & Pesan WA (`/jahit/[id]`) | **100% LIVE (Data Mitra Sampel)** | Rumus hitung dan *Tech Pack PNG* berjalan 100% live. Daftar 3 penjahit mitra (`SAMPLE_TAILORS`) dan kain sampel awal memakai identitas anonim sesuai Rule 04; tombol WA membuka tautan `wa.me` siap kirim (belum payment gateway). |
| Observability (`/api/traces` & `/stat`) | **100% LIVE di Vercel** | Menampilkan span latensi dan biaya dari Vercel Blob dengan redaksi secret otomatis. |
| Tombol **Foto Clean AI** di `/pasar/[id]` | **NONAKTIF DI DEMO (Opsional)** | Kode backend & UI konfirmasi sudah siap, tetapi ditandai jujur sebagai *butuh billing Gemini aktif* karena akun Google AI Studio masih Free Tier (kuota image-gen `0/0/0`). |

---

## 6. Dampak, Metrik Keberhasilan & Model Bisnis (*Impact, Metrics & Sustainability*)

### Metrik Keberhasilan (*KPI* Pilot 14 Hari di Galeri Giriloyo)
Kami membedakan secara jujur antara bukti rekayasa hari ini, benchmark sekunder industri (Google 2023 & Shopify), dan KPI lapangan yang akan diukur selama pilot 14 hari pada 1 sampai 2 kain pajang ber-QR:

| Indikator KPI | Kondisi Awal (*Baseline* Lapangan) | Target Pilot 14 Hari | Cara Pengukuran Konkret |
|---|---|---|---|
| **1. Waktu produksi katalog & materi jualan per kain** | ~20 sampai 30 menit manual (foto, edit, ketik ulang caption IG/TikTok/WA/Shopee) | **< 1 menit per kain** (**turun >90%**) | Catat waktu kirim foto di Bot Telegram sampai 5 kartu + caption selesai diterima (uji bersama W1 & W2). |
| **2. Keterlibatan visual pembeli (Scan QR & 3D/Try-On)** | 0 interaksi 3D online; visualisasi hanya lewat pola kaca fisik di galeri | Minimal **30 scan QR / klik tautan 3D** dan **>= 15% mengklik Cek Ukuran / WA** dalam 14 hari | Hitung lewat parameter tautan `?src=qr_gallery` dan `?src=reseller` serta log analitik. |
| **3. Akurasi edukasi motif & klaim bahan** | Penjelasan lisan tidak seragam antar penjaga/reseller | **100% kain terbit** memuat cerita bilingual + konfirmasi nama motif; **0% salah klaim** pewarna alam vs sintetis | Audit langsung seluruh kain terbit pada akhir minggu ke-2 bersama pengurus senior (W2). |
| **4. Penyerapan pesanan jahit penjahit lokal desa** | Mayoritas pembeli hanya membeli kain lembaran | Minimal **1 sampai 2 pesanan jahit** atau permintaan ukur terkonversi ke penjahit mitra Rp 250.000 | Konfirmasi pencatatan pesanan masuk ke koordinator galeri dan mitra penjahit lokal. |
| **5. Target konversi jangka menengah (*acuan eksternal*)** | Transaksi online murni masih jarang | Menguji kenaikan *inquiry* dan konversi mengacu studi kasus *Shopify / Rebecca Minkoff* (**+44% masuk keranjang**, **+27% pemesanan**, hingga **+94% rata-rata 3D/AR Shopify**) | Perbandingan rasio *chat-to-deal* reseller pada kain ber-link SANGGIT vs foto biasa selama Bulan 2. |

### Dampak Sosial, Budaya & Ekonomi
- **Pelestarian Pakem Budaya:** Mencegah distorsi motif batik tulis Keraton Mataram karena 3D mempertahankan 100% piksel asli, slide 1 album Telegram tetap foto kain asli, dan pengrajin wajib menyetujui nama pakem sebelum terbit.
- **Inklusi Digital Lintas Generasi:** Alur penjual berbasis tombol di Telegram menurunkan ambang keahlian digital sehingga 34 pengurus senior dan reseller lepas dapat memproduksi 5 kartu promosi setara butik kota tanpa bergantung penuh pada 1 pengurus muda.
- **Efisiensi Modal & Retensi Nilai Tambah Desa:** Kain bernilai Rp 800.000 sampai Rp 2.500.000 tetap utuh tanpa stok mati, sementara pembeli menghemat **50% lebih ongkos jahit** (Rp 250.000 di penjahit desa vs Rp 500.000 sampai Rp 700.000 di luar kota) yang mengalir kembali ke 25 penjahit lokal Wukirsari.

### Model Bisnis & Keberlanjutan (*Business Model*)
1. **Unit Economics Terukur:**
   - Scan QR, 3D Three.js, kalkulator potong *sanggit*, dan Kit Jualan web berjalan di browser (**Rp 0 per kunjungan pembeli**).
   - Analisis Gemini Vision hanya dipanggil 1 kali per kain baru (gratis Free Tier hingga 500 kain/hari; tarif Paid Tier ~Rp 25/kain atau ~Rp 5.000 untuk 200 kain/bulan).
   - Pembuatan 4 gambar kartu AI Telegram lewat OpenRouter terukur nyata **Rp 2.604 per kain baru pertama kali**, lalu **Rp 0** untuk semua perubahan promo diskon atau ukuran kartu berkat cache Vercel Blob, dan dibatasi *budget guard* harian.
2. **Skema Keberlanjutan 2 Lapis Pasca-Hackathon:**
   - **Lapis 1 (Komunitas Sentra / Desa Wisata: Gratis atau Iuran Kolektif BUMDes):** Fitur inti (3D, QR, Kit Web 0% AI, Kalkulator WA, Try-On publik) gratis untuk Paguyuban & UMKM desa. Biaya operasional worker 24 jam + kredit gambar OpenRouter untuk 100 sampai 125 kain/bulan sekitar **Rp 150.000 sampai Rp 300.000/bulan** dapat ditanggung kolektif lewat kas Paguyuban atau **BUMDes Wukir Raya** (setara margin kurang dari 1 lembar kain) tanpa memotong komisi pembatik.
   - **Lapis 2 (Freemium Butik / Sentra Skala Luas, mulai Bulan 3):** Paket Pro berlangganan (**Rp 99.000 sampai Rp 249.000/bulan**) bagi butik batik komersial atau merek wastra modern yang membutuhkan *custom domain*, kuota Try-On kilat (`FASHN v1.6`), modul seragam B2B multi-ukuran, dan analitik klik katalog. Pendapatan dari butik komersial ikut menyubsidi operasional gratis bagi sentra perajin desa.

---

## 7. Roadmap & Pembagian Tim (*Execution Roadmap & Team*)

### Timeline Aktual Hackathon (8 sampai 12 Desember 2026)

| Tahap & Tanggal | Target Utama | Capaian Terbukti di Repositori |
|---|---|---|
| **Tahap 1: Riset & Desain Arsitektur** (8 Des 2026) | Pemetaan data GSDI Wukirsari (`3402090008`), spesifikasi API/AI, wireframe mobile, dan inti MVP v1 | Lock BRD/PRD/Arsitektur, 4 model 3D v6, Gemini Vision + Guardrail, kalkulator potong, Bot Telegram awal, dan 20-kasus eval (`14/20` -> `20/20`). |
| **Tahap 2: Penguatan Teknis & Deploy Cloud** (9 Des 2026) | Neural VTON (`Leffa`/`IDM-VTON`/`OOTD` + `fal.ai`), rebrand SANGGIT, persistensi Vercel Blob, `/studi-kasus` | Live deploy pertama di `sanggit-wukirsari.vercel.app`, QR lintas HP aktif via Vercel Blob, hardening timeout serverless. |
| **Tahap 3: Validasi Lapangan & Kolaborasi Fitur** (10 Des 2026) | Wawancara tatap muka di Giriloyo (W1 & W2) + integrasi Kit Jualan, Tracer, Audit Keamanan & CI | Data primer terkunci (harga Rp 800 rb sampai 2,5 jt, jahit Rp 250 rb, 1/35 pengurus digital, izin uji pajang QR); **PR #1** (Kit `/pasar`, Bot `/kit`/`/stat`, Tracer, 37 tes) & **PR #2** (Audit `G3/G4/G5/G8/G10`, tarif Des 2026, CI) ter-merge. |
| **Tahap 4: QA E2E, Deck 9 Slide, UI Batik & Bot 5 Kartu** (11 Des 2026) | E2E QA penuh, Deck 9 Slide, UI *Modern Keraton Atelier* Batik, Bot Telegram penjual 5 kartu + promo, Proposal 7 bab | **PR #3** (Fix Hydration `#418`, Trace Blob), **PR #4** (Deck 9 Slide), **PR #5** (UI Batik + fix Try-On), **PR #7** (Bot Telegram 5 Kartu + Promo + LLM/OpenRouter cache + `Dockerfile.bot` + 46 tes baru -> **85/85 tes**), & **PR #6** (Proposal 7 bab & sinkronisasi PPT) ter-merge & live. |
| **Tahap 5: Demo Day & Pitching** (12 Des 2026) | Presentasi 5 menit (Faiz Solo Speaker) + Demo Live (Mas Faris Operator) + Q&A di Garuda Spark STMM Yogyakarta | Siap demo live end-to-end (Bot Telegram laptop + Web Vercel live) dengan jaring pengaman slider & `/api/traces`. |

### Rencana Pasca-Hackathon (Roadmap 1 sampai 3 Bulan)

- **Bulan 1 (Minggu 1 sampai 4): Pilot Lapangan Terukur di Kampung Batik Giriloyo**
  - Menjalankan worker `Dockerfile.bot` 24 jam di VPS dengan token Blob & URL publik yang sama dengan Vercel, mencetak stiker Pricetag + QR fisik untuk 2 sampai 5 kain pilihan Galeri Paguyuban, dan mendampingi W1 serta 3 reseller lepas selama 14 hari.
  - Mengukur KPI nyata (waktu buat katalog, jumlah scan QR, klik WA penjahit, kemudahan pakai oleh ibu pengurus).
  - **Gerbang Evaluasi (*Go/No-Go* Akhir Bulan 1):** Lanjut ke Bulan 2 hanya jika minimal 80% pengurus uji coba mampu menerbitkan kain dan membuat kit mandiri di bawah 2 menit serta muncul peningkatan *inquiry* dari tautan 3D/5 kartu.
- **Bulan 2: Penutupan Celah Operasional Lapangan & Integrasi Kanal Desa**
  - Menambahkan database SQL ringan untuk **status stok live** (*Tersedia / Dipesan / Terjual*) berbasis tombol cepat Telegram agar reseller lepas tidak menjual kain yang sudah laku.
  - Mengganti data sampel penjahit dengan direktori penjahit mitra resmi yang telah menyetujui pencantuman kontak bisnis bersama Paguyuban.
  - Menyediakan cuplikan tanam (*embed widget*) agar tombol *"Lihat Baju 3D"* muncul langsung di halaman produk website `batikgiriloyo.id`.
- **Bulan 3: Modul B2B Seragam & Replikasi Sentra Wastra DIY-Klaten**
  - Menambahkan modul **kalkulator seragam B2B multi-ukuran** dan paket langganan Pro untuk butik komersial bersama BUMDes Wukir Raya.
  - Karena mesin potong dan pemetaan 3D SANGGIT bersifat agnostik terhadap dimensi kain, arsitektur yang sama direplikasi ke dua sentra tetangga pada peta potensi desa GSDI: **Tenun Lurik Cawas/Pedan (Klaten)** dan **Batik Gulurejo (Kulon Progo)**.

### Pembagian Peran Tim & Disiplin Kolaborasi

Tim terdiri atas **2 pengembang aktif** yang bekerja paralel menggunakan alur **Feature Branch + Pull Request + GitHub Actions CI + Vercel Preview** (tanpa push langsung ke `main`) dan protokol handoff terpusat di [`AGENTS.md`](../AGENTS.md):

| Anggota Tim | Peran Utama | Tanggung Jawab & Kontribusi Terverifikasi di Kode |
|---|---|---|
| **Faiz Abdurrachman** | *Product, Field Research, Core 3D/Try-On, UI Atelier & Pitch Speaker* | Riset & wawancara lapangan langsung di Kampung Batik Giriloyo (10 Des 2026); arsitektur inti Next.js, penampil 3D Three.js 4 model, dewarp perspektif, orkestrator Virtual Try-On & kalibrasi fallback; evaluasi 20 kasus (`14/20` -> `20/20`); audit keamanan/tarif **PR #2**; E2E QA & persistensi trace Blob **PR #3**; Pitch Deck 9 Slide `/presentasi` **PR #4**; UI *Modern Keraton Atelier* + ornamen Batik Kawung/Tumpal **PR #5**; Proposal 7 bab & sinkronisasi akhir **PR #6**. |
| **Muhammad Faris Abdurrohman** | *Telegram Seller Bot, Marketing AI/Kit, Observability, Hardening & Demo Operator* | Membangun fitur Asisten Jualan `/pasar/[id]` (4 poster PNG Canvas + QR) dan mesin caption deterministik 0% AI (`src/core/marketing-templates.ts`); sistem AI Observability nol-dependensi (`src/ai/observability.ts`, `/api/traces`); hardening demo-day `F1 sampai F13` (**PR #1**); membangun **Bot Telegram penjual berbasis tombol 5 kartu + promo 0/5/10/15% + caption IG/TikTok/WA/Shopee + LLM agent + OpenRouter image-gen + cache Blob + budget guard + `Dockerfile.bot`** beserta total 85 unit test (**PR #7**); dokumentasi alur (`docs/APP-FLOWS.md`, `docs/TELEGRAM-SELLER-FLOW.md`, `status.md`). |
