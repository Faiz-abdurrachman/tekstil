# Proposal & Blueprint Teknis SANGGIT

> **Ajang:** Mini Hackathon *Gotong Royong Desa Berdaya 2026* (DF Labs x GSDI x Garuda Spark Innovation Hub Yogyakarta x BPD HIPMI DIY)
> **Studi Kasus Lapangan:** Kampung Batik Giriloyo, Kalurahan Wukirsari, Kapanewon Imogiri, Kabupaten Bantul, DIY (Kode Desa GSDI: `3402090008`)
> **Aplikasi Live:** `https://sanggit-wukirsari.vercel.app` | **Pitch Deck:** `https://sanggit-wukirsari.vercel.app/presentasi`
> **Status Kode:** 39/39 unit test lulus (Vitest + GitHub Actions CI), 20/20 evaluasi kualitas AI (`0%` halusinasi pakem), dan 7/7 alur Live E2E terverifikasi pada 11 Desember 2026.

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

### Nama Solusi / Produk
**SANGGIT** (*Atelier 3D, Virtual Try-On, Kit Jualan, dan Ukur Potong Batik Tulis Wukirsari*).
Kata *sanggit* dalam tata busana batik Jawa berarti teknik menyambungkan motif kain pada garis jahitan atau kancing depan agar pola menyatu utuh dan simetris.

### One-Liner Pitch
SANGGIT membantu pengurus galeri, ibu pembatik, dan reseller lepas Kampung Batik Giriloyo mengatasi keraguan pembeli jarak jauh serta keterbatasan SDM promosi online dengan mengubah satu foto kain lembaran dalam 10 detik menjadi baju 3D 360 derajat, simulasi Try-On di badan, empat kartu Kit Jualan siap unggah, dan kalkulator kecukupan kain terhubung langsung ke penjahit desa via WhatsApp.

### Nilai Utama (*Core Value Proposition*)
Mengunggah foto kain datar ke Instagram, WhatsApp, atau Shopee biasa tidak menyelesaikan empat hambatan inti penjualan batik tulis lembaran bernilai Rp 800.000 sampai Rp 2.500.000:

1. **Mengubah kain datar menjadi wujud baju sebelum dipotong.** Marketplace umum hanya memajang kain persegi 250 x 110 cm. SANGGIT memetakan tekstur foto asli pembatik ke empat potongan baju 3D (Kemeja Panjang, Kemeja Pendek, Outer Modern, Tunik/Dress) di browser pembeli tanpa install aplikasi, dilengkapi Virtual Try-On badan.
2. **Menjaga akurasi budaya dan klaim bahan secara deterministik (0% AI).** Pembuat caption generik berbasis LLM rawan mengarang nama pakem keraton atau melabeli kain pewarna sintetis sebagai pewarna alam. SANGGIT mengunci tekstur 3D, hitungan pola potong, dan template Kit Jualan pada aturan deterministik serta mewajibkan konfirmasi nama motif oleh pengrajin.
3. **Menghapus beban promosi harian dari 1 pengurus muda ke seluruh komunitas.** Satu foto kain dari web atau bot Telegram langsung menghasilkan empat kartu grafis siap posting (Feed IG, Story IG, Shopee, Pricetag Cetak + QR) dan empat variasi caption konsisten. Siapa pun, termasuk reseller lepas berbasis komisi, bisa langsung memasarkan kain tanpa keahlian desain.
4. **Menyambungkan promosi visual langsung ke produksi penjahit lokal desa.** SANGGIT menghitung kecukupan panjang kain (ukuran S sampai XXL atau meteran kustom, termasuk kebutuhan pola *sanggit*) lalu menyusun lembar pola PNG dan pesan WhatsApp berbahasa Indonesia atau Jawa Krama halus ke penjahit mitra Wukirsari (ongkos jahit desa Rp 250.000 dibanding Rp 500.000 sampai Rp 700.000 di luar desa).

---

## 2. Latar Belakang & Identifikasi Masalah (*Problem Statement*)

### Konteks Industri & UMKM Batik
Desa Wisata Wukirsari (18.563 jiwa, 16 padukuhan) meraih Juara 1 ADWI 2023 dan *Best Tourism Village UN Tourism 2024*. Basis ekonomi kreatif utamanya terkonsentrasi di tiga dusun Kampung Batik Giriloyo. Data Pemetaan Potensi Desa GSDI 2026 (`3402090008`) mencatat **838 UMKM** di Wukirsari, terdiri atas **315 usaha tekstil/batik (38%)** dan **25 usaha penjahit (3%)** dengan rasio **12,6 : 1** serta skor infrastruktur sinyal digital **95 / 100**.

Berbeda dari sentra batik cetak massal, Paguyuban Batik Tulis Giriloyo (berdiri 2008, model galeri milik bersama berbasis komunitas) memproduksi **batik tulis manual** berukuran standar **2,5 m x 1,05 sampai 1,10 m** dengan proses pengerjaan **2 hingga 3 bulan** (dua kali pembatikan dan dua kali pewarnaan). Harga jual berkisar **Rp 800.000 hingga Rp 2.500.000 per lembar**.

### Empat *Pain Points* Pemasaran & Penjualan
Wawancara tatap muka pada 10 Desember 2026 di Galeri Paguyuban Giriloyo bersama dua narasumber kunci, yaitu **Pengelola Digital / Sekretaris Paguyuban (W1, 27 tahun)** dan **Pengurus Senior Paguyuban (W2)** (nama pribadi dan nomor telepon disamarkan sesuai kebijakan privasi lapangan), mengonfirmasi empat titik friksi nyata:

1. **Sulit menjelaskan filosofi motif, pakem acara, dan keaslian proses secara konsisten.**
   Batik Giriloyo membawa tradisi Keraton Mataram yang memiliki kesesuaian acara khusus (pernikahan, lamaran, tujuh bulanan). Ketika pembeli menawar karena mengira batik berharga Rp 100.000 sampai Rp 200.000 (temuan W1), penjual harus menjelaskan panjang lebar soal proses canting 2 hingga 3 bulan, jenis pewarna, dan makna motif. Tanpa kartu narasi standar dwibahasa (ID/EN), edukasi bergantung penuh pada ingatan penjaga galeri atau reseller saat membalas chat satu per satu.
2. **Pembuatan katalog, *lookbook* baju jadi, dan materi promosi menyita waktu dan terkendala SDM.**
   Dari **35 pengurus Paguyuban**, mayoritas adalah pembatik ibu-ibu senior. Baru **1 pengurus muda (W1)** yang rutin membuat konten foto dan video harian. Di sisi lain, W2 mengungkapkan bahwa **butik mitra di Jakarta sudah memajang kain kiriman Giriloyo memakai AI seolah sudah dikenakan orang sebelum kain dipotong**, lalu baru membayar kain yang dipilih konsumennya. Galeri desa belum memiliki alat serupa untuk promosi online mereka sendiri.
3. **Trafik online tinggi, tetapi konversi jarak jauh rendah karena hambatan bayangan visual.**
   Website desa (`batikgiriloyo.id` dan `batikgiriloyo.com`) sudah menempati peringkat pertama pencarian organik Google maupun jawaban pencarian AI untuk wisata dan batik Jogja. Namun W1 dan W2 mengakui jalur online baru berfungsi sebagai pintu survei, sedangkan transaksi dominan tetap berlangsung offline di galeri karena calon pembeli takut motif kain jutaan rupiah terlihat berbeda saat menjadi baju. Riset *Google Official Blog* mencatat **59% pembeli fesyen daring kecewa** karena bentuk baju di badan berbeda dari bayangan foto datar. Di galeri fisik sendiri, W1 sampai membeli **kerangka pola kaca berbentuk baju** (didemokan W2 memakai motif *Semen Gurda*) agar tamu bisa menempelkan kain dan membayangkan potongan kemeja. Alat fisik ini tidak bisa diakses pembeli luar kota.
4. **Hambatan operasional ukuran kain, koordinasi jahit, dan celah stok lintas penjual.**
   - *Ukuran & jahit:* Mayoritas pembeli hanya membawa pulang kain lembaran karena ragu kain cukup atau tidak untuk ukuran tubuh mereka dan pola *sanggit*, padahal 25 penjahit mitra lokal menawarkan tarif sekitar **Rp 250.000 per baju** (separuh dari tarif kota Rp 500.000 sampai Rp 700.000).
   - *Celah operasional yang kami catat secara kritis:* Sistem penjualan Giriloyo bersifat terbuka. Pengurus maupun reseller non-pengurus boleh memfoto kain galeri dan mendapat komisi saat laku. Kondisi ini memunculkan dua kebutuhan lanjutan di luar cakupan MVP hari ini: (a) pelacakan status stok *live* (tersedia / dipesan / terjual) agar dua reseller tidak menjual selembar kain unik yang sama, dan (b) alur *pre-order* seragam instansi multi-ukuran. Kedua hal ini kami pisahkan jujur ke Roadmap Bulan 2 dan 3.

### Ringkasan Bukti Validasi Lapangan (10 Desember 2026)

| Fakta Lapangan | Angka / Bukti Terverifikasi | Sumber |
|---|---|---|
| Harga kain batik tulis manual | Rp 800.000 sampai Rp 2.500.000 / lembar | Wawancara W2 (10 Des 2026) |
| Ukuran & durasi pengerjaan | 2,5 m x 1,05 sampai 1,10 m (cukup hingga XXL); 2 sampai 3 bulan | Wawancara W2 |
| Volume penjualan galeri induk | Rata-rata 100 sampai 125 potong/bulan (Nov: 120; puncak ~200) | Wawancara W1 & W2 |
| Arus kunjungan wisatawan | 40.512 sampai 45.000/tahun (~4.000/bulan; tahun ini melandai) | Pemkab Bantul & W2 |
| Pergeseran komposisi omzet | W2 mencatat wisata historis tertinggi namun kini seimbang dengan jual kain karena wisata turun; W1 mencatat wisata ~30% dan jual kain dominan di area galeri | Wawancara W1 & W2 (dicatat proporsional) |
| Rasio SDM digital & penjahit | 1 dari 35 pengurus aktif pegang konten harian; 315 usaha tekstil vs 25 penjahit | Wawancara W2 & GSDI 2026 (`3402090008`) |
| Arbitrase ongkos jahit lokal | Rp 250.000/baju di penjahit mitra desa vs Rp 500.000 sampai Rp 700.000 di luar desa | Wawancara W2 |
| Komitmen uji coba awal | Persetujuan tatap muka uji pajang 1 sampai 2 kain ber-QR di rak Galeri Paguyuban | Wawancara W2 (10 Des 2026) |

---

## 3. Target Pengguna & Persona (*Target Audience*)

### Pengguna Utama (*Primary Users* Harian)

