# MASTER DOKUMEN PROYEK: `SANGGIT` (BRD · PRD · Studi Kasus · Strategi Hackathon)

> **Nama Produk**: **`SANGGIT`** — *Pratinjau Baju 3D, Virtual Try-On & Kalkulator Potong Batik Tulis*
> **Versi Dokumen**: `v2.0` (Selaras 100% dengan implementasi kode aktual per 9 Desember 2026)
> **Ajang**: Free Workshop & Mini Hackathon **Gotong Royong Desa Berdaya 2026** (DF Labs × GSDI × Garuda Spark Innovation Hub Yogyakarta / Komdigi × BPD HIPMI DIY)
> **Desa Studi Kasus**: **Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo), Kapanewon Imogiri, Kabupaten Bantul, DIY** — Desa Dampingan Resmi GSDI (`solidaritasdigital.id/#desa=3402090008`)
> **Dokumen Terkait**: [`BRD.md`](../BRD.md) · [`SPEK.md`](../SPEK.md) · [`ARCHITECTURE-AND-ERD.md`](./ARCHITECTURE-AND-ERD.md) · [`API-AND-AI-SPEC.md`](./API-AND-AI-SPEC.md) · [`TELEGRAM-INTEGRATION-SPEC.md`](./TELEGRAM-INTEGRATION-SPEC.md)

---

## 1. Ringkasan Eksekutif & Filosofi Nama `SANGGIT`

### Kenapa Namanya `SANGGIT`?
Dalam seni jahit batik tulis klasik Yogyakarta, **`sanggit`** berarti teknik memotong dan menyambung motif kain batik secara presisi di garis kancing depan, bahu, dan saku agar corak kiri dan kanan menyatu tanpa patah. Nama ini sekaligus mencerminkan cara kerja produk kita: menyambungkan **315 usaha pembatik kain lembaran**, **calon pembeli/wisatawan**, dan **25 penjahit lokal Wukirsari** dalam satu alur rapi.

### Satu Kalimat Tujuan
Membantu pengurus galeri batik tulis dan penjahit lokal di **Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo)** mengubah **1 foto HP selembar kain datar** menjadi **pratinjau baju 3D 360° akurat motif, simulasi Try-On badan, kartu cerita bilingual (ID/EN), dan lembar kerja potong deterministik** agar pembeli berani membeli batik tulis asli sekaligus menjahitkannya di desa tanpa risiko salah potong.

### Ringkasan Nilai Utama
- **Tanpa stok mati bagi pembatik**: Perajin tetap menjual kain lembaran unik (1 lembar = 1 motif), tidak perlu menjahit spekulatif ukuran S/M/L/XL terlebih dulu.
- **0% halusinasi motif untuk keputusan beli**: Tampilan utama memakai mesin grafik 3D (`Three.js` WebGL) dari tekstur kain asli yang sudah diluruskan (*dewarp*).
- **0% salah hitung meteran kain**: Rumus konveksi pasti (`0% AI`) menghitung kecukupan kain dan ekstra *sanggit* sebelum gunting menyentuh kain Rp 500rb–Rp 1,5jt+.
- **Nilai tambah jasa jahit bertahan di desa**: 1 klik mengirim *Tech Pack* lengkap ke **25 penjahit lokal Wukirsari** lewat WhatsApp (Bahasa Indonesia / Jawa Krama Halus) atau Bot Telegram.

---

## 2. Studi Kasus Niche & Spesifik: Kalurahan Wukirsari (Kampung Batik Tulis Giriloyo)

Alih-alih mengangkat tema abstrak *"UMKM desa kurang promosi"*, **`SANGGIT`** mengunci **1 desa nyata, 1 komoditas spesifik, dan 1 anomali data keras** dari ekosistem penyelenggara sendiri.

### A. Profil & Data Keras Terverifikasi (Zero Karangan)

| Dimensi | Angka / Fakta Terverifikasi | Sumber Primer |
| :--- | :--- | :--- |
| **Lokasi & Status GSDI** | **Kalurahan Wukirsari**, Kapanewon Imogiri, Kab. Bantul, DIY (`18.563 jiwa`, `1.756 ha`, `16 padukuhan`, `±13 km` selatan Kota Yogyakarta). Masuk **20 Desa Dampingan GSDI** (kunjungan lapangan terakhir Tim GSDI: **6 November 2026**). | Dashboard GSDI Survey 2026 (`solidaritasdigital.id/#desa=3402090008`) |
| **Ketimpangan Struktural UMKM (`12,6 : 1`)** | Dari **`838` usaha kecil**, **`315 usaha` (`38%`) adalah usaha tekstil (kain batik lembaran)**, sedangkan **usaha pakaian jadi (penjahit) hanya `25 usaha` (`3%`)**. | Dashboard GSDI Survey 2026 (`solidaritasdigital.id/#desa=3402090008`) |
| **Skor Ekonomi & Kelembagaan** | Skor Ekonomi **`72/100`** (`Diekspor = 3/5` "sebagian kecil", `0 Bank`, `1 ATM`). Ditopang **BUMDes Wukir Raya Wukirsari** (`3 unit usaha`), **`6 Koperasi`**, **`3 Sentra Industri (BATIK)`**, **`50 penginapan`**, **`128 warung makan`**. | Dashboard GSDI Survey 2026 |
| **Kesiapan Infrastruktur Digital** | Skor Digital **`95/100` (Sangat Baik)**: **`3 menara HP`**, sinyal kuat **`4G/5G`**, **`5 operator`**, warga mayoritas memakai HP (`5/5`), jasa pengiriman tersedia (`3/5`). | Dashboard GSDI Survey 2026 |
| **Skala Sentra Batik Tulis Giriloyo** | **±600–700 perajin aktif** (total **1.000–1.500 pembatik**, mayoritas perempuan) di Dusun **Giriloyo, Karang Kulon, Cengkehan**, dinaungi **Paguyuban Batik Tulis Giriloyo (PBTG)** di Karang Kulon (**12–14 kelompok**). | Kemenpar RI, Antara, `batiktulisgiriloyo.com` |
| **Arus Wisatawan Global** | **UN Tourism *Best Tourism Village 2024*** (1 dari 55 desa terbaik dunia) & **Juara 1 ADWI 2023**. Kunjungan menembus **`40.512 wisatawan/tahun`** (puncak `>1.000 orang/hari`, termasuk wisatawan Eropa: Belanda, Belgia, Inggris, Prancis). | Pemkab Bantul (`bantulkab.go.id`), UN Tourism (`unwto.org`) |
| **Spesifikasi Kain & Ancaman *Printing*** | Kain tulis standar **`110–115 cm × 225–250 cm`**, proses canting manual **`1–3 bulan`**, unik (`1 lembar = 1 motif`), harga **`Rp 350.000 – Rp 1.500.000+`** (hingga `Rp 3.000.000+` tulis halus/pewarna alam). Lawannya: **batik *printing* pabrik `Rp 60rb–100rb` sudah berwujud kemeja jadi**. Tenaga perajin batik nasional tercatat menyusut **~20%**. | `batikgiriloyo.com`, Kemenperin BBSPJIKB Yogyakarta, UNY |
| **Audit Kondisi Digital Eksisting (*Prior Art*)** | Audit langsung 8 Des 2026 pada `batiktulisgiriloyo.com` & `batikgiriloyo.com`: **100% hanya foto kain datar + tombol Pre-Order WA manual**. Belum ada pratinjau baju 3D, belum ada simulasi *sanggit*, belum ada kalkulator kecukupan kain, dan belum tersambung ke 25 penjahit lokal. | Audit langsung 8 Des 2026 |

### B. Anatomi 4 Akar Masalah Nyata (*Root Cause Analysis*)
1. **Tembok Imajinasi Pembeli (*Conversion Bottleneck*)**: Pembeli modern dan turis melihat selembar kain persegi datar `225×115 cm` seharga Rp 750.000–Rp 1,5 juta. Mereka kesulitan membayangkan motif itu saat jatuh menjadi kemeja modern, outer kasual, atau tunik. Muncul keraguan ("takut kelihatan tua atau motif terpotong aneh"), lalu batal membeli atau beralih ke batik *printing* pabrik Rp 85.000 yang sudah berbentuk baju.
2. **Perangkap Stok Mati (*Inventory Trap*)**: Karena satu lembar batik tulis memakan waktu 1–3 bulan dan hanya ada 1 potong unik, ibu pembatik tidak bisa menjahit semua kain lebih dulu menjadi stok S/M/L/XL. Jika ukuran tidak cocok dengan pembeli, modal besar langsung tertahan.
3. **Kebocoran Omzet Jahit & Risiko Salah Potong (*Value Leakage*)**: Pembeli yang jadi membeli kain biasanya membawanya pulang ke penjahit kota karena belum tahu apakah kain `225 cm` cukup untuk ukuran `XL/XXL` lengan panjang berpola *sanggit* (butuh ekstra `20–30 cm`). Akibatnya, **25 penjahit lokal Wukirsari** kehilangan potensi omzet jasa jahit **Rp 150.000 – Rp 350.000 per potong**.
4. **Kesenjangan Keterampilan & Bahasa (*Capacity & Language Gap*)**: Pembatik senior (usia 40–60+ tahun) ahli mencanting, bukan operator software 3D atau penulis *copy* bahasa Inggris untuk 40.512+ wisatawan per tahun. Solusi yang memaksa pembatik mengisi formulir rumit akan berakhir jadi *kuburan aplikasi*.

---

## 3. Alasan Strategis Memilih Studi Kasus Ini untuk Hackathon

### A. Mengapa `SANGGIT` Menang di Kedua Kategori Juri Sekaligus

Total hadiah **Rp 6.000.000** diperebutkan oleh **10 tim (20 peserta)** pada **2 kategori resmi**:

#### Kategori 1: *Solusi Paling Relevan untuk Desa*
| Kriteria (Bobot) | Alasan `SANGGIT` Kuat di Sini | Bukti Konkret yang Ditampilkan |
| :--- | :--- | :--- |
| **Pemahaman & Konfirmasi Masalah (`35%`)** | Berangkat dari angka resmi GSDI Survey 2026 (`315 vs 25`), audit situs eksisting Giriloyo, dan lokasi desa hanya **±13 km (~30 menit)** dari venue STMM Yogyakarta sehingga memungkinkan verifikasi lapangan langsung ke Karang Kulon. | Data GSDI `#desa=3402090008`, hasil audit situs, & dokumentasi konfirmasi lapangan (tanpa PII). |
| **Kesesuaian Solusi (`30%`)** | Tidak memaksa pembatik bikin stok baju jadi; menjawab tuntas 3 simpul sekaligus (konversi beli kain, edukasi tulis vs *printing*, dan order jahit ke 25 penjahit lokal). | 1 foto kain HP → 3D 360° → cek meteran 🟢/🟡/🔴 → *Tech Pack* WA/Telegram ke penjahit. |
| **Kondisi Nyata: Perangkat · Koneksi · Keterampilan · Bahasa (`20%`)** | Sinyal Wukirsari `4G/5G` (`95/100`); jalan di browser HP tanpa instal APK/login; input 10 detik cukup 1 foto oleh admin galeri (bukan membebani pembatik senior); bilingual **ID/EN** + **Jawa Krama Halus** (`0% Ngoko kasar`). | Demo responsif di layar mobile `390px` + output pesan WA Jawa Krama & Story Card EN. |
| **Kelayakan Uji Coba Pertama (`15%`)** | Pilot sangat ringan dan realistis: **1 kelompok batik di Dusun Karang Kulon (15–20 kain dipasang QR cetak) + 2–3 penjahit mitra** selama 14 hari dengan biaya API < Rp 20.000/100 kain. | Rencana pilot 2 minggu + unit economics mandiri lewat kas PBTG / BUMDes Wukir Raya. |

#### Kategori 2: *Pemanfaatan AI Paling Tepat Guna*
| Kriteria (Bobot) | Alasan `SANGGIT` Kuat di Sini | Bukti Konkret yang Ditampilkan |
| :--- | :--- | :--- |
| **Ketepatan Peran AI (`30%`)** | Pembagian tegas: AI hanya mengerjakan input tak terstruktur (cek kualitas foto miring/buram/gelap, deteksi 4 sudut kain, narasi budaya ID/EN, dan Try-On gaya). **3D (`Three.js`) menjaga 100% motif asli**; **kalkulator kain = 0% AI**. | Diagram arsitektur hibrida 3-lapis + unit test rumus potong. |
| **Bukti Penggunaan AI (`30%`)** | Live demo upload foto kain miring di `/unggah` (atau Bot Telegram) → AI Vision mengembalikan 4 sudut & menolak foto buram → kartu cerita ID/EN → Neural VTON memasangkan baju ke tubuh. | Live demo + JSON output + perbandingan sebelum/sesudah *dewarp*. |
| **Pengecekan Kualitas & Perbaikan (`25%`)** | Evaluasi otomatis terukur di `evals/golden_dataset.json` (20 kasus uji live Gemini): **`v1` lulus `14/20` (`70%`) → `v2` lulus `20/20` (`100%`)** setelah menambah *blur/dark gate* dan guardrail anti-halusinasi pakem. | Laporan terverifikasi `evals/reports/latest-eval-report.json` + `pnpm test` (`16/16` lulus). |
| **Kejelasan & Keterulangan (`15%`)** | Prompt terversi (`prompts/v1`, `prompts/v2`), runner 1 perintah (`pnpm eval`), `.env.example`, dan arsitektur agnostik kain lembaran (siap replikasi ke Tenun Lurik Cawas/Pedan Klaten & Batik Gulurejo Kulon Progo). | Repo modular + dokumentasi lengkap + diagnostik `/api/health`. |

### B. Keselarasan Lintas Stakeholder Penyelenggara
- **GSDI (Thomas Tatag)**: Menempatkan warga desa (pembatik & penjahit Wukirsari) sebagai tokoh utama; mengikuti 4 langkah *Membaca Desa* (Aktivitas Asli → Rekam dengan Izin → Bantuan AI → Pemeriksaan & Kesepakatan Warga).
- **DF Labs (Noel, Shean, Risang, Raihan, Mauluna)**: Anti AI-slop, disiplin `SPEK.md` dengan daftar fitur yang sengaja dicoret, pembuktian eval `v1 → v2` yang jujur, bahasa daerah (Jawa Krama), keamanan Rule 04 (0 API key bocor, 0 PII warga), dan UI craft bersih.
- **BPD HIPMI DIY (Echa / Roviandi)**: Dampak ekonomi riil yang membuat UMKM desa naik kelas (menaikkan konversi kain Rp 500rb–1,5jt+ dan menahan omzet jasa jahit Rp 150rb–350rb/potong di dalam desa), berkelanjutan mandiri tanpa bergantung hibah permanen.
- **Garuda Spark Innovation Hub / STMM Komdigi**: Inklusif di luar Jakarta dan siap direplikasi lintas sentra kain tradisional Nusantara (*Hub-and-Spoke*).