| Persona | Peran di Ekosistem Giriloyo | Perangkat & Kondisi Nyata | Pekerjaan yang Diselesaikan SANGGIT |
|---|---|---|---|
| **1. Pengurus Digital / Sekretaris Galeri** (1/35 pengurus, usia ~27 thn) | Mengelola katalog online, akun IG/TikTok, dan merespons pertanyaan calon pembeli luar kota | Smartphone Android 4G + Telegram/WhatsApp harian | Mengunggah kain baru lewat web `/unggah` atau bot Telegram dalam 10 detik, memakai `/kit` untuk langsung mengunduh 4 poster & caption, serta memantau jumlah unggahan via `/stat`. |
| **2. Ibu Pembatik Senior & Penjaga Galeri** (mayoritas dari 35 pengurus) | Menerima rombongan tamu, menjelaskan makna kain, dan mengelola rak fisik galeri | Smartphone pribadi, enggan memakai aplikasi rumit atau menulis prompt AI | Memfoto kain polos di meja tanpa menulis prompt, cukup memverifikasi satu kolom **Nama Motif**, lalu mencetak stiker **Pricetag + QR** untuk ditempel pada rak kain fisik. |
| **3. Reseller Lepas / Penjual Non-Pengurus Berbasis Fee** | Membantu memasarkan kain galeri ke grup WA, IG, atau kenalan demi komisi transaksi | Smartphone + WhatsApp Status + Instagram | Membuka halaman `/pasar/[id]` untuk menyalin caption akurat (bebas salah klaim pewarna) beserta tautan 3D interaktif agar calon pembelinya bisa mencoba motif di HP sendiri. |

### Pembeli Akhir (*End Buyers*)

| Segmen Pembeli | Profil & Perilaku Belanja | Hambatan Utama | Manfaat Langsung dari SANGGIT |
|---|---|---|---|
| **1. Pembeli Ritel Jarak Jauh / Pencinta Wastra** | Menemukan Giriloyo lewat Google/IG dari luar DIY; mencari batik tulis asli untuk acara resmi | Ragu mentransfer Rp 800 rb sampai Rp 2,5 jt hanya dari foto kain datar | Memutar baju 3D 360 derajat (0% distorsi motif), mencoba gaya di foto badan sendiri (Try-On), membaca narasi motif, dan memastikan kain cukup untuk ukuran badan. |
| **2. Wisatawan Galeri Fisik** (45.000 tamu/tahun, domestik & mancanegara) | Datang ke Giriloyo; sempat melihat kerangka pola kaca di galeri namun perlu perbandingan cepat | Keterbatasan waktu kunjungan rombongan; wisatawan asing butuh penjelasan bahasa Inggris | Memindai stiker QR di rak kain langsung di browser tanpa login, membaca kartu cerita bilingual **ID/EN**, dan memesan jahit langsung ke penjahit desa Rp 250.000. |
| **3. Butik Mitra & Pembeli B2B / Seragam Instansi** | Memilih beberapa kain terlebih dahulu sebelum memutuskan potongan untuk klien kantor/keluarga | Butuh persetujuan visual cepat kepada atasan atau anggota tim yang tidak ikut ke galeri | Membagikan satu tautan halaman `/reka/[id]` kepada pengambil keputusan agar mereka melihat pratinjau baju sebelum kain dipotong dan dikirim. |

---

## 4. Ide Solusi & Fitur Utama (*Proposed Solution & Key Features*)

### Gambaran Alur Solusi
SANGGIT tidak memaksa desa berpindah ke marketplace baru. SANGGIT bekerja sebagai **lapisan visualisasi, materi promosi, dan kalkulator jahit** yang menempel langsung pada kanal yang sudah dipakai warga (rak galeri fisik, WhatsApp, Instagram, Shopee, Telegram, dan website desa). Satu kali foto kain di pintu masuk langsung melayani tiga kebutuhan sekaligus: **promosi penjual (`/pasar`)**, **keyakinan visual pembeli (`/reka`)**, dan **kepastian potong penjahit (`/jahit`)**.

### Pemisahan Tegas: *MVP Scope* Siap Demo vs Fitur Lanjutan (*Nice-to-Have*)