### C. Cliché Hackathon yang Sengaja Kita Hindari
Mayoritas tim di hackathon "AI untuk Desa" biasanya jatuh ke 4 klise ini: (1) chatbot wisata generik, (2) deteksi penyakit daun standar, (3) marketplace toko online yang bersaing dengan Shopee/Tokopedia, atau (4) generator motif batik AI yang justru menyinggung perajin tulis tangan. **`SANGGIT` membalik pendekatan itu**: melindungi keaslian karya canting tangan manusia dan membereskan titik macet transaksi yang paling menyakitkan di meja galeri.

---

## 4. Business Requirements Document (BRD)

### A. Tujuan Bisnis & KPI Terukur

| Fase | Indikator (KPI) | Target | Status / Cara Ukur |
| :--- | :--- | :--- | :--- |
| **MVP & Penjurian** | Waktu upload 1 foto → QR aktif | **≤ 30 detik** | Teruji live ~6–12 detik analisis + klik setujui |
| **MVP (AI Quality)** | Akurasi Anti-Halusinasi Pakem Batik | **`100%` (`0%` mengarang pakem)** | Teruji live: `v1 (14/20)` → **`v2 (20/20)`** |
| **MVP (Deterministik)** | Akurasi Kalkulator Kain, *Sanggit* & *Fit* | **`100%`** pada semua kasus batas | Teruji otomatis: **`16/16` Vitest unit & security tests** |
| **MVP (Bahasa)** | Kesopanan Pesan WA & Faktualitas EN | **`0%` Jawa Ngoko kasar** | Teruji di E17–E20 (`evals/golden_dataset.json`) |
| **Pilot 14 Hari (Karang Kulon)** | Interaksi Scan QR Galeri / Link WA | **≥ 50 scan/klik** (15–20 kain) | Counter klik per kain di galeri 1 kelompok PBTG |
| **Pilot 14 Hari** | Permintaan Jahit ke Penjahit Desa | **≥ 5 *Tech Pack* WA/Telegram** | Log pengiriman *Tech Pack* ke 2–3 penjahit mitra |
| **Operasional Pasca-Lomba** | Biaya AI Upload per 100 Lembar Kain | **≤ Rp 20.000 / 100 kain** | Gemini 2.5 Flash hanya dipanggil 1× per lembar kain unik |

### B. 5 Persona Pengguna & Batasan Nyatanya

| Persona | Peran | Kebutuhan Inti | Batasan Lapangan |
| :--- | :--- | :--- | :--- |
| **P1 — Ibu Pembatik Senior** (40–60+ th) | Pembuat kain batik tulis & penjaga pakem | Kain laku dengan harga pantas; nama motif tidak salah sebut | **Tidak mengoperasikan 3D/aplikasi**; hanya memverifikasi nama motif |
| **P2 — Admin Muda / Pengurus Galeri PBTG** (20–40 th) | Pengelola 12–14 kelompok galeri & admin WA | Input 10 detik via HP / chat Telegram; QR cetak & teks Inggris instan | Sibuk melayani tamu saat galeri ramai |
| **P3 — Penjahit Lokal Wukirsari** (`25 usaha`) | Penjahit kemeja/outer/tunik desa | Kepastian kain cukup, titik *sanggit*, dan arahan visual letak motif | Terbiasa komunikasi lewat WA/Telegram + gambar ringkas, bukan software CAD |
| **P4 — Pembeli & Wisatawan** (40.512+/th & WA luar kota) | Pembeli kain Rp 350rb–1,5jt+ | Yakin bentuk jadinya baju modern, yakin kain cukup, paham beda batik tulis asli | Tidak mau instal APK atau daftar akun; membuka lewat HP 4G |
| **P5 — Pengurus PBTG & BUMDes Wukir Raya** | Pengelola ekosistem desa | Biaya ringan, mandiri tanpa potongan komisi transaksi | Anggaran IT terbatas; menolak sistem yang rumit dirawat |

### C. Ruang Lingkup (*Scope & Explicit Non-Goals — Prinsip Rembug Dulu*)

#### Masuk Ruang Lingkup (`In-Scope` — Sudah Dibangun)
1. **Galeri Sampel & Katalog (`/`)**: Katalog kain Wukirsari dengan statistik GSDI terverifikasi dan akses 1-klik ke pratinjau 3D.
2. **Studio 10 Detik (`/unggah`) + Bot Telegram**: Upload 1 foto kain via Drag & Drop, klik file/kamera, `Ctrl+V`, atau kirim foto di chat Telegram → validasi kualitas + 4 sudut *dewarp* + kartu cerita ID/EN anti-halusinasi → **Layar Pemeriksaan Admin** → terbit **QR Tag Galeri & Link WA**.
3. **Ruang Reka 3D & Try-On (`/reka/[id]`)**:
   - **Tab 1 (3D 360° — 0% AI)**: 4 model baju 3D pahatan `v6` (*Kemeja Panjang, Kemeja Pendek, Outer Modern, Tunik/Dress*), kontrol **Fit** (`Slim / Regular / Relaxed`), **Sudut cepat** (`Depan / Samping / Belakang`), geser motif (`Offset X/Y`, `Skala`), **Pola *Sanggit***, dan **Kombinasi Kain Polos** (4 pilihan warna).
   - **Tab 2 (AI Full-Body Try-On)**: Drag & Drop / pilih foto badan / `Ctrl+V` / 2 model sampel + tombol `Batalkan Foto` → Neural VTON 3-tier (*FASHN v1.6 fal.ai* → *IDM-VTON / Leffa / OOTDiffusion* → *Gemini Image* → cadangan 2D berlabel jujur) + *Before/After Slider* + *Unduh PNG* + privasi *ephemeral* (foto tidak disimpan).
   - **Tab 3 (Kartu Cerita ID/EN)**: Edukasi keaslian batik tulis vs *printing*, dimensi riil, jenis pewarna, dan palet warna kain.
4. **Kalkulator Potong & Penjahit Desa (`/jahit/[id]`)**: Rumus potong deterministik (`0% AI`) dengan dukungan `S–XXL` maupun 3 angka meteran kustom (`LD, PB, PL`), status 3-warna (`🟢 Cukup / 🟡 Pas / 🔴 Kurang`) + 3 tombol solusi 1-klik yang memperbarui 3D secara langsung, ekspor **Tech Pack Mini PNG** (Depan + Belakang + spesifikasi), serta kirim 1-klik ke **WhatsApp** (Indonesia / Jawa Krama Halus) dan **Telegram Penjahit**.
5. **Diagnostik & Pemulihan Error Real-Time**: Endpoint `/api/health`, tombol status **`• Sistem`** di navbar, dan kartu peringatan `<SystemAlertCard />` dengan panduan perbaikan langkah demi langkah.

#### Sengaja TIDAK Dibuat (`Explicit Non-Goals`)
- ❌ **Bukan marketplace / keranjang belanja / payment gateway** — pembayaran tetap langsung ke kelompok pembatik via WA/QRIS tanpa potongan komisi platform.
- ❌ **Bukan AI generator motif batik baru** — melestarikan karya tulis tangan ibu pembatik Giriloyo, bukan menggantinya dengan corak sintetis.
- ❌ **Bukan body scanner 3D LiDAR / AR berat** — cukup ukuran `S–XXL` atau 3 angka meteran agar lancar di HP Android biasa.
- ❌ **Bukan aplikasi APK & tidak ada login pembeli** — 100% web ringan 0-login lewat QR/link WA.