| Kategori | Fitur Inti MVP (Sudah Berjalan & Siap Demo Live) | Fitur Lanjutan (*Nice-to-Have* Pasca-Hackathon) |
|---|---|---|
| **Fokus Marketing** | 1. **Analisis Foto & Dewarp Perspektif** (`/unggah` & Bot Telegram): meluruskan foto kain miring di browser (`perspective-dewarp.ts`) + menolak foto buram/gelap/bukan kain (`guardrails.ts`).<br>2. **Kartu Cerita Bilingual ID/EN** dengan wajib konfirmasi nama motif oleh pengrajin.<br>3. **Kit Jualan 0% AI (`/pasar/[id]`)**: 4 kartu grafis PNG Canvas + QR (Feed IG 1080x1080, Story IG 1080x1920, Shopee 1000x1000, Pricetag Cetak 8,5x5,4 cm) serta 4 template caption + hashtag deterministik yang membedakan pewarna alam vs sintetis.<br>4. **Perintah Bot Telegram `/kit` & `/stat`** + tombol pasca-terbit. | 1. **Foto Clean AI (`/api/marketing/clean`)**: kode & gerbang konfirmasi Asli vs Hasil sudah selesai dibangun, tinggal mengaktifkan billing Gemini Image (saat ini Free Tier kuota image-gen `0/0/0`).<br>2. Penjadwalan posting otomatis ke Instagram/TikTok.<br>3. Rekomendasi jadwal kampanye berbasis musim (Lebaran, wisuda, pernikahan). |
| **Fokus Penjualan** | 1. **Smart Catalog 3D 360 Derajat (`/reka/[id]`)**: 4 model baju sculpted Three.js (Kemeja Panjang, Kemeja Pendek, Outer Modern, Tunik/Dress), fitur geser/skala motif, toggle **Pola Sanggit**, dan kombinasi lengan/kerah polos.<br>2. **Virtual Try-On Badan**: Neural VTON (`Leffa`, `IDM-VTON`, `OOTDiffusion` gratis Rp 0; siap *plug-and-play* `FASHN v1.6` via `FAL_KEY`) dengan fallback proyeksi 3D terkalibrasi + banner status transparan.<br>3. **Stiker QR Lintas Perangkat**: penyimpanan awan Vercel Blob sehingga QR bisa dipindai dari HP mana saja.<br>4. **Kalkulator Kecukupan Kain 0% AI (`/jahit/[id]`)**: rumus deterministik ukuran S sampai XXL & meteran kustom (LD/PB/PL), saran solusi 1-klik (kombinasi polos / lengan pendek / 2 lembar kain), unduh **Tech Pack PNG**, dan **Lead/Order Capture WhatsApp** berbahasa Indonesia atau Jawa Krama halus + kirim ke Telegram penjahit. | 1. **Manajemen Stok Live (*Tersedia / Dibooking / Terjual*)** untuk mencegah konflik transaksi antar reseller lepas.<br>2. **Modul B2B / Custom Order Seragam Massal** (input daftar ukuran banyak orang sekaligus menghitung total lembar kain).<br>3. Integrasi gerbang pembayaran (QRIS/VA) dan cek ongkir otomatis.<br>4. Integrasi tanam (*embed iframe*) langsung ke halaman katalog `batikgiriloyo.id`. |
| **Kualitas & Tata Kelola AI** | 1. **Evaluasi Golden Dataset 20 Kasus** (`14/20` ke `20/20`).<br>2. **Observability Live (`/api/traces`)** tanpa dependensi eksternal (`AsyncLocalStorage` + Vercel Blob, redaksi API key otomatis).<br>3. **39 Unit Test + GitHub Actions CI**. | 1. Dashboard analitik jumlah scan QR per motif & klik tombol WA.<br>2. Sistem peran multi-kelompok batik di luar Galeri Paguyuban induk. |

### Keunggulan & Pembeda (*Differentiator*)
1. **Batas Arsitektural Tegas "AI di Pintu Masuk, 0% AI di Inti Kritis".** Alat desain generik seperti Canva AI atau generator foto produk memodifikasi piksel kain sehingga motif batik berubah bentuk. SANGGIT membatasi AI hanya untuk input lapangan yang berantakan (meluruskan sudut, menyaring foto buram, menyusun draf cerita, dan simulasi gaya Try-On), sementara keaslian piksel canting 3D, rumus meteran penjahit, dan klaim bahan Kit Jualan terkunci 0% AI.
2. **Nol Hambatan Adopsi di Desa.** Pembeli tidak perlu mengunduh aplikasi atau membuat akun. Pengurus tidak perlu menulis prompt. Alur kerja terhubung ke WhatsApp dan Telegram yang sudah dipakai warga sehari-hari.
3. **Menyatukan Huluisasi Promosi dengan Hilirisasi Jahit Lokal.** Aplikasi katalog biasa berhenti di foto produk. SANGGIT menutup celah sampai keputusan potong dan menghubungkan pembeli langsung ke 25 penjahit lokal Wukirsari dengan selisih harga 50% lebih hemat.

---

## 5. Arsitektur Teknis & Alur Kerja (*Technical Architecture & Flow*)

### Alur Pengguna (*User Flow* Langkah demi Langkah)

**A. Alur Penjual / Admin Galeri (`/unggah` atau Bot Telegram -> `/pasar/[id]`)**
1. Admin memfoto selembar kain dari HP (atau mengirim foto ber-caption ukuran & harga ke Bot Telegram), lalu memilih ukuran standar (`250 x 110 cm` atau `225 x 115 cm`), harga, dan jenis pewarna (`alam` / `sintetis`).
2. Browser mengompresi foto (`src/lib/image-resize.ts`) dan mengirimnya ke `POST /api/fabrics/analyze`.
3. `src/ai/analyze-fabric.ts` (Gemini Vision + `src/ai/guardrails.ts`) memeriksa ketajaman, pencahayaan, memastikan objek benar kain, mendeteksi 4 koordinat sudut, dan menyusun draf narasi ID/EN tanpa mengarang nama pakem.
4. Browser meluruskan perspektif kain (`src/core/perspective-dewarp.ts`) dan menampilkan layar konfirmasi **Langkah 2 dari 2** (*Foto Asli vs Tekstur 3D Rapi*). Pengrajin mengonfirmasi nama motif.
5. Admin menekan **Setujui & Buat QR 3D**. `POST /api/fabrics` menyimpan metadata dan tekstur ke **Vercel Blob** (`src/lib/storage.ts`), menerbitkan tautan permanen `/reka/[id]`, kode QR, dan langsung menyediakan akses ke **Kit Jualan `/pasar/[id]`**.
6. Di `/pasar/[id]` (atau ketik `/kit WKR-...` di Telegram), admin atau reseller mengunduh 4 kartu PNG Canvas + menyalin caption IG/WA/Shopee 0% AI dalam satu ketukan.

**B. Alur Pembeli (`/reka/[id]` -> `/jahit/[id]`)**
1. Pembeli memindai stiker QR di rak galeri atau membuka tautan dari IG/WA/Shopee.
2. Di tab **Baju 3D 360 Derajat**, Three.js (`src/three/GarmentCanvas.tsx`) menempelkan tekstur kain asli langsung ke 4 model baju sculpted tanpa biaya server (`Rp 0`). Pembeli bisa mengganti potongan, mengaktifkan pola *sanggit* atau kombinasi polos, dan membaca kartu cerita ID/EN.
3. Di tab **Coba di Badan (Try-On)**, pembeli mengunggah foto berdiri (diproses sementara di memori, tidak pernah disimpan ke database). `POST /api/try-on` memanggil orkestrator Neural VTON (`src/ai/vton-neural.ts`) dengan batas timeout per-engine (`23 detik` di Vercel) agar bisa otomatis berpindah antar-engine (`Leffa` -> `IDM-VTON` -> `OOTDiffusion`) dan memiliki jaring pengaman proyeksi 3D terkalibrasi (`src/core/body-composite.ts`) disertai strip status jujur di atas foto.
4. Pembeli klik **Cek Ukuran & Pesan Jahit** menuju `/jahit/[id]`. Rumus deterministik `src/core/cutting-engine.ts` mengecek status kain (**Cukup**, **Pas**, atau **Kurang berapa cm**) untuk ukuran S sampai XXL atau meteran kustom, menawarkan solusi 1-klik bila kurang, lalu merakit **Tech Pack PNG** dan pesan WhatsApp santun (`src/core/wa-formatter.ts`) berbahasa Indonesia atau Jawa Krama halus ke penjahit lokal.

### Stack & Komponen Sistem Beserta Alasan Pemilihan

| Komponen | Teknologi / Model | Peran di Sistem | Alasan Pemilihan Teknis & Ekonomi |
|---|---|---|---|
| **Web Full-Stack** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 | UI responsif mobile-first (*Modern Keraton Atelier*) + serverless API routes | Satu basis kode ringan, SSR cepat di jaringan 4G desa, zero install bagi pembeli. |
| **Visualisasi Baju 3D** | Three.js & React Three Fiber (`GarmentCanvas.tsx`, 4 model GLB v6) | Pratinjau 360 derajat bermotif 100% piksel kain asli | Berjalan penuh di browser pengguna (**0% AI = Rp 0 biaya server per scan**), menjaga keaslian motif canting. |
| **AI Vision & Guardrail** | Google Gemini (`@google/genai`), rantai fallback 5 model (`gemini-3.5-flash-lite` utama -> `3.1-flash-lite` -> `3.6/3.8-flash`) | Deteksi 4 sudut kain, penolakan foto buram/gelap/bukan kain, draf cerita ID/EN | Kuota Google AI Studio Free Tier **500 RPD gratis** cukup untuk unggahan harian galeri; tarif Paid Tier resmi Des 2026 hanya ~Rp 25 per analisis (`$0.30/$2.50` per 1M token). |
| **Virtual Try-On** | HuggingFace Spaces publik (`Leffa`, `IDM-VTON`, `OOTDiffusion`, bobot `viton_hd`), siap *plug-and-play* fal.ai (`FASHN v1.6`, `Kolors`) | Simulasi lipatan baju fotorealistik di foto badan pembeli | Mode gratis Rp 0 memungkinkan uji coba tanpa modal awal; arsitektur siap beralih ke `FASHN v1.6` (~Rp 1.238/gambar, 5 sampai 12 detik tanpa antrean) saat trafik komersial naik. |
| **Kit Jualan & Kalkulator** | HTML5 Canvas 2D (`PasarClient.tsx`) + TypeScript murni (`marketing-templates.ts`, `cutting-engine.ts`) | 4 kartu grafis PNG + QR, caption jualan, rumus potong 250 cm | Deterministik **0% AI**, latensi milidetik, nol biaya token, nol halusinasi angka atau klaim bahan. |
| **Penyimpanan & Kanal Admin** | Vercel Blob (`@vercel/blob`) + Bot Telegram Webhook (`src/telegram/bot-handler.ts`) | Penyimpanan kain/QR lintas perangkat + unggah/kit langsung dari chat admin | Serverless tanpa maintenance server database manual; Telegram familiar untuk pengurus dan mendukung tombol interaktif + dedup `update_id`. |
| **Observability & Mutu** | `AsyncLocalStorage` Tracer (`src/ai/observability.ts`) + Vitest + GitHub Actions CI | Melacak latensi, status, dan simulasi biaya setiap panggilan AI di `/api/traces` dengan redaksi secret otomatis | Nol dependensi berbayar (seperti LangSmith/Datadog), tetap audit-ready lintas serverless Lambda via Vercel Blob. |

### Bukti Pengujian Kualitas AI & Perangkat Lunak
- **Evaluasi Golden Dataset (`evals/reports/latest-eval-report.json`):** Versi awal (`v1`) hanya lulus **14/20 kasus** karena gagal di 6 skenario: meloloskan foto buram (`E04`) dan terlalu gelap (`E05`), mengarang nama motif *"Batik Kotak Geometris"* (`E07`) dan *"Batik Poleng"* (`E08`), menggandakan awalan kata *"Batik"* (`E09`), serta menghilangkan angka dimensi riil di narasi bahasa Inggris (`E20`). Setelah menambahkan gerbang kualitas foto, aturan wajib konfirmasi motif, dan penguncian dimensi pada prompt `v2`, skor naik menjadi **20/20 (100%) dengan 0% halusinasi pakem**.
- **Pengujian Otomatis & CI:** **39/39 unit test lulus** (9 berkas pengujian mencakup rumus potong, anti-salah-klaim pewarna sintetis, tarif simulasi, ketahanan prompt fallback, rate limiting, keamanan webhook, dan observability), berjalan otomatis di `.github/workflows/ci.yml` pada setiap Pull Request.
- **Uji E2E Live Production (11 Desember 2026 di `sanggit-wukirsari.vercel.app`):** 7 dari 7 alur lulus dengan **0 console error** dan **0 HTTP error >= 400** (Beranda desktop & mobile, Analisis Gemini Vision `2,1 dtk`, 3D + QR + Try-On `IDM-VTON Neural` `26,9 dtk`, Kalkulator XXL + WA, Unduh PNG Kit Jualan, Pitch Deck 9 slide, dan `/api/traces` lintas-Lambda).