### D. Unit Economics & Keberlanjutan Pasca-Hackathon
- **Pratinjau 3D 360° + Kalkulator Potong**: **Rp 0 biaya API** (100% berjalan di browser pembeli).
- **Upload & Kurasi Kain (Gemini 2.5 Flash)**: dipanggil **1× saja per lembar kain unik** ≈ **Rp 100–200 per kain** (`Rp 10.000–20.000 per 100 kain`).
- **AI Try-On Badan (Opsional)**: Rp 0 memakai server publik (`IDM-VTON`/`Leffa`), atau ±**Rp 1.200 per foto** (`$0,075`) jika mengaktifkan jalur komersial cepat `FASHN Try-On v1.6` lewat `fal.ai` (top-up prabayar $5 = ±66× Try-On, tanpa langganan bulanan).
- **Kemampuan Bayar Desa**: Margin 1 lembar kain batik tulis (`Rp 350.000–Rp 1.500.000+`) atau 1 jasa jahit (`Rp 150.000–Rp 350.000`) sudah menutup biaya operasional API kurasi kain untuk lebih dari satu tahun penuh, sehingga sangat wajar ditanggung kas bersama **PBTG** atau unit usaha **BUMDes Wukir Raya Wukirsari**.

### E. Register Risiko & Mitigasi
| Kode | Risiko | Dampak | Mitigasi Nyata di Sistem |
| :---: | :--- | :---: | :--- |
| **R1** | AI Try-On mengubah detail motif batik tulis | Tinggi | Pratinjau utama adalah 3D UV Mapping (`Three.js`, 0% halusinasi); Try-On membawa lencana transparansi jujur & strip status mode di atas foto. |
| **R2** | AI mengarang nama pakem keraton | Tinggi | Prompt `v2` + post-processing guardrail + wajib Layar Pemeriksaan Admin (`0%` karang pakem di eval `20/20`). |
| **R3** | Pembatik senior enggan mengoperasikan aplikasi | Tinggi | Input cukup 1 foto oleh admin muda galeri (Web Drag & Drop atau kirim foto di Telegram); ibu pembatik cukup memverifikasi nama motif. |
| **R4** | Antrean GPU gratis saat demo Try-On | Sedang | Mendukung jalur komersial cepat `FAL_KEY` (`FASHN v1.6`, 5–12 detik, 0 antrean) + failover 3 engine publik + strip peringatan jelas & tombol retry 1-klik. |
| **R5** | Internet venue Demo Day bermasalah | Sedang | 3 kain sampel lokal pre-loaded + 3D & kalkulator jalan offline di browser + video backup demo HD. |
| **R6** | Kebocoran API key atau data pribadi warga (Rule 04) | Fatal (DQ) | Seluruh API key server-side (`.env.local` gitignored); seluruh profil kelompok & penjahit menggunakan kode sampel anonim; foto Try-On *ephemeral* (tidak disimpan). |

---

## 5. Product Requirements Document (PRD) — Fitur, Input, & Rasional Desain

### A. Peta 4 Layar Web + 1 Channel Bot

| Layar / Channel | Rute | Pengguna Utama | Fungsi Inti |
| :--- | :--- | :--- | :--- |
| **1. Galeri Wukirsari** | `/` | Semua | Ringkasan data GSDI Wukirsari (`315`, `25`, `95/100`), penjelasan 3 peran teknologi, dan katalog kain siap dicoba 3D. |
| **2. Studio 10 Detik** | `/unggah` | Admin Galeri PBTG | Upload kain (Drag & Drop / klik file / `Ctrl+V` / Sampel cepat), tombol `Batalkan Foto`, AI quality gate + 4-corner *dewarp*, Layar Pemeriksaan, dan cetak QR + salin link WA. |
| **3. Ruang Reka 3D & Try-On** | `/reka/[id]` | Pembeli & Wisatawan | 3 tab: **3D 360° (Akurat)**, **Try-On Badan (AI)**, dan **Cerita Kain (ID/EN)** + QR Galeri modal + sticky dock menuju `/jahit/[id]`. |
| **4. Kalkulator & Penjahit** | `/jahit/[id]` | Pembeli & Penjahit | Kalkulator potong deterministik (`0% AI`), peringatan 3-warna + solusi 1-klik, unduh *Tech Pack PNG*, kirim WA (ID / Jawa Krama) & Telegram Penjahit. |
| **5. Bot Telegram Galeri** | `/api/telegram/*` | Admin Galeri & Penjahit | Jalur alternatif tanpa buka web: kirim 1 foto kain + caption singkat (`250x115 850rb alam Sido Mukti`) → bot cek kualitas & balas tombol `[Setujui & Terbitkan]` → langsung kirim QR & link 3D. |

### B. Alasan Bisnis & Teknis di Balik Setiap Pilihan Input

1. **Jenis Pewarna (`Pewarna Alam` vs `Pewarna Sintetis`)**:
   - Menentukan narasi nilai & harga pada Kartu Cerita ID/EN (pewarna alam seperti sogan, tinggi, tegeran, indigofera memerlukan celupan berulang dan waktu lebih lama dibanding pewarna sintetis).
   - Menjadi *grounding input* anti-halusinasi di `src/ai/guardrails.ts`: bila admin memilih `Sintetis`, AI dilarang keras mengklaim *"natural plant dye / pewarna alam"* (teruji di kasus eval `E11`).
2. **Preset Ukuran Kain (`225×115 cm`, `250×115 cm`, `200×110 cm`)**:
   - Mengikuti dimensi fisik kain lembaran standar Giriloyo agar admin galeri tidak perlu mengetik angka manual tiap kali upload, sekaligus menjadi input wajib kalkulator deterministik (kain sempit `< 110 cm` otomatis memicu koreksi `+15 cm` pada rumus potong).
3. **Nama Motif (Opsional)**:
   - Sengaja dibuat opsional. Jika pembatik yakin nama pakemnya (mis. *Wahyu Tumurun*), AI wajib menghormatinya (`E09`). Jika dikosongkan, AI tidak boleh mengarang nama pakem keraton dan wajib menandai status konfirmasi pembatik (`E07`, `E08`).
4. **4 Model Baju 3D (`Kemeja Panjang`, `Kemeja Pendek`, `Outer Modern`, `Tunik/Dress`)**:
   - Mewakili 4 permintaan jahit tertinggi di sentra batik (formal pria, kasual pria, gaya modern Gen Z/wisatawan, dan busana wanita), seluruhnya memakai mesh pahatan `v6` dengan bahu menyatu rapi.
5. **Gaya Jatuh Potongan (`Slim Fit -5 cm` / `Regular 0 cm` / `Relaxed +15 cm`)**:
   - Tersinkronisasi langsung ke 3 sistem sekaligus: proporsi lebar/siluet mesh 3D (`GarmentMesh.tsx`), arahan siluet AI Try-On, dan rumus kebutuhan kain di `cutting-engine.ts`.
6. **Sudut Pandang Multi-Angle (`Depan / Samping / Belakang`)**:
   - Memungkinkan pembeli memeriksa sambungan motif kancing depan, jatuhnya lengan samping, dan keseimbangan punggung, sekaligus memutar referensi pola 3D saat dipasangkan ke foto badan Try-On.