### Rencana Demo MVP saat Presentasi (Pemisahan Jujur: LIVE vs MOCK/TERBATAS)

| Bagian Sistem | Status saat Demo Panggung | Catatan Transparansi & Jaring Pengaman |
|---|---|---|
| Unggah kain + Analisis Gemini Vision (`/unggah`) | **100% LIVE** | Menggunakan `Sampel Sogan` atau foto kain riil; Gemini `3.5-flash-lite` merespons dalam ~2 sampai 3 detik. |
| Studio Baju 3D 360 Derajat + QR (`/reka/[id]`) | **100% LIVE** | Berjalan instan di browser (0% AI); kode QR dapat dipindai langsung oleh HP juri. |
| Virtual Try-On Badan (`/reka/[id]` tab Try-On) | **LIVE (dengan Jaring Pengaman)** | Berjalan live via HuggingFace `Leffa`/`IDM-VTON` (~20 sampai 30 dtk, gratis Rp 0). Menggunakan `Contoh Pria` + `Kemeja Pjg` atau `Contoh Wanita` + `Tunik/Dress`. Jika jaringan venue melambat, Slide 5 `/presentasi` menyediakan slider *Before/After* dari output asli SANGGIT serta fallback proyeksi 3D terkalibrasi. |
| Kit Jualan 4 Poster PNG + Caption (`/pasar/[id]`) | **100% LIVE** | Unduh poster Feed/Story/Shopee/Pricetag QR dan salin caption berjalan lokal di browser (0% AI). |
| Kalkulator Potong & Pesan WA (`/jahit/[id]`) | **100% LIVE (Data Mitra Sampel)** | Rumus hitung dan *Tech Pack PNG* berjalan 100% live. Daftar 3 penjahit mitra (`SAMPLE_TAILORS`) dan 7 kain awal menggunakan identitas anonim sesuai Rule 04 (tanpa nomor HP pribadi warga); tombol WA membuka tautan `wa.me` siap kirim (belum transaksi pembayaran). |
| Observability (`/api/traces`) & Bot Telegram | **100% LIVE** | Endpoint `/api/traces` menampilkan span latensi dan simulasi biaya live dari Vercel Blob tanpa bocoran secret. |
| Tombol **Foto Clean AI** di `/pasar/[id]` | **NONAKTIF DI DEMO (Opsional)** | Kode backend & UI konfirmasi sudah siap, tetapi ditandai jujur sebagai *butuh billing Gemini aktif* karena akun Google AI Studio masih Free Tier (kuota image-gen `0/0/0`). |

---

## 6. Dampak, Metrik Keberhasilan & Model Bisnis (*Impact, Metrics & Sustainability*)

### Metrik Keberhasilan (*KPI* Pilot 14 Hari di Galeri Giriloyo)
Kami memisahkan secara jujur antara **metrik rekayasa yang sudah terukur hari ini**, **benchmark industri sebagai acuan**, dan **KPI lapangan yang akan diukur saat pilot 14 hari** pada 1 sampai 2 kain pajang ber-QR:

| Indikator KPI | Kondisi Awal (*Baseline* Lapangan) | Target Pilot 14 Hari | Cara Pengukuran Konkret |
|---|---|---|---|
| **1. Waktu produksi katalog & materi jualan per kain** | ~20 sampai 30 menit manual (foto, rapikan, ketik ulang caption IG/WA/Shopee, kirim satu per satu) | **< 1 menit per kain** (**turun >90%**) | Catat waktu unggah `/unggah` atau Bot Telegram sampai 4 poster + caption di `/pasar/[id]` selesai diunduh (uji langsung bersama W1 & W2). |
| **2. Keterlibatan visual pembeli (Scan QR & 3D/Try-On)** | 0 interaksi 3D online; visualisasi hanya lewat pola kaca fisik di galeri | Minimal **30 scan QR / klik tautan 3D** dan **>= 15% mengklik tombol Cek Ukuran / WA** dalam 14 hari | Hitung lewat parameter tautan `?src=qr_gallery` dan `?src=reseller` serta log interaksi di Vercel Analytics / counter sederhana. |
| **3. Akurasi edukasi motif & klaim bahan** | Penjelasan lisan tidak seragam antar penjaga/reseller | **100% kain terbit** memuat cerita bilingual + konfirmasi nama motif; **0% salah klaim** pewarna alam vs sintetis | Audit langsung seluruh kain terbit pada akhir minggu ke-2 bersama pengurus senior (W2). |
| **4. Penyerapan pesanan jahit penjahit lokal desa** | Mayoritas pembeli hanya membeli kain lembaran (jahit di desa masih minoritas) | Minimal **1 sampai 2 pesanan jahit** atau permintaan ukur terkonversi ke penjahit mitra Rp 250.000 selama pilot | Konfirmasi pencatatan pesanan masuk ke koordinator galeri dan mitra penjahit lokal. |
| **5. Target konversi jangka menengah (*acuan eksternal*)** | Transaksi online murni masih jarang | Menguji kenaikan *inquiry* dan konversi mengacu studi kasus *Shopify / Rebecca Minkoff* (**+44% masuk keranjang**, **+27% pemesanan** dengan 3D) | Perbandingan rasio *chat-to-deal* reseller pada kain ber-link SANGGIT vs foto biasa selama Bulan 2. |

### Dampak Sosial, Budaya & Ekonomi
- **Pelestarian Pakem Budaya:** Mencegah distorsi motif batik tulis Keraton Mataram di ruang digital karena 3D mempertahankan 100% piksel asli dan sistem mewajibkan pengrajin menyetujui nama pakem sebelum terbit.
- **Inklusi Digital Lintas Generasi:** Menurunkan ambang keterampilan digital sehingga 34 pengurus senior dan reseller lepas dapat memproduksi materi jualan setara butik kota tanpa bergantung penuh pada 1 pengurus muda.
- **Efisiensi Modal & Retensi Nilai Tambah Desa:**
  - *Nol stok mati:* Kain bernilai Rp 800.000 sampai Rp 2.500.000 tetap utuh dalam bentuk lembaran hingga pembeli pasti memesan potongan tertentu.
  - *Arbitrase ongkos jahit:* Pembeli menghemat **50% lebih ongkos jahit** (Rp 250.000 di penjahit desa vs Rp 500.000 sampai Rp 700.000 di luar kota), sementara perputaran uang jasa jahit tinggal di 25 penjahit lokal Wukirsari.

### Model Bisnis & Keberlanjutan (*Business Model*)
Struktur biaya SANGGIT dirancang agar tidak membebani pembatik maupun memotong komisi reseller:

1. **Unit Economics Inti Sangat Rendah:**
   - Pemindaian QR, pemutaran 3D Three.js, kalkulator potong *sanggit*, dan Kit Jualan 4 poster + caption berjalan di browser (**Rp 0 per kunjungan pembeli**).
   - Gemini Vision hanya dipanggil **1 kali saat kain baru masuk katalog**. Dengan kuota Free Tier 500 kain/hari, galeri dengan penjualan 100 sampai 125 potong/bulan berjalan pada biaya **Rp 0/bulan**. Kalaupun naik ke Paid Tier resmi Des 2026 (`src/ai/pricing.ts`), 200 kain baru per bulan hanya membutuhkan **~Rp 5.000/bulan** (Rp 25 x 200).
2. **Skema Keberlanjutan 2 Lapis Pasca-Hackathon:**
   - **Lapis 1 (Komunitas Sentra / Desa Wisata: Gratis atau Iuran Kolektif BUMDes):** Fitur inti (3D, QR, Kit Jualan, Kalkulator WA, Try-On publik) tetap **gratis untuk Paguyuban & UMKM desa**. Jika Paguyuban atau **BUMDes Wukir Raya** (3 unit usaha) ingin mengaktifkan Try-On kilat tanpa antrean (`FASHN v1.6` ~Rp 1.238/gambar) atau Foto Clean AI (~Rp 550/gambar), pembiayaan diambil dari kas kolektif galeri sekitar **Rp 100.000 sampai Rp 150.000/bulan** (setara margin kurang dari 1 potong kain dari omzet 120 potong/bulan) tanpa memotong harga pembatik.
   - **Lapis 2 (Freemium Butik / Sentra Skala Luas, mulai Bulan 3):** Paket Pro berlangganan (**Rp 99.000 sampai Rp 249.000/bulan**) bagi butik batik komersial, koperasi tekstil, atau merek wastra modern yang membutuhkan *custom domain*, kuota Try-On komersial cepat, modul seragam B2B multi-ukuran, dan analitik klik katalog. Pendapatan dari butik komersial ikut menyubsidi operasional gratis bagi sentra perajin desa.

---

## 7. Roadmap & Pembagian Tim (*Execution Roadmap & Team*)

### Timeline Aktual Hackathon (8 sampai 12 Desember 2026)

| Tahap & Tanggal | Target Utama | Capaian Terbukti di Repositori |
|---|---|---|
| **Tahap 1: Riset & Desain Arsitektur** (8 Des 2026) | Pemetaan data GSDI Wukirsari (`3402090008`), spesifikasi API/AI, wireframe mobile, dan inti MVP v1 | Lock BRD/PRD/Arsitektur, 4 model 3D v6, Gemini Vision + Guardrail, kalkulator potong, Bot Telegram awal, dan 20-kasus eval (`14/20` -> `20/20`). |
| **Tahap 2: Penguatan Teknis & Deploy Cloud** (9 Des 2026) | Neural VTON (`Leffa`/`IDM-VTON`/`OOTD` + dukungan `fal.ai`), rebrand SANGGIT, persistensi Vercel Blob, halaman `/studi-kasus` | Live deploy pertama di `sanggit-wukirsari.vercel.app`, QR lintas HP aktif via Vercel Blob, hardening timeout serverless. |
| **Tahap 3: Validasi Lapangan & Kolaborasi Fitur** (10 Des 2026) | Wawancara tatap muka di Kampung Batik Giriloyo (W1 & W2) + integrasi fitur Asisten Jualan, Tracer, Audit Keamanan & CI | Data primer lapangan terkunci (harga Rp 800 rb sampai 2,5 jt, jahit Rp 250 rb, 1/35 pengurus digital, izin uji pajang QR); **PR #1** (Kit Jualan `/pasar`, Bot `/kit`/`/stat`, Tracer, 37 test) & **PR #2** (Audit `G3/G4/G5/G8/G10`, tarif Des 2026, CI) ter-merge. |
| **Tahap 4: QA E2E, Pitch Deck & Rombak UI Batik** (11 Des 2026) | E2E QA penuh, Pitch Deck V4 9 Slide, UI *Modern Keraton Atelier* bernuansa Batik Kawung & Tumpal, kalibrasi Try-On | **PR #3** (Fix Hydration `#418`, Trace Blob lintas-Lambda), **PR #4** (Deck 9 Slide Keynote), & **PR #5** (UI Modern Keraton Atelier + Batik + fix Try-On per-engine timeout) ter-merge, live, dan lolos **7/7 Live E2E**. |
| **Tahap 5: Demo Day & Pitching** (12 Des 2026) | Presentasi 5 menit + Demo Live + Q&A Juri di Garuda Spark Innovation Hub, STMM Yogyakarta | Siap demo live end-to-end dengan jaring pengaman slider & `/api/traces`. |