7. **Pola *Sanggit* & Kombinasi Kain Polos**:
   - *Sanggit* memperlihatkan efek motif simetris di belahan kancing depan sambil otomatis menambah kebutuhan kain `+20 s.d. +25 cm`.
   - *Kombinasi Polos* (4 pilihan warna: *Hitam Arang*, *Sogan Gelap*, *Indigo Malam*, *Krem Katun*) mengubah material lengan & kerah secara instan di 3D sekaligus menghemat `25–45 cm` kain untuk menyelamatkan ukuran besar (`XL/XXL`) dari kekurangan kain.
8. **Drag & Drop, `Ctrl+V`, & `Batalkan Foto`**:
   - Mempercepat kerja admin galeri di laptop/HP tanpa harus menelusuri folder berulang kali, dan mencegah salah kirim foto dengan tombol reset bersih `Batalkan Foto` di bar bawah yang tidak menutupi gambar.
9. **Tombol `• Sistem` & `<SystemAlertCard />`**:
   - Menjamin pengguna awam tidak pernah menemui layar error kosong atau kode teknis membingungkan: setiap kendala (API key kosong, kuota habis, GPU sibuk, foto buram, backend putus) langsung menampilkan penyebab dalam bahasa Indonesia sederhana, langkah perbaikan konkret, dan tombol aksi 1-klik.

---

## 6. Alur Pengguna Lengkap (*End-to-End User Flows*)

### Flow 1 — Transformasi Bisnis Desa (*As-Is* vs *To-Be* · 4 Langkah Thomas Tatag)

```mermaid
flowchart LR
    subgraph AsIs["Alur Lama di Galeri (As-Is)"]
        A1["Ibu Pembatik selesai 1 kain (1-3 bln)"] --> A2["Kain datar digantung / difoto di lantai"]
        A2 --> A3["Pembeli ragu bentuk jadinya baju"]
        A3 --> A4["Batal beli / pilih batik printing Rp 85rb"]
        A3 --> A5["Beli kain lalu jahit di kota"]
        A5 -.-> A6["25 Penjahit Wukirsari kehilangan order"]
    end

    subgraph ToBe["Alur Baru dengan SANGGIT (To-Be)"]
        B1["1. Aktivitas Asli: Pembatik setor kain ke galeri PBTG"] --> B2["2. Rekam 10 Detik: Admin foto kain di /unggah atau Telegram"]
        B2 --> B3["3. Bantuan AI + 3D: Cek blur, dewarp, cerita ID/EN, 4 model 3D"]
        B3 --> B4["4. Kesepakatan Warga: Admin & pembatik cek lalu setujui QR"]
        B4 --> B5["Pembeli scan QR: Putar 3D 360, cek meteran sanggit"]
        B5 --> B6["1-Klik Tech Pack WA/Telegram ke 25 Penjahit Wukirsari"]
    end
```

### Flow 2 — Alur Admin Galeri (`/unggah` & Telegram Bot)

```mermaid
flowchart TD
    U0["Admin Galeri buka /unggah atau Chat Bot Telegram"] --> U1["Upload 1 foto kain: Drag & Drop / Pilih File / Ctrl+V / Kirim Chat"]
    U1 --> U2{"Salah pilih foto?"}
    U2 -->|"Ya"| U3["Klik Batalkan Foto -> Reset bersih ke dropzone"]
    U3 --> U1
    U2 -->|"Sudah benar"| U4["Isi cepat: Kelompok, Pewarna, Preset Ukuran, Harga, Motif opsional"]
    U4 --> U5["POST /api/fabrics/analyze -> Gemini 2.5 Flash Vision"]
    U5 --> U6{"Lolos Quality Gate?"}
    U6 -->|"Buram / Gelap / Bukan Kain"| U7["SystemAlertCard: Alasan jelas + Tips foto ulang + Tombol Coba Sampel"]
    U7 --> U1
    U6 -->|"Lolos"| U8["Homography Dewarp 4 sudut -> Tekstur datar 768x768 + Guardrail Anti-Halusinasi"]
    U8 --> U9["Layar Pemeriksaan Wajib: Bandingkan Foto Asli vs Tekstur Lurus + Edit Motif & Cerita ID/EN"]
    U9 --> U10["Admin klik Setujui & Terbitkan -> POST /api/fabrics"]
    U10 --> U11["Terbit QR Tag Cetak Galeri + Salin Link WA + Tombol Buka 3D"]
```

### Flow 3 — Alur Pembeli & Wisatawan (`/reka/[id]` → `/jahit/[id]`)

```mermaid
flowchart TD
    P0["Pembeli scan QR di gantungan kain / klik Link WA (0 Login)"] --> P1["Buka /reka/id -> Tab 1: Pratinjau Baju 3D 360 (0% AI)"]
    P1 --> P2["Pilih 4 Model Baju + Fit (Slim/Regular/Relaxed) + Sudut Depan/Samping/Belakang"]
    P2 --> P3["Atur Geser Motif (X/Y, Skala) + Toggle Sanggit + Toggle Kombinasi Polos"]
    P3 --> P4{"Ingin cek di foto badan sendiri?"}
    P4 -->|"Ya"| P5["Tab 2 Try-On: Drag & Drop / Pilih Foto / Model Sampel (Ephemeral, tidak disimpan)"]
    P5 --> P6["POST /api/try-on: Neural VTON (FASHN v1.6 / IDM-VTON) + Strip Status Jujur + Before/After Slider"]
    P4 -->|"Ingin baca cerita kain"| P7["Tab 3 Cerita Kain: Switch ID / EN, palet warna, edukasi batik tulis vs printing"]
    P3 --> P8["Klik Sticky Dock: Cek Kecukupan Kain & Pesan Jahit -> /jahit/id (semua konfigurasi terbawa)"]
    P6 --> P8
    P7 --> P8
```

### Flow 4 — Alur Kalkulator Anti-Salah-Potong & Handoff Penjahit (`/jahit/[id]`)

```mermaid
flowchart TD
    J0["Buka /jahit/id dengan konfigurasi 3D tersinkronisasi"] --> J1["Pilih Ukuran Standar (S-XXL) atau 3 Angka Meteran Kustom (LD, PB, PL)"]
    J1 --> J2["Atur Jumlah Lembar (1/2), Fit, Sanggit, Kombinasi Polos"]
    J2 --> J3["cutting-engine.ts menghitung deterministik (0ms offline, 0% AI)"]
    J3 --> J4{"Status Kecukupan Kain"}
    J4 -->|"HIJAU: CUKUP AMAN"| J5["Tampilkan sisa kain (+X cm untuk saku/pouch)"]
    J4 -->|"KUNING: PAS / MEPEK"| J6["Peringatan mepet + saran non-sanggit / aksen polos"]
    J4 -->|"MERAH: TIDAK CUKUP 1 LEMBAR"| J7["Blokir potong standar + 3 Tombol Solusi 1-Klik (Kombinasi Polos / Lengan Pendek / 2 Lembar)"]
    J7 -->|"Klik 1 Solusi -> 3D & Rumus langsung update"| J3
    J5 --> J8["Pilih Penjahit Mitra Wukirsari + Bahasa Pesan (Indonesia / Jawa Krama Halus)"]
    J6 --> J8
    J8 --> J9["Aksi 1-Klik: Unduh Tech Pack PNG (Depan+Belakang) / Kirim via WhatsApp / Kirim ke Telegram Penjahit"]
```

---

## 7. Arsitektur Teknis, Pembagian AI vs Non-AI, & Data Model (v2.0)

### A. Diagram Arsitektur Sistem Terkini

```mermaid
flowchart TB
    subgraph Browser["Browser Mobile / Desktop (Next.js 15 App Router + Tailwind v4 + Liquid Glass UI)"]
        UI_U["/unggah: Drag-Drop, Paste, Client Compression & Homography Dewarp"]
        UI_R["/reka/id: 3D GarmentCanvas (Three.js v6) + Try-On Studio + Cerita ID/EN"]
        UI_J["/jahit/id: Kalkulator Deterministik + Tech Pack PNG Generator"]
        CORE["src/core: cutting-engine.ts · wa-formatter.ts · perspective-dewarp.ts (0% AI)"]
    end

    subgraph Server["Next.js Route Handlers (Server-Side · .env.local Terlindungi)"]
        API_H["GET /api/health (Diagnostik Real-Time)"]
        API_A["POST /api/fabrics/analyze (Zod + Rate Limit + Guardrails)"]
        API_F["GET/POST /api/fabrics & /api/fabrics/id"]
        API_T["POST /api/try-on (Ephemeral RAM Only)"]
        API_TG["POST /api/telegram/webhook & /send-tech-pack"]
    end

    subgraph External["AI & Channel Eksternal"]
        GEM["Google Gemini 2.5 Flash (Vision Quality Gate, 4 Corners, Cerita ID/EN)"]
        VTON1["Tier 1A Komersial (jika FAL_KEY aktif): fal.ai FASHN Try-On v1.6 + Kling Kolors"]
        VTON2["Tier 1B Gratis Publik: IDM-VTON -> Leffa -> OOTDiffusion"]
        VTON3["Tier 1C/2 Cadangan: Gemini Image (billed) -> Pose Vision 2D Terkalibrasi"]
        STORE["Atomic JSON Store (data/runtime-fabrics.json) + 3 Sampel Lokal"]
        CHAT["WhatsApp Deep Link (wa.me) & Telegram Bot API"]
    end

    UI_U --> API_A
    API_A --> GEM
    UI_U --> API_F
    API_F --> STORE
    UI_R --> API_F
    UI_R --> API_T
    API_T --> VTON1
    VTON1 -.->|"fallback"| VTON2
    VTON2 -.->|"fallback"| VTON3
    UI_J --> CORE
    UI_J --> CHAT
    UI_J --> API_TG
    API_TG --> CHAT
    Browser --> API_H
```

### B. Ringkasan Tabel Pembagian Peran Teknologi (Anti-Slop!)

| Komponen | Teknologi | Alasan Teknis |
| :--- | :--- | :--- |
| Validasi foto buram/gelap/bukan kain, deteksi 4 sudut kain miring, narasi ID/EN | **Gemini 2.5 Flash Vision** (`src/ai/analyze-fabric.ts`) | Input lapangan tidak terstruktur (miring, cahaya rumah, latar meja); mustahil pakai crop statis. |
| Guardrail pakem batik & fakta warna | **Kode Deterministik Post-AI** (`src/ai/guardrails.ts`) | Memastikan 0% mengarang nama pakem keraton dan 0% salah klaim pewarna alam/sintetis. |
| Pratinjau Baju 3D 360°, Fit, Geser Pola, *Sanggit*, Kombinasi Polos | **Three.js / React Three Fiber (`0% AI`)** (`src/three/GarmentCanvas.tsx`) | Menjamin **100% kesetiaan motif batik tulis asli** tanpa halusinasi generatif, biaya API Rp 0. |
| Try-On Badan Fotorealistik | **Neural VTON (`FASHN v1.6 fal.ai` / `IDM-VTON` / `Leffa` / `OOTDiffusion`)** (`src/ai/vton-neural.ts`) | Menghapus baju lama secara alami sambil menjaga wajah, tangan, celana, dan latar foto tetap asli. |
| Kalkulator Kecukupan Kain (`cm`), *Sanggit*, *Fit*, Pesan WA Krama | **100% Pure TypeScript Deterministik (`0% AI`)** (`src/core/cutting-engine.ts`, `wa-formatter.ts`) | Hitungan meter kain & batas salah potong wajib 100% pasti, bukan probabilitas LLM. |

### C. Entity Relationship Diagram (ERD — Anonim Sesuai Rule 04)

```mermaid
erDiagram
    ARTISAN_GROUP ||--o{ FABRIC_ITEM : "memproduksi"
    FABRIC_ITEM ||--o{ TAILOR_ORDER_SPEC : "dipesan_jahit"
    TAILOR_PARTNER ||--o{ TAILOR_ORDER_SPEC : "menerima_tech_pack"

    ARTISAN_GROUP {
        string id PK
        string code "PBTG-KK-01 (anonim)"
        string display_name "Kelompok Batik Sampel A"
        string dusun "Karang Kulon / Giriloyo / Cengkehan"
    }
    FABRIC_ITEM {
        string id PK
        string code "WKR-2026-001"
        string motif_name
        string motif_status "confirmed / needs_artisan_confirmation"
        int length_cm "225"
        int width_cm "115"
        int price_idr
        string dye_type "alam / sintetis"
        string texture_image_url
        string story_id
        string story_en
    }
    TAILOR_PARTNER {
        string id PK
        string display_name "Penjahit Mitra Wukirsari #01 (anonim)"
        string specialty
        int est_fee_min_idr
        int est_fee_max_idr
    }
    TAILOR_ORDER_SPEC {
        string order_code PK
        string fabric_id FK
        string tailor_id FK
        string model_type "kemeja_panjang / kemeja_pendek / outer_modern / tunik_dress"
        string fit_style "slim / regular / relaxed"
        string size_code "S / M / L / XL / XXL / custom"
        boolean sanggit_enabled
        boolean combo_solid_enabled
        string cutting_status "cukup / pas / kurang"
        int required_cm
    }
```

---

## 8. Bukti Verifikasi Kualitas, AI Eval (`v1 → v2`), & Kejujuran Rule 04

### A. Hasil Live Gemini AI Evaluation (`evals/reports/latest-eval-report.json` — 20 Kasus Uji)

Pengujian dijalankan langsung terhadap **Gemini 2.5 Flash Live** pada 20 skenario lapangan (`evals/golden_dataset.json`):

| Kategori Uji | Jumlah Kasus | Skor `v1` | Skor `v2` | Temuan Nyata `v1` & Perbaikan ke `v2` |
| :--- | :---: | :---: | :---: | :--- |
| **A. Validasi Kualitas Foto & 4 Sudut Kain** | 6 | `4 / 6` | **`6 / 6`** | Di `v1`, foto sangat buram (`E04`) dan terlalu gelap (`E05`) lolos validasi. Di `v2`, ditambah kriteria kualitas eksplisit & penolakan spesifik (`BLURRY_IMAGE`, `TOO_DARK`) lengkap dengan tips foto ulang. |
| **B. Anti-Halusinasi Pakem Batik & Pewarna** | 5 | `2 / 5` | **`5 / 5`** | Di `v1`, AI menebak *"Batik Kotak Geometris"* (`E07`), *"Batik Poleng"* (`E08`), dan mengubah nama hint pembatik (`E09`). Di `v2`, dipasang *confidence gate* ketat + post-guardrail: **`0%` mengarang pakem**. |
| **C. Kalkulator Potong & *Sanggit* (Deterministik)** | 5 | `5 / 5` | **`5 / 5`** | `100%` akurat pada seluruh kasus batas (`XL + Sanggit = Kurang -30cm`, `Combo Polos = Cukup +15cm`, kain sempit `<110cm`). |
| **D. Bahasa Bilingual EN & Jawa Krama Halus** | 4 | `3 / 4` | **`4 / 4`** | Di `v1`, dimensi riil `225×115 cm` sempat terlewat di `story_en` (`E20`). Di `v2`, dipastikan dimensi riil selalu hadir & `0%` Jawa Ngoko kasar. |
| **TOTAL** | **20** | **`14 / 20` (`70%`)** | **`20 / 20` (`100%`)** | **Lonjakan `+30%` terukur dan dapat diulang lewat `pnpm eval`.** |