### Rencana Pasca-Hackathon (Roadmap 1 sampai 3 Bulan)

- **Bulan 1 (Minggu 1 sampai 4): Pilot Lapangan Terukur di Kampung Batik Giriloyo**
  - Menindaklanjuti izin tatap muka W2: memfoto 2 sampai 5 kain pilihan Galeri Paguyuban, mencetak stiker Pricetag + QR fisik untuk rak galeri, dan mendampingi W1 serta 3 reseller lepas menggunakan `/pasar/[id]` selama 14 hari.
  - Mengumpulkan metrik nyata (waktu buat katalog, jumlah scan QR, klik tombol WA penjahit, umpan balik kemudahan pakai dari ibu pengurus).
  - **Gerbang Evaluasi (*Go/No-Go* Akhir Bulan 1):** Lanjut ke Bulan 2 hanya jika minimal 80% pengurus uji coba mampu mengunggah kain mandiri di bawah 2 menit dan terjadi peningkatan nyata *inquiry* dari tautan 3D/Kit Jualan.
- **Bulan 2: Penutupan Celah Operasional Lapangan & Integrasi Kanal Desa**
  - Membangun fitur **status stok live** (*Tersedia / Dipesan / Terjual*) berbasis tombol cepat Telegram agar reseller lepas tidak menjual kain yang sudah laku.
  - Mengganti data sampel penjahit dengan direktori penjahit mitra resmi yang telah menyetujui pencantuman kontak bisnis bersama Paguyuban.
  - Menyediakan cuplikan tanam (*embed widget*) agar tombol *"Lihat Baju 3D"* muncul langsung di halaman produk website existing `batikgiriloyo.id`.
- **Bulan 3: Modul B2B Seragam & Replikasi Sentra Wastra DIY-Klaten**
  - Menambahkan modul **kalkulator seragam B2B multi-ukuran** (hitung total lembar kain untuk pesanan kantor/keluarga) dan opsi aktivasi Try-On komersial (`FAL_KEY`) / Foto Clean AI bersama BUMDes Wukir Raya.
  - Karena mesin potong dan pemetaan 3D SANGGIT bersifat agnostik terhadap dimensi kain, arsitektur yang sama direplikasi ke dua sentra tetangga pada peta potensi desa GSDI: **Tenun Lurik Cawas/Pedan (Klaten)** dan **Batik Gulurejo (Kulon Progo)**.

### Pembagian Peran Tim & Disiplin Kolaborasi

Tim terdiri atas **2 pengembang aktif** yang bekerja paralel menggunakan alur **Feature Branch + Pull Request + GitHub Actions CI + Vercel Preview** (tanpa push langsung ke `main`) dan protokol handoff terpusat di [`AGENTS.md`](../AGENTS.md):

| Anggota Tim | Peran Utama | Tanggung Jawab & Kontribusi Terverifikasi di Kode |
|---|---|---|
| **Faiz Abdurrachman** | *Product, Field Research, Core 3D/Try-On, UI Atelier & Pitch* | Riset & wawancara lapangan langsung di Kampung Batik Giriloyo (10 Des 2026); arsitektur inti Next.js, penampil 3D Three.js 4 model, dewarp perspektif, orkestrator Virtual Try-On & kalibrasi fallback; evaluasi 20 kasus (`14/20` -> `20/20`); audit keamanan/tarif **PR #2**; E2E QA & persistensi trace Blob **PR #3**; Pitch Deck 9 Slide `/presentasi` **PR #4**; rombak UI *Modern Keraton Atelier* + ornamen Batik Kawung/Tumpal **PR #5**. |
| **Muhammad Faris Abdurrohman** | *Marketing Automation, Telegram Bot, AI Observability & Hardening* | Membangun fitur Asisten Jualan `/pasar/[id]` (4 poster PNG Canvas + QR, gerbang konfirmasi Foto Clean AI) dan mesin caption deterministik 0% AI (`src/core/marketing-templates.ts`); fitur Bot Telegram `/kit`, `/stat`, tombol pasca-terbit; sistem AI Observability nol-dependensi (`src/ai/observability.ts`, `src/ai/pricing.ts`, `/api/traces`); hardening demo-day `F1 sampai F13` (rate limit, prompt fallback anti-`ENOENT`, dedup webhook, retry aman) beserta 37 unit test awal (**PR #1**); dokumentasi alur (`docs/APP-FLOWS.md`, `status.md`). |