### B. Hasil Audit Engineering, Security & Responsive QA
- **TypeScript & Production Build**: `npx tsc --noEmit` (`0` error) dan `pnpm build` (`12/12` route terkompilasi bersih).
- **Automated Unit & Security Tests (`pnpm test`)**: **`16 / 16` lulus** (`cutting-engine.test.ts` 7/7, `security.test.ts` 5/5, `caption-parser.test.ts` 4/4).
- **Hardening Keamanan (`src/lib/security.ts`, `next.config.ts`)**: Validasi ketat format gambar & batas ukuran payload, atomic file write, timing-safe Telegram webhook secret, security response headers (`CSP`, `X-Content-Type-Options`, `Referrer-Policy`), serta seluruh API key tersimpan murni di server `.env.local`.
- **Playwright Live Multi-Viewport QA (`390×844` Mobile · `768×1024` Tablet · `1440×900` Desktop)**: **0 console error, 0 page error, 0px horizontal overflow** di seluruh 12 kombinasi rute × viewport; teruji live Drag-and-Drop, `Batalkan Foto`, WebGL 3D `v6`, dan Neural Try-On `IDM-VTON`.

### C. Deklarasi Jujur Wajib (Rule 04 — *Tested vs. Simulated*)
- **Sudah Berjalan & Teruji End-to-End**: Upload foto kain nyata (web Drag & Drop / Telegram Bot) → Gemini Vision cek blur & 4 sudut → homography *dewarp* → Layar Pemeriksaan Admin → QR & link WA → 4 model baju 3D 360° (`v6`) + *Fit* + geser pola + *sanggit* + kombinasi polos → AI Try-On badan *ephemeral* → kalkulator potong deterministik → unduh *Tech Pack PNG* & kirim WA/Telegram → `20/20` eval live & `16/16` unit tests.
- **Bersifat Simulasi / Batasan Terbuka**: Profil kelompok pembatik & penjahit mitra menggunakan kode sampel anonim (kepatuhan Rule 04 tanpa PII warga); AI Try-On badan bersifat simulasi siluet & warna (akurasi guratan canting tetap mengacu ke tab 3D 360° & kain fisik); dan uji adopsi jangka panjang baru akan dijalankan pada pilot 14 hari di 1 kelompok Karang Kulon + 2–3 penjahit pasca-hackathon.

---

## 9. Rencana Eksekusi Hackathon, Cetak Biru 5 Slide, Demo 5 Menit, & Kartu Q&A Juri

### A. Rencana Validasi Lapangan Wukirsari (±30 Menit dari Yogyakarta)
Karena Wukirsari hanya ±13 km dari STMM Yogyakarta dan baru dikunjungi Tim GSDI pada 6 Nov 2026, konfirmasi lapangan singkat (1–2 jam di Dusun Karang Kulon) langsung mengunci bobot terbesar **35% Kategori 1**.

**5 Pertanyaan Kunci Wawancara (Pengurus Galeri PBTG & 1 Penjahit Lokal)**:
1. *"Dari 10 pembeli yang melihat kain batik tulis lembaran di galeri atau lewat WA, seberapa sering mereka ragu membeli karena belum kebayang bentuk jadinya baju?"*
2. *"Ukuran kain standar di sini biasanya berapa cm, dan kendala apa yang paling sering muncul saat pembeli ingin sekalian dijahitkan (mis. kurang kain untuk XL/*sanggit* atau beda ekspektasi letak motif)?"*
3. *"Apakah selama ini sudah ada alur tetap antara galeri pembatik dan penjahit lokal Wukirsari kalau wisatawan ingin langsung pesan jahit?"*
4. *"Kalau admin galeri cukup memotret 1 kain dari HP lalu otomatis jadi QR yang bisa diputar 3D bentuk kemeja/outer + cerita bahasa Inggrisnya, bagian mana yang membantu dan bagian mana yang terasa merepotkan?"*
5. *(Dengan izin lisan/tertulis, tanpa PII)*: *"Bolehkah kami memotret 2–3 lembar kain di galeri untuk diuji langsung di prototipe ini?"*

### B. Cetak Biru Deck Resmi — **MAKSIMAL 5 SLIDE** (Anti-AI-Slop)

| Slide | Judul Utama | Pesan Kunci (Padat ≤ 50 Kata) | Visual Wajib |
| :---: | :--- | :--- | :--- |
| **1** | **315 Pembatik Menjual Kain Datar. Pembeli Kabur ke Batik Printing.** | Data GSDI Wukirsari (`315` tekstil vs `25` penjahit = `12,6 : 1`), 40.512+ turis/th, kain unik `225×115 cm` (1–3 bln, Rp 350rb–1,5jt+) mustahil dijahit jadi stok. + 1 kutipan temuan lapangan Karang Kulon. | Infografis rasio `315 : 25` + foto kain datar vs *printing*. |
| **2** | **`SANGGIT`: 10 Detik di Galeri. Coba 3D Sebelum Kain Dipotong.** | 3 layar tanpa instal APK & 0-login pembeli: `/unggah` (1 foto + persetujuan admin → QR) → `/reka` (3D 360° 100% motif asli + Try-On) → `/jahit` (cek meteran 🟢/🟡/🔴 → *Tech Pack* WA/Telegram penjahit desa). Plus catatan: *sengaja tidak membuat marketplace & generator motif AI*. | Alur 3 layar + tangkapan layar aplikasi nyata. |
| **3** | **AI Hanya di Tempat yang Tepat. Motif & Hitungan Kain Tetap Pasti.** | Pembagian 3 lapis: **Gemini Vision** (foto lapangan & cerita ID/EN) + **Neural VTON** (simulasi badan) + **Three.js 3D & Rumus Deterministik (`0% AI`)** agar 0% halusinasi motif & 0% salah potong. Cocok sinyal 4G Wukirsari (`95/100`), bilingual ID/EN & Jawa Krama. | Diagram arsitektur 3 lapis bersih. |
| **4** | **Diukur di 20 Kasus Uji Lapangan — Jujur Teruji vs Simulasi.** | Bukti peningkatan live eval **`v1 (14/20)` → `v2 (20/20)`**: 0% karang pakem, tolak foto buram/gelap, `16/16` unit & security tests lulus. Deklarasi terbuka Rule 04: data sampel anonim, Try-On bersifat simulasi gaya, 0 API key publik. | Tabel perbandingan `v1 → v2` + kotak Teruji vs Simulasi. |
| **5** | **Pilot 2 Minggu di Karang Kulon, Biaya Lebih Murah dari Secangkir Kopi.** | Uji coba pertama: 1 kelompok PBTG (15–20 kain QR cetak) + 2–3 penjahit lokal Wukirsari selama 14 hari. Biaya AI upload ~Rp 10rb–20rb/100 kain (mandiri via kas PBTG / BUMDes Wukir Raya). Siap replikasi ke Lurik Cawas/Pedan Klaten & Batik Gulurejo. | Roadmap pilot 14 hari + peta replikasi DIY–Klaten. |

### C. Koreografi Panggung **5 Menit** (`Pitch + Live Demo`)
- **`0:00 – 0:55` (55 dtk) — Slide 1**: Buka langsung dengan angka `315 vs 25` di Wukirsari + temuan lapangan Karang Kulon.
- **`0:55 – 1:35` (40 dtk) — Slide 2 & 3**: Jelaskan 3 layar, sebutkan apa yang sengaja tidak dibuat, dan tegaskan batas AI vs 3D vs deterministik.
- **`1:35 – 3:45` (130 dtk) — LIVE DEMO END-TO-END**:
  1. `/unggah`: Drag & drop foto kain batik miring → tunjukkan AI meluruskan 4 sudut + guardrail pakem → klik **Setujui & Terbitkan QR**.
  2. `/reka`: Putar 3D 360° (ganti Kemeja Panjang → Outer, ubah Fit, geser motif, nyalakan Kombinasi Polos) + tunjukkan tab **Try-On Badan** (*Before/After Slider*) & **Cerita Inggris**.
  3. `/jahit`: Pilih `XL Lengan Panjang + Sanggit` → keluar **🔴 TIDAK CUKUP (-30 cm)** → klik 1 tombol solusi **Aktifkan Kombinasi Polos** → langsung berubah **🟢 CUKUP (+15 cm)** → tunjukkan pesan WA **Jawa Krama Halus** & unduh *Tech Pack PNG*.
- **`3:45 – 4:30` (45 dtk) — Slide 4**: Tunjukkan bukti nyata `v1 (14/20) → v2 (20/20)` + transparansi Rule 04.
- **`4:30 – 5:00` (30 dtk) — Slide 5**: Pilot 2 minggu di Karang Kulon, keberlanjutan biaya, dan tutup tepat sebelum menit ke-5!

### D. Bank Pertahanan Q&A Khusus Per Juri (5 Menit Tanya Jawab)

| Juri / Peran | Pertanyaan Paling Kritis | Jawaban Tajam & Jujur |
| :--- | :--- | :--- |
| **Thomas Tatag (GSDI)** | *"Ibu pembatik usia 55 tahun kan tidak bisa pakai 3D, siapa yang bakal tersingkir?"* | *"Ibu pembatik sama sekali tidak perlu menyentuh 3D. Yang memotret kain 10 detik cukup admin muda galeri di 12–14 kelompok PBTG (via web atau kirim foto di Telegram), lalu ibu pembatik hanya mengecek kebenaran nama motifnya. Justru 25 penjahit lokal yang selama ini kehilangan order ke kota sekarang terhubung langsung."* |
| **Noel Cahyanto (DF Labs)** | *"Fitur apa yang sengaja dicoret, dan di mana AI sempat gagal saat diuji?"* | *"Kami coret marketplace, payment gateway, login pembeli, dan AI pembuat motif palsu. Di eval `v1` (`14/20`), AI meloloskan foto buram/gelap dan sempat mengarang nama motif seperti 'Batik Poleng'; di `v2`, kami pasang confidence gate & guardrail post-AI hingga `20/20` (`0%` karang pakem)."* |
| **Shean Michael (DF Labs)** | *"Mana yang jalan beneran vs simulasi, dan bagaimana saat error atau koneksi putus?"* | *"Upload → Gemini Vision → 3D 360° → Try-On → kalkulator potong → Tech Pack WA/Telegram berjalan end-to-end. Yang simulasi adalah profil kelompok/penjahit anonim (Rule 04) dan status simulasi gaya pada Try-On. Jika koneksi/API bermasalah, ada `/api/health`, `<SystemAlertCard />` dengan tombol solusi 1-klik, serta 3D + kalkulator tetap jalan offline."* |
| **Risang Panggalih (DF Labs)** | *"Biaya operasional per bulan berapa? Dan Three.js itu kan bukan AI!"* | *"Betul, kami sengaja pakai Three.js untuk 3D agar motif batik tulis 100% akurat tanpa halusinasi. AI hanya dipakai di titik tak terstruktur: Gemini 2.5 Flash saat upload kain (1× per kain, ±Rp 100–200/kain → Rp 10rb–20rb per 100 kain) dan Neural VTON opsional saat pembeli ingin coba di foto badan."* |
| **Raihan Ahimsa (DF Labs)** | *"Keputusan apa yang sengaja tetap di tangan manusia?"* | *"Dua keputusan krusial: (1) Admin & pembatik wajib memverifikasi potongan tekstur dan nama pakem sebelum QR terbit; (2) Penjahit lokal tetap mengecek fisik kain sebelum menggunting berdasarkan Tech Pack deterministik."* |
| **BPD HIPMI DIY (Echa / Roviandi)** | *"Setelah hackathon selesai, bagaimana model keberlanjutannya bikin UMKM naik kelas?"* | *"Dua mesin omzet langsung: menaikkan konversi penjualan kain tulis Rp 350rb–1,5jt+ dibanding printing, dan menahan jasa jahit Rp 150rb–350rb/potong di 25 penjahit Wukirsari. Biaya API sangat ringan sehingga mudah ditanggung kas PBTG atau BUMDes Wukir Raya tanpa bergantung hibah."* |
| **Garuda Spark / STMM Komdigi** | *"Apakah ini hanya mentok di Wukirsari atau bisa direplikasi?"* | *"Arsitekturnya agnostik terhadap kain lembaran. Cukup menyesuaikan preset dimensi kain, langsung siap dipakai di sentra Tenun Lurik ATBM Cawas/Pedan Klaten, Batik Gulurejo Kulon Progo, hingga tenun ikat/songket di luar Jawa."* |

### E. Checklist Final Menuju Panggung Karya (9–12 Desember 2026)
- [x] **Produk & Kode Utama**: 4 layar responsif (`390px`/`768px`/`1440px`), 4 model 3D `v6`, Drag & Drop + `Ctrl+V` + `Batalkan Foto`, Neural VTON (`FASHN v1.6 fal.ai` ready + `IDM-VTON`/`Leffa`/`OOTDiffusion`), Kalkulator Deterministik + Fit + *Sanggit*, Bot Telegram, & Diagnostik `/api/health`.
- [x] **Quality & Security Proof**: Live Gemini Eval `v1 (14/20) → v2 (20/20)`, Vitest `16/16` lulus, `pnpm build` bersih, 0 API key bocor, 0 PII warga.
- [ ] **Konfirmasi Lapangan Wukirsari (Rabu 9 Des)**: Wawancara singkat pengurus galeri PBTG & 1 penjahit lokal di Karang Kulon + izin 2–3 foto kain asli.
- [ ] **Opsional Upgrade Demo Try-On Anti-Antre**: Pasang `FAL_KEY` (`fal.ai`, top-up $5) di `.env.local` agar Try-On selalu selesai 5–12 detik di panggung juri.
- [ ] **Aset Demo Day (Jumat 11 Des)**: Susun **Deck Maksimal 5 Slide** (sesuai cetak biru Bagian 9B) + rekam video **Backup Demo Offline 2 menit (`demo-backup.mp4`)** + uji coba di HP Android 4G.
- [ ] **Final Freeze & Rehearsal (Sabtu 12 Des)**: Checkpoint #2 (`10:30 WIB`), latihan stopwatch ketat `4:50`, dan tampil di Panggung Karya (`15:00 WIB`).
